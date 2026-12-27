import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { consultationLinkPrefill, consultationLinkState, consultationLinkToken } from './consultation-telegram-link.ts';

Deno.test('prefilled support message carries a code the bot can read back', () => {
  const token = '0123456789abcdef';
  assertEquals(consultationLinkToken(consultationLinkPrefill(token)), token);
  assertEquals(consultationLinkToken('کد: CH-0123456789abcdef'), null);
  assertEquals(consultationLinkToken('سلام'), null);
});

Deno.test('telegram users are ready only after bot and personal chat are both active', () => {
  assertEquals(consultationLinkState({ businessActivated: false }).ready, false);
  assertEquals(consultationLinkState({ telegramChatId: 5, businessActivated: false }), { bot_linked: true, business_ready: false, ready: false });
  assertEquals(consultationLinkState({ telegramChatId: 5, businessActivated: true }).ready, true);
  assertEquals(consultationLinkState({ baleChatId: 7, businessActivated: false }).ready, true);
});
