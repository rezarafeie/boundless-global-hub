import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.208.0/assert/mod.ts';
import { courseAccessUrl, phoneText, renderUserEnrollmentEmail, type EnrollmentEmailRecord } from './email-template.ts';

const enrollment: EnrollmentEmailRecord = {
  id: 'e1', full_name: 'رضا رفیعی', email: 'student@example.com', phone: '9120784457', payment_amount: 0,
  payment_status: 'completed', created_at: '2026-12-12T12:00:00Z',
  courses: { title: 'دوره مزه بدون مرز', slug: 'boundless-taste', support_activation_required: true, telegram_channel_link: 'https://t.me/rafieico/4' },
};

Deno.test('enrollment email includes real activation, course access, Telegram channel and support', () => {
  const result = renderUserEnrollmentEmail(enrollment, { bot_deep_link: 'https://t.me/rafiei_bot?start=sact_Ab3kX9pQ12' });
  assertStringIncludes(result.html, 'https://t.me/rafiei_bot?start=sact_Ab3kX9pQ12');
  assertStringIncludes(result.html, 'https://academy.rafiei.co/app/course/boundless-taste');
  assertStringIncludes(result.html, 'https://t.me/rafieico/4');
  assertStringIncludes(result.html, 'https://messenger.rafiei.co');
  assertStringIncludes(result.text, 'فعال‌سازی پشتیبانی');
  assertStringIncludes(result.html, 'tel:+982128427131');
});

Deno.test('email declares light and dark schemes with readable dark-mode button colors', () => {
  const result = renderUserEnrollmentEmail(enrollment, null);
  assertStringIncludes(result.html, 'prefers-color-scheme: dark');
  assertStringIncludes(result.html, '.primary-link { color:#18181b !important; }');
  assertStringIncludes(result.html, '.text, .heading { color:#fafafa !important; }');
  assertStringIncludes(result.html, 'گزینهٔ «فعال‌سازی پشتیبانی»');
});

Deno.test('activated support does not show another activation button', () => {
  const result = renderUserEnrollmentEmail(enrollment, { bot_deep_link: 'https://t.me/rafiei_bot?start=sact_Ab3kX9pQ12', activated_at: '2026-12-12T13:00:00Z' });
  assertEquals(result.html.includes('>فعال‌سازی پشتیبانی</a>'), false);
  assertStringIncludes(result.html, 'پشتیبانی این دوره برای شما فعال است');
});

Deno.test('course URL and Iranian mobile formatting are preserved', () => {
  assertEquals(courseAccessUrl(enrollment), 'https://academy.rafiei.co/app/course/boundless-taste');
  assertEquals(phoneText('9120784457'), '09120784457');
});
