export type EnrollmentEmailRecord = {
  id: string;
  course_id?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  payment_amount?: number | string | null;
  payment_status?: string | null;
  created_at: string;
  spotplayer_license_key?: string | null;
  courses?: {
    title?: string | null;
    slug?: string | null;
    redirect_url?: string | null;
    support_link?: string | null;
    telegram_channel_link?: string | null;
    support_activation_required?: boolean | null;
  } | null;
};

export type ActivationEmailRecord = {
  bot_deep_link?: string | null;
  support_prefilled_link?: string | null;
  activated_at?: string | null;
} | null;

export type EmailContent = { subject: string; html: string; text: string };

export const esc = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function safeHttpsUrl(value: unknown, fallback = ''): string {
  try {
    const parsed = new URL(String(value ?? ''));
    return parsed.protocol === 'https:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

export function phoneText(value: unknown): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '-';
  return /^9\d{9}$/.test(digits) ? `0${digits}` : digits;
}

export function amountText(enrollment: EnrollmentEmailRecord): string {
  const amount = Number(enrollment.payment_amount ?? 0);
  return amount > 0 ? `${amount.toLocaleString('fa-IR')} تومان` : 'رایگان';
}

function row(label: string, value: string): string {
  return `<tr><td class="muted" style="padding:7px 0;color:#71717a;font-size:13px;width:38%;vertical-align:top;">${esc(label)}</td><td class="text" style="padding:7px 0;color:#18181b;font-size:14px;font-weight:700;vertical-align:top;">${esc(value)}</td></tr>`;
}

function button(url: string, label: string, primary = false): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:8px 0 0;"><tr><td align="center" class="${primary ? 'primary-button' : 'secondary-button'}" style="border-radius:10px;background:${primary ? '#18181b' : '#f4f4f5'};"><a href="${esc(url)}" class="${primary ? 'primary-link' : 'secondary-link'}" style="display:block;padding:13px 20px;color:${primary ? '#ffffff' : '#18181b'};text-decoration:none;font-size:14px;font-weight:700;">${esc(label)}</a></td></tr></table>`;
}

export function emailLayout(title: string, inner: string): string {
  return `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(title)}</title><style>
@media (prefers-color-scheme: dark) {
  .email-body { background:#111113 !important; }
  .email-card { background:#1c1c1f !important; border-color:#3f3f46 !important; }
  .text, .heading { color:#fafafa !important; }
  .muted { color:#b4b4bd !important; }
  .info-box { background:#27272a !important; border-color:#3f3f46 !important; }
  .divider { border-color:#3f3f46 !important; }
  .primary-button { background:#fafafa !important; }
  .primary-link { color:#18181b !important; }
  .secondary-button { background:#27272a !important; }
  .secondary-link { color:#fafafa !important; }
  .link { color:#a8c7fa !important; }
}
</style></head><body class="email-body" style="margin:0;padding:0;background:#f4f4f5;font-family:Tahoma,Arial,sans-serif;direction:rtl;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-body" style="background:#f4f4f5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-card" style="max-width:580px;background:#ffffff;border:1px solid #e4e4e7;border-radius:18px;overflow:hidden;">
<tr><td style="padding:24px 24px 18px;"><div class="heading" style="color:#18181b;font-size:18px;font-weight:800;text-align:right;">آکادمی رفیعی</div><div class="muted" style="color:#71717a;font-size:12px;margin-top:5px;text-align:right;">جمع دانشجویان رفیعی</div></td></tr>
<tr><td class="text" style="padding:4px 24px 24px;color:#18181b;font-size:15px;line-height:2;text-align:right;">${inner}</td></tr>
<tr><td class="muted divider" style="padding:18px 24px 22px;border-top:1px solid #e4e4e7;color:#71717a;font-size:12px;line-height:2;text-align:right;">این ایمیل برای ثبت‌نام شما در آکادمی رفیعی ارسال شده است.<br>پشتیبانی: <a class="link" href="tel:+982128427131" style="color:#52525b;text-decoration:none;">۰۲۱۲۸۴۲۷۱۳۱</a></td></tr>
</table></td></tr></table></body></html>`;
}

