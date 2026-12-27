import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { smsFallbackPlan, smsFirstName, smsPhone, smsWhen } from './policy.ts';

const base = {
  action: 'approve' as const, bookingStatus: 'confirmed', telegramDelivered: false, enabled: true,
  phone: '9125072583', approveTemplate: 'rafieiconsultationconfirmed', rejectTemplate: 'rafieiconsultationcancelled',
};

Deno.test('SMS goes out only when Telegram did not deliver', () => {
  assertEquals(smsFallbackPlan(base), { send: true, receptor: '09125072583', template: 'rafieiconsultationconfirmed' });
  assertEquals(smsFallbackPlan({ ...base, telegramDelivered: true }), { send: false, reason: 'telegram_delivered' });
  assertEquals(smsFallbackPlan({ ...base, enabled: false }), { send: false, reason: 'sms_disabled' });
});

Deno.test('SMS follows the saved booking decision, not the request', () => {
  assertEquals(smsFallbackPlan({ ...base, bookingStatus: 'pending' }), { send: false, reason: 'status_mismatch' });
  assertEquals(smsFallbackPlan({ ...base, action: 'reject', bookingStatus: 'cancelled' }),
    { send: true, receptor: '09125072583', template: 'rafieiconsultationcancelled' });
  assertEquals(smsFallbackPlan({ ...base, action: 'reject' }), { send: false, reason: 'status_mismatch' });
});

Deno.test('only Iranian mobiles and a named pattern can be used', () => {
  assertEquals(smsPhone('+989025206623'), '09025206623');
  assertEquals(smsPhone('09387197172'), '09387197172');
  assertEquals(smsPhone('۰۹۱۲۰۷۸۴۴۵۷'), '09120784457');
  assertEquals(smsPhone('488183557'), null);
  assertEquals(smsFallbackPlan({ ...base, phone: '488183557' }), { send: false, reason: 'phone_not_iranian' });
  assertEquals(smsFallbackPlan({ ...base, approveTemplate: ' ' }), { send: false, reason: 'template_missing' });
});

Deno.test('pattern values respect Kavenegar spacing rules', () => {
  assertEquals(smsFirstName('علیرضا گلستانی'), 'علیرضا');
  assertEquals(smsFirstName('  '), 'کاربر');
  assertEquals(smsWhen('دوشنبه 7 دی', '17:40'), 'دوشنبه 7 دی ساعت 17:40');
});
