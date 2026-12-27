export type Stage = 'first' | 'second' | 'handoff';
export type Candidate = {
  enrollment_id: string; recipient_key: string; course_id: string; course_title: string; course_slug: string;
  full_name: string | null; support_link?: string | null; last_attempt_at: string; claimed_stages: string[];
};

const HOUR = 3600_000;
export const HANDOFF_AFTER_HOURS = 72;

/** At most two messages per person and course: 1–24h and 24–72h after the last attempt. Then sales takes over. */
export function recoveryStage(candidate: Pick<Candidate, 'last_attempt_at' | 'claimed_stages'>, now = Date.now()): Stage | null {
  const hours = (now - Date.parse(candidate.last_attempt_at)) / HOUR;
  if (!Number.isFinite(hours) || hours < 1) return null;
  if (hours >= HANDOFF_AFTER_HOURS) return 'handoff';
  const stage: Stage = hours < 24 ? 'first' : 'second';
  return candidate.claimed_stages.includes(stage) ? null : stage;
}

/** Messages go out between 10:00 and 21:00 Tehran time only. */
export function withinSendingHours(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tehran', hour: '2-digit', hourCycle: 'h23' }).format(now));
  return hour >= 10 && hour < 21;
}

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function recoveryMessage(stage: 'first' | 'second', candidate: Pick<Candidate, 'full_name' | 'course_title' | 'course_slug' | 'support_link'>) {
  const name = escape((candidate.full_name ?? '').trim().split(/\s+/)[0] || 'دوست عزیز');
  const title = escape(candidate.course_title);
  // The bot does not pass free text to a person, so always point to a real support contact.
  const contact = candidate.support_link ? '' : ': 021-28427131';
  const text = stage === 'first'
    ? `سلام ${name} 👋\nثبت‌نامت در دورهٔ «${title}» شروع شد ولی پرداختش کامل نشده.\n\nاگر درگاه خطا داد یا وسط کار قطع شد، از دکمهٔ زیر می‌توانی دوباره پرداخت کنی. موقع پرداخت VPN را خاموش کن.\n\nاگر پول از حسابت کم شده، دوباره پرداخت نکن و به پشتیبانی خبر بده${contact}.`
    : `سلام ${name}\nثبت‌نامت در دورهٔ «${title}» هنوز نیمه‌کاره است.\n\nاگر سؤالی دربارهٔ دوره داری یا در پرداخت آنلاین مشکل داری، از پشتیبانی بپرس${contact}. پرداخت کارت به کارت هم در صفحهٔ ثبت‌نام هست.\n\nاین آخرین یادآوری ما دربارهٔ این ثبت‌نام است.`;
  const keyboard = [[{ text: 'ادامهٔ ثبت‌نام', url: `https://academy.rafiei.co/enroll?course=${encodeURIComponent(candidate.course_slug)}` }]];
  if (candidate.support_link) keyboard.push([{ text: 'پشتیبانی', url: candidate.support_link }]);
  return { text, keyboard };
}