export function courseAccessUrl(enrollment: EnrollmentEmailRecord): string {
  const course = enrollment.courses;
  const configured = safeHttpsUrl(course?.redirect_url);
  if (configured) return configured;
  const slug = String(course?.slug ?? '').trim();
  return slug ? `https://academy.rafiei.co/app/course/${encodeURIComponent(slug)}` : 'https://academy.rafiei.co/app/my-courses';
}

export function renderUserEnrollmentEmail(enrollment: EnrollmentEmailRecord, activation: ActivationEmailRecord): EmailContent {
  const course = enrollment.courses;
  const title = course?.title || 'دوره شما';
  const subject = `ثبت‌نام شما در ${title} تکمیل شد 🎉`;
  const accessUrl = courseAccessUrl(enrollment);
  const activationUrl = activation?.activated_at ? '' : safeHttpsUrl(activation?.bot_deep_link);
  const channelUrl = safeHttpsUrl(course?.telegram_channel_link);
  const supportUrl = safeHttpsUrl(course?.support_link, 'https://t.me/AcademyRafiei');
  const license = enrollment.spotplayer_license_key
    ? `<div class="info-box" style="margin:16px 0;padding:14px 16px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;"><span class="muted" style="color:#71717a;font-size:13px;">کلید لایسنس اسپات‌پلیر</span><br><code class="text" dir="ltr" style="display:inline-block;color:#18181b;font-size:15px;margin-top:6px;">${esc(enrollment.spotplayer_license_key)}</code></div>` : '';

  let inner = `<h1 class="heading" style="margin:0 0 12px;color:#18181b;font-size:22px;line-height:1.8;">ثبت‌نام شما در ${esc(title)} تکمیل شد 🎉</h1>
<p class="muted" style="margin:0 0 20px;color:#52525b;">${esc(enrollment.full_name || 'دوست')} عزیز، به جمع دانشجویان آکادمی رفیعی خوش آمدید.</p>
<div class="muted" style="color:#52525b;font-size:14px;font-weight:700;margin:18px 0 8px;">اطلاعات شما</div>
<div class="info-box" style="padding:10px 16px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row('نام و نام خانوادگی', enrollment.full_name || '-')}${row('شماره موبایل', phoneText(enrollment.phone))}${row('ایمیل', enrollment.email || '-')}</table></div>
<div class="muted" style="color:#52525b;font-size:14px;font-weight:700;margin:20px 0 8px;">مشخصات دوره</div>
<div class="info-box" style="padding:10px 16px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row('عنوان دوره', title)}${row('مبلغ', amountText(enrollment))}${row('تاریخ ثبت‌نام', new Date(enrollment.created_at).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' }))}</table></div>
${license}<div style="margin-top:20px;">${button(accessUrl, 'دسترسی به دوره', true)}</div>`;

  if (activationUrl) {
    inner += `<div class="info-box" style="margin-top:20px;padding:16px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;"><div class="heading" style="color:#18181b;font-size:15px;font-weight:800;">فعال‌سازی پشتیبانی دوره</div><p class="muted" style="margin:6px 0 12px;color:#52525b;font-size:13px;">برای فعال‌شدن پشتیبانی، روی دکمه زیر بزنید و پیام آماده را در تلگرام ارسال کنید.</p>${button(activationUrl, 'فعال‌سازی پشتیبانی')}</div>`;
  } else if (course?.support_activation_required && !activation?.activated_at) {
    inner += `<p class="muted" style="margin:18px 0 0;color:#52525b;font-size:13px;">برای فعال‌سازی پشتیبانی، وارد دوره شوید و گزینهٔ «فعال‌سازی پشتیبانی» را انتخاب کنید.</p>`;
  } else if (activation?.activated_at) {
    inner += `<p class="muted" style="margin:18px 0 0;color:#52525b;font-size:13px;">پشتیبانی این دوره برای شما فعال است.</p>`;
  }

  if (channelUrl) inner += `<div style="margin-top:12px;">${button(channelUrl, 'ورود به کانال تلگرام دوره')}</div>`;
  inner += `<p class="muted" style="margin:22px 0 6px;color:#52525b;font-size:13px;">اگر سؤال یا مشکلی داشتید، از طریق <a class="link" href="${esc(supportUrl)}" style="color:#2563eb;">تلگرام پشتیبانی</a> یا <a class="link" href="https://messenger.rafiei.co" style="color:#2563eb;">پیام‌رسان آکادمی</a> با ما در تماس باشید.</p>`;

  const textLines = [
    `${enrollment.full_name || 'دوست'} عزیز، ثبت‌نام شما در «${title}» تکمیل شد.`,
    `مبلغ: ${amountText(enrollment)}`,
    `دسترسی به دوره: ${accessUrl}`,
  ];
  if (activationUrl) textLines.push(`فعال‌سازی پشتیبانی: ${activationUrl}`);
  else if (course?.support_activation_required && !activation?.activated_at) textLines.push('برای فعال‌سازی پشتیبانی، وارد دوره شوید و گزینهٔ فعال‌سازی پشتیبانی را انتخاب کنید.');
  if (channelUrl) textLines.push(`کانال تلگرام دوره: ${channelUrl}`);
  if (enrollment.spotplayer_license_key) textLines.push(`کلید لایسنس: ${enrollment.spotplayer_license_key}`);
  textLines.push(`پشتیبانی: ${supportUrl}`, 'پیام‌رسان آکادمی: https://messenger.rafiei.co', 'تلفن: 02128427131');
  return { subject, html: emailLayout(subject, inner), text: textLines.join('\n') };
}

