/** Rules for the SMS that replaces a consultation notice Telegram could not deliver. */
export type NotifyAction = 'approve' | 'reject';

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Iranian mobile in Kavenegar receptor form, or null when the number cannot receive this SMS. */
export function smsPhone(raw: unknown): string | null {
  let digits = String(raw ?? '').replace(/[۰-۹]/g, (c) => String(FA_DIGITS.indexOf(c))).replace(/\D/g, '');
  if (digits.startsWith('0098')) digits = digits.slice(4);
  else if (digits.startsWith('98') && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return /^9\d{9}$/.test(digits) ? `0${digits}` : null;
}

/** %token must not contain spaces. */
export function smsFirstName(fullName: unknown): string {
  return String(fullName ?? '').trim().split(/\s+/)[0] || 'کاربر';
}

/** %token20: weekday, Jalali day and Tehran start time. */
export function smsWhen(shamsiDate: string, startTime: string): string {
  return [shamsiDate.trim(), startTime ? `ساعت ${startTime}` : ''].filter(Boolean).join(' ');
}

export const expectedStatus = (action: NotifyAction) => (action === 'approve' ? 'confirmed' : 'cancelled');

export type SmsPlan = { send: true; receptor: string; template: string } | { send: false; reason: string };

export function smsFallbackPlan(input: {
  action: NotifyAction; bookingStatus: unknown; telegramDelivered: boolean; enabled: boolean;
  phone: unknown; approveTemplate?: string | null; rejectTemplate?: string | null;
}): SmsPlan {
  if (input.telegramDelivered) return { send: false, reason: 'telegram_delivered' };
  if (!input.enabled) return { send: false, reason: 'sms_disabled' };
  // The saved booking decides, so a stray request cannot announce a decision that was never made.
  if (input.bookingStatus !== expectedStatus(input.action)) return { send: false, reason: 'status_mismatch' };
  const template = String((input.action === 'approve' ? input.approveTemplate : input.rejectTemplate) ?? '').trim();
  if (!/^[A-Za-z0-9_-]{3,60}$/.test(template)) return { send: false, reason: 'template_missing' };
  const receptor = smsPhone(input.phone);
  if (!receptor) return { send: false, reason: 'phone_not_iranian' };
  return { send: true, receptor, template };
}
