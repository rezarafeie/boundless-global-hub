// Sends consultation approve/reject messages to the user's private Telegram chat
// through the Telegram Business connection (falls back to the bot chat), and an
// approved-pattern SMS when Telegram could not deliver.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { requireSocialAdmin } from '../_shared/social-enrollment.ts';
import { tgCall, escapeHtml } from '../_shared/telegram.ts';
import { resolveBotTarget, runWithChannel, type Channel } from '../_shared/channel.ts';
import { kavenegarFetch } from '../_shared/kavenegar.ts';
import { expectedStatus, smsFallbackPlan, smsFirstName, smsWhen, type NotifyAction } from './policy.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const persianWeekDays = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
const persianMonths = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

function toJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy <= 1600 ? 0 : 979;
  gy = gy <= 1600 ? gy - 621 : gy - 1600;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  jy += Math.floor((days - 1) / 365);
  if (days > 365) days = (days - 1) % 365;
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

function formatShamsiDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const [, jm, jd] = toJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return `${persianWeekDays[date.getDay()]} ${jd} ${persianMonths[jm - 1]}`;
}

const DEFAULT_APPROVE = `✅ <b>مشاوره شما تایید شد</b>

سلام {full_name} عزیز،
جلسه مشاوره شما در تاریخ {shamsi_date} ساعت {start_time} تایید شد.

🔗 لینک جلسه: {consultation_link}`;

const DEFAULT_REJECT = `❌ <b>مشاوره شما لغو شد</b>

سلام {full_name} عزیز،
متاسفانه جلسه مشاوره شما در تاریخ {shamsi_date} ساعت {start_time} لغو شد.`;