// Admin inbox subjects per course slug: [Persian short name, Latin tag]
export const ADMIN_SUBJECT_LABELS: Record<string, [string, string]> = {
  'boundless-taste': ['بدون مرز', 'Start'],
  'boundless': ['شروع بدون مرز', 'Boundless'],
  'boundless-full': ['جامع بدون مرز', 'BoundlessFull'],
  'change': ['تغییر', 'Taghir'],
  'passive-income': ['درآمدغیرفعال', 'Daramad'],
  'crisis': ['بحران', 'Bohran'],
  'rescue': ['نجات', 'Nejat'],
  'american-business': ['کسب و کار آمریکایی', 'American'],
  'servit': ['سرویت', 'Servit'],
  'instagram': ['اینستاگرام', 'Instagram'],
  'metaverse': ['متاورس', 'Metaverse'],
  'smart-pack': ['پک هوشمند', 'SmartPack'],
  'smart-life': ['زندگی هوشمند', 'SmartLife'],
  'iran': ['جامع ایران', 'Iran'],
  'ir': ['دستورالعمل ایران', 'IR'],
};

export function renderAdminEnrollmentEmail(enrollment: EnrollmentEmailRecord): EmailContent {
  const title = enrollment.courses?.title || 'نامشخص';
  const label = ADMIN_SUBJECT_LABELS[String(enrollment.courses?.slug ?? '')];
  const subject = label
    ? `${enrollment.full_name ?? ''} ${label[0]} را شروع کرد : ${label[1]}`
    : `ثبت‌نام جدید: ${enrollment.full_name ?? ''} - ${title}`;
  const inner = `<h1 class="heading" style="margin:0 0 16px;color:#18181b;font-size:20px;">ثبت‌نام جدید</h1><div class="info-box" style="padding:10px 16px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row('نام', enrollment.full_name || '-')}${row('ایمیل', enrollment.email || '-')}${row('تلفن', phoneText(enrollment.phone))}${row('دوره', title)}${row('مبلغ', amountText(enrollment))}${row('وضعیت پرداخت', paymentStatusText(enrollment.payment_status))}${row('تاریخ', new Date(enrollment.created_at).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran' }))}</table></div>`;
  const text = `ثبت‌نام جدید\nنام: ${enrollment.full_name}\nایمیل: ${enrollment.email}\nتلفن: ${phoneText(enrollment.phone)}\nدوره: ${title}\nمبلغ: ${amountText(enrollment)}`;
  return { subject, html: emailLayout(subject, inner), text };
}

function paymentStatusText(status?: string | null): string {
  return ({ pending: 'در انتظار پرداخت', completed: 'پرداخت شده', success: 'موفق', failed: 'ناموفق', cancelled: 'لغو شده' } as Record<string, string>)[status || ''] || status || '-';
}
