// Enqueue + send Telegram notifications.
// Two modes:
//  - POST with { type, ...data }  -> enqueue and immediately send
//  - GET (cron)                   -> process pending queue (retry failures)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders as sdkCorsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireSocialAdmin } from '../_shared/social-enrollment.ts';
const corsHeaders = { ...sdkCorsHeaders, 'Access-Control-Allow-Headers': `${sdkCorsHeaders['Access-Control-Allow-Headers']}, x-session-token` };
import { syncConsultationSheet } from '../_shared/consultation-sheet.ts';
import { sendMessage, sendPhoto, editMessage, escapeHtml, formatTehran } from '../_shared/telegram.ts';
import { tgCall } from '../_shared/telegram.ts';
import { resolveBotTarget, runWithChannel, type Channel } from '../_shared/channel.ts';

type BotTarget = { chatId: number; channel: Channel };
const BOT_COLS = 'telegram_chat_id, bale_chat_id';
const HAS_BOT_CHAT = 'telegram_chat_id.not.is.null,bale_chat_id.not.is.null';

// One person = one messenger. Telegram when linked, otherwise Bale.
function targetsFrom(rows: any[]): BotTarget[] {
  const seen = new Set<string>();
  const out: BotTarget[] = [];
  for (const r of rows ?? []) {
    const t = resolveBotTarget(r);
    if (!t) continue;
    const key = `${t.channel}:${t.chatId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);


const START_COURSE_ID = '287b51a8-a93b-4334-91ef-a5d3bf97fc3d';
const CH_ORDERS = '@allordersnotification';
const CH_START = '@strtordrs';
const CH_CONSULT = '@rafieiacademyconsulting';
const CH_SMART = '@bndlstest';

const channelIdCache = new Map<string, number>();
async function resolveChannel(username: string): Promise<number | null> {
  if (channelIdCache.has(username)) return channelIdCache.get(username)!;
  const res: any = await runWithChannel('telegram', () => tgCall('getChat', { chat_id: username }));
  const id = res?.ok ? Number(res.result?.id) : NaN;
  if (!Number.isFinite(id)) { console.error('channel resolve failed', username, JSON.stringify(res)); return null; }
  channelIdCache.set(username, id);
  return id;
}

async function getSettings() {
  const { data } = await supabase
    .from('admin_settings')
    .select('telegram_notify_lead_assigned, telegram_notify_consultation, telegram_notify_daily_summary, telegram_notify_manual_payment')
    .eq('id', 1)
    .maybeSingle();
  return data ?? {
    telegram_notify_lead_assigned: true,
    telegram_notify_consultation: true,
    telegram_notify_daily_summary: true,
    telegram_notify_manual_payment: true,
  };
}

interface BuiltMessage {
  targets: BotTarget[];
  text: string;
  keyboard?: any[][];
  photo_url?: string;
  dedupe_key?: string;
  channels?: string[]; // public channel usernames; replace staff DMs when set
}

// Build the message for a given notification type
async function buildMessage(type: string, data: any): Promise<BuiltMessage | null> {
  const settings = await getSettings();

  if (type === 'lead_assigned') {
    if (!settings.telegram_notify_lead_assigned) return null;
    const { agent_user_id, enrollment_id } = data;
    const { data: agent } = await supabase
      .from('chat_users')
      .select(`${BOT_COLS}, name`)
      .eq('id', agent_user_id)
      .maybeSingle();
    const agentTarget = resolveBotTarget(agent);
    if (!agentTarget) return null;

    const { data: enr } = await supabase
      .from('enrollments')
      .select('full_name, phone, payment_amount, courses(title)')
      .eq('id', enrollment_id)
      .maybeSingle();
    if (!enr) return null;

    const text = [
      `🎯 <b>لید جدید به شما اختصاص یافت</b>`,
      ``,
      `👤 <b>${escapeHtml(enr.full_name)}</b>`,
      `📞 ${escapeHtml(enr.phone)}`,
      `📚 ${escapeHtml((enr as any).courses?.title ?? '-')}`,
      `💰 ${enr.payment_amount?.toLocaleString('fa-IR') ?? '-'} تومان`,
    ].join('\n');

    return {
      targets: [agentTarget],
      text,
      keyboard: [[
        { text: '👁 مشاهده', callback_data: `lead:view:${enrollment_id}` },
        { text: '✏️ تغییر وضعیت', callback_data: `lead:status:${enrollment_id}` },
      ]],
    };
  }

  if (type === 'consultation_booking') {
    if (!settings.telegram_notify_consultation) return null;
    const built = await buildConsultation(String(data.booking_id ?? ''));
    if (!built) return null;
    return { targets: [], channels: [CH_CONSULT], text: built.text, keyboard: built.keyboard, dedupe_key: `consult:${data.booking_id}` };
  }

  if (type === 'daily_summary') {
    if (!settings.telegram_notify_daily_summary) return null;
    const { agent_user_id } = data;
    const { data: agent } = await supabase
      .from('chat_users')
      .select(`${BOT_COLS}, name`)
      .eq('id', agent_user_id)
      .maybeSingle();
    const summaryTarget = resolveBotTarget(agent);
    if (!summaryTarget) return null;

    // Count today's assignments and CRM notes for this agent
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const iso = startOfDay.toISOString();

    const { data: sa } = await supabase.from('sales_agents').select('id').eq('user_id', agent_user_id).maybeSingle();
    if (!sa) return null;

    const { count: newLeads } = await supabase
      .from('lead_assignments')
      .select('id', { count: 'exact', head: true })
      .eq('sales_agent_id', sa.id)
      .gte('assigned_at', iso);

    const { count: notesCount } = await supabase
      .from('crm_notes')
      .select('id', { count: 'exact', head: true })
      .eq('created_by', String(agent_user_id))
      .gte('created_at', iso);

    const text = [
      `📊 <b>خلاصه روزانه شما</b>`,
      `سلام ${escapeHtml(agent?.name ?? '')}!`,
      ``,
      `🎯 لیدهای جدید امروز: <b>${newLeads ?? 0}</b>`,
      `📝 یادداشت‌های ثبت‌شده: <b>${notesCount ?? 0}</b>`,
      ``,
      `موفق باشید 🌟`,
    ].join('\n');

    return { targets: [summaryTarget], text };
  }

  if (type === 'manual_payment_pending') {
    if (settings.telegram_notify_manual_payment === false) return null;
    const { enrollment_id } = data;
    const { data: enr } = await supabase
      .from('enrollments')
      .select('id, full_name, phone, email, payment_amount, receipt_url, created_at, courses(title)')
      .eq('id', enrollment_id)
      .maybeSingle();
    if (!enr) return null;

    // Recipients: admins + sales managers with linked telegram
    const { data: staff } = await supabase
      .from('chat_users')
      .select(`id, ${BOT_COLS}, role, is_messenger_admin`)
      .or(HAS_BOT_CHAT)
      .or('is_messenger_admin.eq.true,role.eq.admin,role.eq.sales_manager');

    const staffRows: any[] = [...(staff ?? [])];

    // Also include assigned sales agent for this enrollment, if any
    const { data: assignment } = await supabase
      .from('lead_assignments')
      .select('sales_agent_id')
      .eq('enrollment_id', enrollment_id)
      .maybeSingle();
    if (assignment?.sales_agent_id) {
      const { data: sa } = await supabase
        .from('sales_agents')
        .select('user_id')
        .eq('id', assignment.sales_agent_id)
        .maybeSingle();
      if (sa?.user_id) {
        const { data: agentUser } = await supabase
          .from('chat_users')
          .select(BOT_COLS)
          .eq('id', sa.user_id)
          .maybeSingle();
        if (agentUser) staffRows.push(agentUser);
      }
    }

    const targets = targetsFrom(staffRows);
    if (!targets.length) return null;

    const text = [
      `💳 <b>پرداخت کارت به کارت جدید — در انتظار تایید</b>`,
      ``,
      `👤 ${escapeHtml(enr.full_name)}`,
      `📞 ${escapeHtml(enr.phone)}`,
      enr.email ? `✉️ ${escapeHtml(enr.email)}` : '',
      `📚 ${escapeHtml((enr as any).courses?.title ?? '-')}`,
      `💰 ${enr.payment_amount?.toLocaleString('fa-IR') ?? '-'} تومان`,
      `🕐 ${formatTehran(enr.created_at)}`,
    ].filter(Boolean).join('\n');

    return {
      targets,
      text,
      photo_url: enr.receipt_url || undefined,
      keyboard: [[
        { text: '✅ تایید', callback_data: `manual:approve:${enrollment_id}` },
        { text: '❌ رد', callback_data: `manual:reject:${enrollment_id}` },
      ]],
    };
  }

  if (type === 'smart_test_outcome' || type === 'webinar_registration') {
    const staffQ = await supabase
      .from('chat_users')
      .select(`id, ${BOT_COLS}, role, is_messenger_admin`)
      .or(HAS_BOT_CHAT)
      .or('is_messenger_admin.eq.true,role.eq.admin,role.eq.sales_manager');
    const targets = targetsFrom(staffQ.data ?? []);
    if (!targets.length) return null;
    if (type === 'smart_test_outcome') {
      const id = String(data.submission_id ?? '');
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      const { data: sub } = await supabase
        .from('boundless_smart_test_submissions')
        .select('id, full_name, phone, email, interest, mindset, outcome, created_at')
        .eq('id', id).maybeSingle();
      if (!sub || !sub.outcome || sub.outcome === 'in_progress') return null;
      const text = [
        `🧠 <b>نتیجه تست هوشمند بدون مرز</b>`, ``,
        `👤 ${escapeHtml(sub.full_name ?? '-')}`,
        `📞 ${escapeHtml(sub.phone ?? '-')}`,
        sub.email ? `✉️ ${escapeHtml(sub.email)}` : '',
        sub.interest ? `🎯 علاقه: ${escapeHtml(String(sub.interest))}` : '',
        sub.mindset ? `💡 ذهنیت: ${escapeHtml(String(sub.mindset))}` : '',
        `📊 نتیجه: ${escapeHtml(String(sub.outcome))}`,
        `🕐 ${formatTehran(sub.created_at)}`,
      ].filter(Boolean).join('\n');
      return { targets: [], channels: [CH_SMART], text, dedupe_key: `smart:${id}:${sub.outcome}` };
    }
    const wid = String(data.webinar_id ?? '');
    const phone = String(data.mobile_number ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(wid) || !/^\+?\d{8,15}$/.test(phone)) return null;
    const { data: reg } = await supabase
      .from('webinar_registrations')
      .select('id, created_at').eq('webinar_id', wid).eq('mobile_number', phone).limit(1).maybeSingle();
    if (!reg) return null;
    const { data: w } = await supabase.from('webinar_entries').select('title').eq('id', wid).maybeSingle();
    const text = [
      `🎥 <b>ثبت‌نام وبینار</b>`, ``,
      `📺 ${escapeHtml(w?.title ?? '-')}`,
      `📞 ${escapeHtml(phone)}`,
      `🕐 ${formatTehran(reg.created_at)}`,
    ].join('\n');
    return { targets, text, dedupe_key: `webinar:${reg.id}` };
  }

  if (type === 'enrollment_event') {
    const { enrollment_id, event } = data;
    const labels: Record<string, string> = {
      enrollment_created: '🆕 <b>ثبت‌نام جدید</b>',
      enrollment_paid_successful: '✅ <b>پرداخت موفق ثبت‌نام</b>',
      enrollment_manual_payment_approved: '✅ <b>پرداخت کارت‌به‌کارت تایید شد</b>',
      enrollment_manual_payment_rejected: '❌ <b>پرداخت کارت‌به‌کارت رد شد</b>',
    };
    if (!enrollment_id || !labels[event]) return null;
    const { data: enr } = await supabase
      .from('enrollments')
      .select('id, course_id, full_name, phone, email, payment_amount, payment_method, payment_status, created_at, courses(title)')
      .eq('id', enrollment_id)
      .maybeSingle();
    if (!enr) return null;
    const { data: staff } = await supabase
      .from('chat_users')
      .select(`id, ${BOT_COLS}, role, is_messenger_admin`)
      .or(HAS_BOT_CHAT)
      .or('is_messenger_admin.eq.true,role.eq.admin,role.eq.sales_manager');
    const targets = targetsFrom(staff ?? []);
    if (!targets.length) return null;
    const text = [
      labels[event],
      ``,
      `👤 ${escapeHtml(enr.full_name ?? '-')}`,
      `📞 ${escapeHtml(enr.phone ?? '-')}`,
      enr.email ? `✉️ ${escapeHtml(enr.email)}` : '',
      `📚 ${escapeHtml((enr as any).courses?.title ?? '-')}`,
      `💰 ${Number(enr.payment_amount ?? 0) > 0 ? Number(enr.payment_amount).toLocaleString('fa-IR') + ' تومان' : 'رایگان'}`,
      enr.payment_method ? `💳 ${escapeHtml(enr.payment_method)}` : '',
      `🕐 ${formatTehran(enr.created_at)}`,
    ].filter(Boolean).join('\n');
    return {
      targets: [], channels: (enr as any).course_id === START_COURSE_ID ? [CH_ORDERS, CH_START] : [CH_ORDERS],
      text, dedupe_key: `${event}:${enrollment_id}`,
      keyboard: [[{ text: 'مشاهده جزئیات', url: `https://academy.rafiei.co/admin-enrollment-details?id=${enrollment_id}` }]],
    };
  }

  return null;
}

