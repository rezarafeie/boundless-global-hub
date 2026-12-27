/** Shared text and code format for linking a consultation user's Telegram support chat. */
const CODE = /CN-([a-f0-9]{16})/i;

export function consultationLinkPrefill(token: string): string {
  return `سلام، می‌خواهم اطلاع‌رسانی مشاوره را در تلگرام فعال کنم.\nکد: CN-${token}`;
}

export function consultationLinkToken(text: unknown): string | null {
  const match = typeof text === 'string' ? text.match(CODE) : null;
  return match ? match[1].toLowerCase() : null;
}

export function consultationLinkState(input: {
  telegramChatId?: unknown; baleChatId?: unknown; businessActivated: boolean;
}): { bot_linked: boolean; business_ready: boolean; ready: boolean } {
  const telegram = !!Number(input.telegramChatId ?? 0);
  const bale = !!Number(input.baleChatId ?? 0);
  // Bale has no business chat: its bot message is the whole delivery path.
  const ready = telegram ? input.businessActivated : bale || input.businessActivated;
  return { bot_linked: telegram || bale, business_ready: input.businessActivated || (!telegram && bale), ready };
}
