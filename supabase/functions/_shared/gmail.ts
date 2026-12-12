const GATEWAY_URL = 'https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send';
const DEFAULT_SENDER_EMAIL = 'academyrafeie@gmail.com';
const DEFAULT_SENDER_NAME = 'آکادمی رفیعی';

export type GmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  fromEmail?: string;
  fromName?: string;
};

export function base64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(String(value ?? ''));
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function base64Url(value: string): string {
  return base64Utf8(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function mimeHeader(value: string): string {
  return /^[\x00-\x7F]*$/.test(value) ? value : `=?UTF-8?B?${base64Utf8(value)}?=`;
}

function wrap76(value: string): string {
  return value.replace(/.{1,76}/g, '$&\r\n').trimEnd();
}

function assertHeader(value: string, name: string): void {
  if (!value || /[\r\n]/.test(value)) throw new Error(`Invalid ${name}`);
}

export function createRawEmail(message: GmailMessage): string {
  const fromEmail = message.fromEmail || DEFAULT_SENDER_EMAIL;
  const fromName = message.fromName || DEFAULT_SENDER_NAME;
  assertHeader(message.to, 'recipient');
  assertHeader(message.subject, 'subject');
  assertHeader(fromEmail, 'sender');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.to)) throw new Error('Invalid recipient');
  const boundary = `rafiei_${crypto.randomUUID()}`;
  return [
    `From: ${mimeHeader(fromName)} <${fromEmail}>`,
    `To: ${message.to}`,
    `Reply-To: ${fromEmail}`,
    `Subject: ${mimeHeader(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(base64Utf8(message.text)),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(base64Utf8(message.html)),
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

export async function sendGmailMessage(message: GmailMessage): Promise<any> {
  const lovableKey = Deno.env.get('LOVABLE_API_KEY');
  const connectionKey = Deno.env.get('GOOGLE_MAIL_API_KEY');
  if (!lovableKey || !connectionKey) throw new Error('Gmail connector is not configured');

  const response = await fetch(GATEWAY_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      'X-Connection-Api-Key': connectionKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: base64Url(createRawEmail(message)) }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Gmail send failed [${response.status}]: ${body}`);
  return JSON.parse(body);
}