const faDigits = (v: string) => v.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

async function buildConsultation(booking_id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(booking_id)) return null;
  const { data: booking } = await supabase
    .from('consultation_bookings')
    .select('full_name, phone, email, status, consultation_type, description, created_at, action_token, consultation_slots(date, start_time, end_time)')
    .eq('id', booking_id)
    .maybeSingle();
  if (!booking) return null;
  const b: any = booking;
  const slot: any = b.consultation_slots;
  let when = '';
  if (slot?.date) {
    const d = new Date(`${slot.date}T12:00:00Z`);
    const weekday = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', weekday: 'long' }).format(d);
    const dm = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', day: 'numeric', month: 'long' }).format(d);
    const t = (v?: string) => (v ? faDigits(String(v).slice(0, 5)) : '');
    when = `${weekday} ${dm}، ساعت ${t(slot.start_time)}${slot.end_time ? ` تا ${t(slot.end_time)}` : ''}`;
  }
  const header = b.status === 'confirmed' ? '✅ <b>مشاوره تایید شد</b>'
    : b.status === 'cancelled' ? '❌ <b>مشاوره لغو شد</b>'
    : '📅 <b>رزرو مشاوره جدید</b>';
  const phone = String(b.phone ?? '');
  const text = [
    header, ``,
    `👤 ${escapeHtml(b.full_name)}`,
    `📞 ${escapeHtml(phone && !phone.startsWith('0') && !phone.startsWith('+') ? '0' + phone : phone)}`,
    b.email ? `✉️ ${escapeHtml(b.email)}` : '',
    when ? `🗓 ${escapeHtml(when)}` : '',
    b.consultation_type ? `🏷 ${escapeHtml(b.consultation_type)}` : '',
    `📝 موضوع: ${b.description ? escapeHtml(b.description.slice(0, 1500)) : '—'}`,
    ``,
    `🕐 ثبت: ${formatTehran(b.created_at)}`,
  ].filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== '')).join('\n');
  const token = b.action_token;
  const base = `${Deno.env.get('SUPABASE_URL')}/functions/v1/consultation-action?token=${token}`;
  const details = { text: '🔎 مشاهده جزئیات', url: 'https://academy.rafiei.co/enroll/admin' };
  let keyboard: any;
  if (b.status === 'confirmed') {
    keyboard = token ? [[{ text: '🚫 لغو مشاوره', url: `${base}&action=cancel` }, details]] : [[details]];
  } else if (b.status === 'cancelled') {
    keyboard = [[details]];
  } else {
    keyboard = token ? [[
      { text: '✅ تایید', url: `${base}&action=approve` },
      { text: '❌ رد', url: `${base}&action=reject` },
    ]] : undefined;
  }
  return { text, keyboard };
}

