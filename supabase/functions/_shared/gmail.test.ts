import { assert, assertEquals, assertStringIncludes, assertThrows } from 'https://deno.land/std@0.208.0/assert/mod.ts';
import { base64Url, createRawEmail, mimeHeader } from './gmail.ts';

Deno.test('Gmail MIME uses the academy sender and contains text plus HTML alternatives', () => {
  const raw = createRawEmail({ to: 'student@example.com', subject: 'ثبت‌نام تایید شد', text: 'متن ساده', html: '<p dir="rtl">متن</p>' });
  assertStringIncludes(raw, 'From: =?UTF-8?B?');
  assertStringIncludes(raw, '<academyrafeie@gmail.com>');
  assertStringIncludes(raw, 'To: student@example.com');
  assertStringIncludes(raw, 'Content-Type: multipart/alternative');
  assertEquals((raw.match(/Content-Transfer-Encoding: base64/g) || []).length, 2);
  assert(!raw.includes('\n\n<p'));
});

Deno.test('Gmail raw body is base64url and Persian headers are RFC 2047 encoded', () => {
  assert(!base64Url('آکادمی رفیعی').includes('+'));
  assertStringIncludes(mimeHeader('آکادمی رفیعی'), '=?UTF-8?B?');
});

Deno.test('Gmail rejects recipient header injection', () => {
  assertThrows(() => createRawEmail({ to: 'a@example.com\r\nBcc: b@example.com', subject: 'test', text: 'x', html: '<p>x</p>' }));
});