function render(tpl: string, vars: Record<string, string>) {
  return tpl.replace(/\{(\w+)\}/g, (_m, k) => vars[k] ?? '');
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

async function sendTelegram(chatId: number, messenger: Channel, text: string) {
  // Prefer the Telegram Business connection (message appears from our personal account)
  const { data: adminSettings } = await supabase
    .from('admin_settings')
    .select('telegram_business_connection_id')
    .eq('id', 1)
    .maybeSingle();
  const bcid = (adminSettings as any)?.telegram_business_connection_id;

  let res: any = null;
  let viaBusiness = false;
  let businessError: string | null = null;
  // Bale has no business-account API: those users get the message from the Bale bot.
  if (bcid && messenger === 'telegram') {
    res = await tgCall('sendMessage', { chat_id: chatId, text, business_connection_id: bcid, parse_mode: 'HTML' });
    viaBusiness = res?.ok === true;
    if (!viaBusiness) {
      businessError = res?.description ?? JSON.stringify(res);
      console.error('Business send failed for chat', chatId, businessError);
    }
  } else if (messenger === 'telegram') {
    businessError = 'telegram_business_connection_id is not configured';
    console.error(businessError);
  }
  if (!viaBusiness) {
    res = await runWithChannel(messenger, () => tgCall('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }));
  }
  return { ok: res?.ok === true, viaBusiness, businessError, res };
}

/** One approved-pattern SMS per booking decision; an unknown provider outcome is never retried. */
async function sendFallbackSms(booking: any, action: NotifyAction, settings: any, telegramDelivered: boolean) {
  const plan = smsFallbackPlan({
    action, bookingStatus: booking.status, telegramDelivered,
    enabled: settings?.sms_fallback_enabled !== false, phone: booking.phone,
    approveTemplate: settings?.sms_approve_template, rejectTemplate: settings?.sms_reject_template,
  });
  if (!plan.send) return { sent: false, reason: plan.reason };
  const key = Deno.env.get('KAVENEGAR_API_KEY');
  if (!key) return { sent: false, reason: 'sms_not_configured' };

  const { data: fresh } = await supabase.from('consultation_bookings').select('status').eq('id', booking.id).single();
  if (fresh?.status !== expectedStatus(action)) return { sent: false, reason: 'status_mismatch' };
  const { error: claimError } = await supabase.from('consultation_sms_claims').insert({ booking_id: booking.id, action });
  if (claimError) return { sent: false, reason: claimError.code === '23505' ? 'already_sent' : 'claim_failed' };

  const params = new URLSearchParams({
    receptor: plan.receptor, template: plan.template,
    token: smsFirstName(booking.full_name),
    token20: smsWhen(formatShamsiDate(booking.slot?.date), booking.slot?.start_time?.slice(0, 5) ?? ''),
  });
  let response: Response;
  try {
    response = await kavenegarFetch(`https://api.kavenegar.com/v1/${key}/verify/lookup.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: params,
    });
  } catch { return { sent: false, reason: 'provider_outcome_unknown_no_auto_retry' }; }
  const data = await response.json().catch(() => null);
  if (response.ok && data?.return?.status === 200) return { sent: true, reason: null };
  if (data?.return?.status && response.status < 500) {
    // The provider refused the request, so nothing was sent and the claim can be released.
    await supabase.from('consultation_sms_claims').delete().eq('booking_id', booking.id).eq('action', action);
    return { sent: false, reason: `provider_${data.return.status}` };
  }
  return { sent: false, reason: 'provider_outcome_unknown_no_auto_retry' };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const bearer = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceKey || bearer !== serviceKey) {
    try { await requireSocialAdmin(req, supabase); }
    catch { return json({ error: 'unauthorized' }, 403); }
  }

  try {
    const body = await req.json();
    const { booking_id, action, test_chat_id, test_text } = body ?? {};

    if (!['approve', 'reject'].includes(action)) return json({ error: 'action must be approve or reject' }, 400);

    const { data: settings } = await supabase
      .from('consultation_settings')
      .select('telegram_notify_enabled, telegram_approve_message, telegram_reject_message, sms_fallback_enabled, sms_approve_template, sms_reject_template')
      .eq('id', 1)
      .maybeSingle();
    const telegramEnabled = (settings as any)?.telegram_notify_enabled !== false;

    let chatId: number | null = test_chat_id ? Number(test_chat_id) : null;
    let messenger: Channel = 'telegram';
    let text = test_text as string | undefined;
    let booking: any = null;

    if (!text || !chatId) {
      if (!booking_id) return json({ error: 'booking_id required' }, 400);
      const { data } = await supabase
        .from('consultation_bookings')
        .select('*, slot:consultation_slots(date, start_time, end_time)')
        .eq('id', booking_id)
        .maybeSingle();
      booking = data;
      if (!booking) return json({ error: 'booking not found' }, 404);

      if (!chatId) {
        const [{ data: user }, { data: link }] = await Promise.all([
          supabase.from('chat_users').select('telegram_chat_id, bale_chat_id').eq('id', booking.user_id).maybeSingle(),
          supabase.from('consultation_telegram_links').select('telegram_chat_id').eq('user_id', booking.user_id).eq('status', 'activated').maybeSingle(),
        ]);
        // A user who activated only the personal chat is still reachable through the business account.
        const target = resolveBotTarget(user, link);
        chatId = target?.chatId ?? null;
        messenger = target?.channel ?? 'telegram';
      }

      const tpl = action === 'approve'
        ? ((settings as any)?.telegram_approve_message || DEFAULT_APPROVE)
        : ((settings as any)?.telegram_reject_message || DEFAULT_REJECT);

      text = render(tpl, {
        full_name: escapeHtml(booking.full_name),
        phone: escapeHtml(booking.phone),
        date: booking.slot?.date ?? '',
        shamsi_date: formatShamsiDate(booking.slot?.date),
        start_time: booking.slot?.start_time?.slice(0, 5) ?? '',
        end_time: booking.slot?.end_time?.slice(0, 5) ?? '',
        consultation_link: booking.consultation_link ?? '',
        confirmation_note: escapeHtml(booking.confirmation_note),
        description: escapeHtml(booking.description),
      });
    }

    const telegramSkipped = !chatId ? 'user has no linked telegram/bale account'
      : (!test_chat_id && !telegramEnabled) ? 'telegram notifications disabled' : null;
    const tg = telegramSkipped
      ? { ok: false, viaBusiness: false, businessError: null as string | null, res: null as any }
      : await sendTelegram(chatId!, messenger, text!).catch(() => ({ ok: false, viaBusiness: false, businessError: 'telegram_transport_failed', res: null }));

    // Test sends never touch a booking or an SMS.
    const sms = booking ? await sendFallbackSms(booking, action, settings, tg.ok) : { sent: false, reason: 'test_send' };

    if (booking) {
      const channel = tg.ok ? (tg.viaBusiness ? 'telegram_business' : `${messenger}_bot`) : sms.sent ? 'sms' : null;
      const { error } = await supabase.from('consultation_bookings').update({
        user_notify_status: {
          action, channel, at: new Date().toISOString(),
          telegram_error: tg.ok ? null : (telegramSkipped ?? tg.res?.description ?? tg.businessError ?? 'telegram_failed'),
          sms: sms.sent ? 'sent' : sms.reason,
        },
      } as any).eq('id', booking.id);
      if (error) console.error('consultation notify status not saved', error.code);
    }

    return json({
      ok: tg.ok || sms.sent,
      skipped: !!telegramSkipped && !sms.sent,
      reason: telegramSkipped,
      via: tg.ok ? (tg.viaBusiness ? 'business' : 'bot') : sms.sent ? 'sms' : null,
      messenger,
      business_error: tg.businessError,
      business_unreachable: !!tg.businessError && /BUSINESS_PEER_USAGE_MISSING|PEER_ID_INVALID/i.test(tg.businessError),
      chat_id: chatId,
      text,
      response: tg.res,
      sms,
    });
  } catch (e) {
    console.error('consultation-telegram-notify error:', e);
    return json({ error: String(e) }, 500);
  }
});