async function updateConsultationMessages(booking_id: string) {
  let sheet_error: string | undefined;
  try { await syncConsultationSheet(supabase, booking_id); } catch (error) { sheet_error = String(error); }
  const built = await buildConsultation(booking_id);
  if (!built) return { skipped: true, sheet_error };
  const { data: rows } = await supabase
    .from('telegram_notification_queue')
    .select('id, chat_id, payload')
    .eq('notification_type', 'consultation_booking')
    .eq('status', 'sent')
    .eq('payload->>dedupe_key', `consult:${booking_id}`);
  let edited = 0;
  for (const row of rows ?? []) {
    const mid = Number((row as any).payload?.message_id);
    if (!mid) continue;
    const res: any = await runWithChannel('telegram', () => editMessage(Number(row.chat_id), mid, built.text, built.keyboard));
    if (res?.ok) edited++; else console.error('consult edit failed', JSON.stringify(res));
  }
  return { edited, sheet_error };
}

async function enqueueAndSend(type: string, data: any) {
  // Sheets must not depend on Telegram being enabled, delivered or deduplicated.
  let sheet_error: string | undefined;
  if (type === 'consultation_booking') {
    try { await syncConsultationSheet(supabase, String(data.booking_id ?? '')); } catch (error) { sheet_error = String(error); }
  }
  const msg = await buildMessage(type, data);
  if (!msg) return { skipped: true, sheet_error };
  if (msg.dedupe_key) {
    const { count } = await supabase
      .from('telegram_notification_queue')
      .select('id', { count: 'exact', head: true })
      .eq('notification_type', type)
      .eq('payload->>dedupe_key', msg.dedupe_key);
    if ((count ?? 0) > 0) return { skipped: true, duplicate: true, sheet_error };
  }

  if (msg.channels?.length) {
    const resolved: BotTarget[] = [];
    for (const u of msg.channels) {
      const id = await resolveChannel(u);
      if (id !== null) resolved.push({ chatId: id, channel: 'telegram' });
    }
    msg.targets = resolved;
  }
  for (const target of msg.targets) {
    const chat_id = target.chatId;
    const payload = { dedupe_key: msg.dedupe_key, text: msg.text, keyboard: msg.keyboard, photo_url: msg.photo_url, messenger: target.channel };
    const { data: row } = await supabase
      .from('telegram_notification_queue')
      .insert({ chat_id, payload, notification_type: type, status: 'pending' })
      .select('id')
      .single();

    try {
      const res = await runWithChannel(target.channel, () => (msg.photo_url
        ? sendPhoto(chat_id, msg.photo_url!, { caption: msg.text, keyboard: msg.keyboard })
        : sendMessage(chat_id, msg.text, { keyboard: msg.keyboard })));
      // Fallback to plain message if photo failed (e.g. invalid URL)
      let finalRes: any = res;
      if (!res?.ok && msg.photo_url) {
        finalRes = await runWithChannel(target.channel, () => sendMessage(chat_id, msg.text, { keyboard: msg.keyboard }));
      }
      if (finalRes?.ok) {
        await supabase.from('telegram_notification_queue').update({
          status: 'sent', sent_at: new Date().toISOString(), attempts: 1,
          payload: { ...payload, message_id: finalRes?.result?.message_id ?? null },
        }).eq('id', row?.id);
      } else {
        await supabase.from('telegram_notification_queue').update({
          status: 'failed', attempts: 1, last_error: JSON.stringify(finalRes),
        }).eq('id', row?.id);
      }
    } catch (e) {
      await supabase.from('telegram_notification_queue').update({
        status: 'failed', attempts: 1, last_error: String(e),
      }).eq('id', row?.id);
    }
  }
  return { sent: msg.targets.length, sheet_error };
}

async function processQueue() {
  const { data: rows } = await supabase
    .from('telegram_notification_queue')
    .select('*')
    .eq('status', 'failed')
    .lt('attempts', 3)
    .limit(20);

  let processed = 0;
  for (const row of rows ?? []) {
    try {
      const channel: Channel = row.payload?.messenger === 'bale' ? 'bale' : 'telegram';
      const res = await runWithChannel(channel, () => sendMessage(Number(row.chat_id), row.payload.text, { keyboard: row.payload.keyboard }));
      if (res?.ok) {
        await supabase.from('telegram_notification_queue').update({
          status: 'sent', sent_at: new Date().toISOString(), attempts: row.attempts + 1,
          payload: { ...row.payload, message_id: res.result?.message_id ?? null },
        }).eq('id', row.id);
        processed++;
      } else {
        await supabase.from('telegram_notification_queue').update({
          attempts: row.attempts + 1, last_error: JSON.stringify(res),
        }).eq('id', row.id);
      }
    } catch (e) {
      await supabase.from('telegram_notification_queue').update({
        attempts: row.attempts + 1, last_error: String(e),
      }).eq('id', row.id);
    }
  }
  return { processed };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    if (req.method === 'GET') {
      const result = await processQueue();
      return new Response(JSON.stringify(result), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const body = await req.json();
    const { type, ...data } = body;
    if (!type) {
      return new Response(JSON.stringify({ error: 'type required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (['consultation_booking', 'consultation_status'].includes(type)) {
      if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(String(data.booking_id ?? ''))) return new Response(JSON.stringify({ error: 'شناسه مشاوره نامعتبر است' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
      let allowed = !!bearer && bearer === Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      if (!allowed) {
        try { await requireSocialAdmin(req, supabase); allowed = true; } catch { /* Check the booking owner's existing academy session for creation only. */ }
      }
      if (!allowed && type === 'consultation_booking') {
        const token = req.headers.get('x-session-token');
        if (token) {
          const { data: session } = await supabase.from('user_sessions').select('user_id').eq('session_token', token).eq('is_active', true).gt('last_activity', new Date(Date.now() - 86400000).toISOString()).maybeSingle();
          if (session) {
            const { data: booking } = await supabase.from('consultation_bookings').select('user_id').eq('id', data.booking_id).single();
            allowed = booking?.user_id === session.user_id;
          }
        }
      }
      if (!allowed) return new Response(JSON.stringify({ error: 'دسترسی مشاوره معتبر نیست' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const result = type === 'consultation_status'
      ? await updateConsultationMessages(String(data.booking_id ?? ''))
      : await enqueueAndSend(type, data);
    return new Response(JSON.stringify(result), { status: result.sheet_error ? 502 : 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error('telegram-notify error:', e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
