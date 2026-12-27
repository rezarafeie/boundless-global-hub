// Shared bot brain — full role-based CRM/Lead bot.
// Runs identically on Telegram and on Bale; the active messenger comes from
// the channel context set by each webhook function.
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  currentChannel,
  runWithChannel,
  chatIdColumn,
  linkedAtColumn,
  chatIdPatch,
  channelLabel,
  isBale as isBaleChannel,
  type Channel,
} from './channel.ts';
import { consultationLinkPrefill, consultationLinkToken } from './consultation-telegram-link.ts';
import {
  sendMessage,
  editMessage,
  answerCallback,
  escapeHtml,
  formatTehran,
  downloadFile,
  mdToTelegramHtml,
  tgCall,
  sendRichMessage,
  appendButtonsAsLinks,
  type InlineKeyboard,


} from './telegram.ts';
import { ensureAccessWindow as gamEnsureAccessWindow } from './gamification.ts';
import { sendOrQueue as actSendOrQueue, sendExtraActivationMessages as actSendExtras } from './activation-messages.ts';
import { reviewApplication as chalReview, coachEmails as chalCoachEmails } from './challenge.ts';
import { handleEnrollmentReport, enrollmentReportAccess } from './enrollment-report.ts';
import { handleMessengerReply } from './messenger-telegram.ts';
import { privilegedReplyKeyboard, replyAction, allowsPrivilegedAction, isPrivilegedEntry, botVisibleForms } from './bot-menu-policy.ts';

// Only the challenge's coach (by email) may approve/reject from the bot.
async function chalCoachCheck(chat_id: number, participantId: string) {
  const { data: part } = await supabase.from('challenge_participants').select('challenge_id').eq('id', participantId).maybeSingle();
  if (!part) return null;
  const { data: ch } = await supabase.from('challenges').select('coach_email').eq('id', part.challenge_id).maybeSingle();
  const { data: me } = await supabase.from('chat_users').select('email').eq(chatIdColumn(), chat_id).maybeSingle();
  const mine = String(me?.email ?? '').trim().toLowerCase();
  return mine && chalCoachEmails(ch ?? {}).includes(mine) ? mine : null;
}

// After a student activates Telegram support, complete any gamification welcome
// channels that could not be delivered at enrollment time (Telegram was not linked yet).
async function gamificationWelcomeAfterActivation(userId: unknown, courseId: unknown) {
  try {
    const uid = Number(userId);
    const cid = String(courseId ?? '');
    if (!Number.isInteger(uid) || uid <= 0 || !cid) return;
    await gamEnsureAccessWindow(uid, cid);
  } catch (e) {
    console.warn('gamification welcome after activation failed', e);
  }
}
import {
  getFields as getReportFields,
  saveDailyReport,
  fetchPreviousReports,
  renderReportCardHtml,
  generateUserAnalysis,
  generateAdminPeriodSummary,
  getAdminChatIds,
  type ReportRole,
} from './daily-report.ts';
import {
  parseBroadcastButtons,
  buttonsToKeyboard,
  renderBroadcastText,
  fetchBroadcastTargets,
  runBroadcastQueue,
  type BroadcastButton,
} from './bot-broadcast.ts';


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-telegram-bot-api-secret-token',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const WEBHOOK_SECRET = (Deno.env.get('TELEGRAM_WEBHOOK_SECRET') ?? '').replace(/[^A-Za-z0-9_-]/g, '');
const PAGE_SIZE = 5;

async function saveBusinessConnectionId(connectionId: string | null | undefined) {
  if (!connectionId) return;
  const { error } = await supabase
    .from('admin_settings')
    .update({
      telegram_business_connection_id: connectionId,
      telegram_business_connection_updated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any)
    .eq('id', 1);
  if (error) console.error('failed to save telegram business connection id:', error);
  else console.log('saved telegram business connection id:', connectionId);
}

// ============ Types ============
type Role = 'admin' | 'sales_manager' | 'sales_agent' | 'social_admin' | 'student' | null;
interface BotUser {
  id: number;
  name: string;
  role: Role;
  telegram_chat_id: number;
  phone?: string | null;
}
interface Filters {
  course_id?: string;
  crm_status?: string; // crm status id or 'no_crm' or undefined
  period?: 'today' | 'week' | 'month' | 'all';
  unassigned?: boolean;
}

// ============ User resolution ============
const ROLE_PRIORITY: Role[] = ['student', 'sales_agent', 'social_admin', 'sales_manager', 'admin'];

function normalizeRole(value: string | null | undefined): Role {
  if (value === 'admin' || value === 'sales_manager' || value === 'sales_agent' || value === 'social_admin') return value;
  return 'student';
}

function pickHigherRole(current: Role, candidate: string | null | undefined): Role {
  const normalized = normalizeRole(candidate);
  return ROLE_PRIORITY.indexOf(normalized) > ROLE_PRIORITY.indexOf(current ?? 'student') ? normalized : current;
}

function phoneVariants(phone: string | null | undefined): string[] {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return [];
  const withoutCountry = digits.startsWith('98') ? digits.slice(2) : digits;
  const withoutZero = withoutCountry.replace(/^0/, '');
  return Array.from(new Set([
    digits,
    withoutCountry,
    withoutZero,
    `0${withoutZero}`,
    `98${withoutZero}`,
    `+98${withoutZero}`,
  ].filter(Boolean)));
}

async function resolveUser(chat_id: number): Promise<BotUser | null> {
  const { data } = await supabase
    .from('chat_users')
    .select('id, name, role, is_messenger_admin, telegram_chat_id, bale_chat_id, phone')
    .eq(chatIdColumn(), chat_id)
    .maybeSingle();
  if (!data) return null;
  let role: Role = normalizeRole(data.role as string | null);
  if (data.is_messenger_admin) role = 'admin';

  // Also check user_roles table (canonical source) so admin/social_admin roles surface even when chat_users.role is stale.
  const { data: directRoles } = await supabase
    .from('user_roles')
    .select('role_name')
    .eq('user_id', data.id)
    .eq('is_active', true);
  for (const r of directRoles ?? []) role = pickHigherRole(role, (r as any).role_name);

  // Some users have duplicate chat_users rows with the same normalized phone (e.g. 09... and 9...).
  // If the linked Telegram row is the non-admin duplicate, inherit the highest active/admin role from the matching phone records.
  const variants = phoneVariants(data.phone);
  if (variants.length) {
    const { data: phoneMatches } = await supabase
      .from('chat_users')
      .select('id, role, is_messenger_admin')
      .in('phone', variants)
      .limit(20);

    const ids = Array.from(new Set((phoneMatches ?? []).map((u: any) => u.id).filter(Boolean)));
    for (const u of phoneMatches ?? []) {
      if ((u as any).is_messenger_admin) role = 'admin';
      role = pickHigherRole(role, (u as any).role);
    }

    if (ids.length) {
      const { data: relatedRoles } = await supabase
        .from('user_roles')
        .select('role_name')
        .in('user_id', ids)
        .eq('is_active', true);
      for (const r of relatedRoles ?? []) role = pickHigherRole(role, (r as any).role_name);
    }
  }

  return { id: data.id, name: data.name, role, telegram_chat_id: chat_id, phone: data.phone };
}

// ============ Session state ============
async function getSession(chat_id: number) {
  const { data } = await supabase
    .from('telegram_bot_sessions')
    .select('*')
    .eq('chat_id', chat_id)
    .eq('channel', currentChannel())
    .maybeSingle();
  if (!data) return null;
  if (new Date(data.expires_at) < new Date()) return null;
  return data;
}

async function setSession(chat_id: number, user_id: number | null, state: string | null, context: any = {}) {
  const expires_at = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  await supabase.from('telegram_bot_sessions').upsert({
    chat_id, channel: currentChannel(), user_id, state, context, expires_at, updated_at: new Date().toISOString(),
  }, { onConflict: 'chat_id,channel' });
}


async function getFilters(chat_id: number): Promise<Filters> {
  const s = await getSession(chat_id);
  return (s?.context?.filters ?? {}) as Filters;
}

async function saveFilters(chat_id: number, user_id: number, filters: Filters) {
  const s = await getSession(chat_id);
  const ctx = { ...(s?.context ?? {}), filters };
  await setSession(chat_id, user_id, s?.state ?? null, ctx);
}

async function clearSession(chat_id: number) {
  await supabase.from('telegram_bot_sessions').delete().eq('chat_id', chat_id).eq('channel', currentChannel());
}

// ============ Broadcast (اطلاعیه همگانی) ============
async function showBroadcastPreview(chat_id: number, user: BotUser, text: string, buttons: BroadcastButton[]) {
  const targets = await fetchBroadcastTargets(supabase);
  const eta = Math.ceil(targets.length / 22);
  await sendMessage(chat_id, `👁 <b>پیش‌نمایش اطلاعیه</b>\n<i>پیام زیر دقیقاً به همین شکل ارسال می‌شود:</i>`);
  await sendMessage(chat_id, renderBroadcastText(text), { keyboard: buttonsToKeyboard(buttons) });
  const info = [
    `📋 <b>وضعیت صف ارسال</b>`,
    ``,
    `👥 تعداد مخاطبان: <b>${targets.length}</b>`,
    `🔘 دکمه‌ها: <b>${buttons.length ? buttons.map(b => b.text).join(' | ') : 'ندارد'}</b>`,
    `⚡️ سرعت ارسال: <b>22 پیام در ثانیه</b> (جلوگیری از خطای 429)`,
    `🕐 زمان تخمینی: ~<b>${eta}</b> ثانیه`,
    ``,
    `➕ برای افزودن دکمه، هر دکمه را در یک خط بفرستید:`,
    `<code>عنوان دکمه | https://example.com</code>`,
  ].join('\n');
  await sendMessage(chat_id, info, {
    keyboard: [
      [{ text: '✅ تایید و شروع ارسال', callback_data: 'admin:bc_send' }],
      ...(buttons.length ? [[{ text: '🗑 حذف دکمه‌ها', callback_data: 'admin:bc_clear' }]] : []),
      [{ text: '❌ انصراف', callback_data: 'admin:menu' }],
    ],
  });
}

async function startBroadcast(chat_id: number, user: BotUser, text: string, buttons: BroadcastButton[]) {
  const targets = await fetchBroadcastTargets(supabase);
  await clearSession(chat_id);
  if (!targets.length) {
    await sendMessage(chat_id, '❌ هیچ کاربر لینک‌شده‌ای برای ارسال یافت نشد.', { keyboard: await mainMenu(user) });
    return;
  }
  const progress: any = await sendMessage(chat_id, `📤 صف ارسال ساخته شد — <b>${targets.length}</b> پیام…`);
  const progressMessageId = progress?.result?.message_id;
  if (!progressMessageId) return;
  const job = runBroadcastQueue({ adminChatId: chat_id, progressMessageId, text, buttons, targets })
    .catch((e) => console.error('broadcast queue error:', e));
  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime;
  if (rt?.waitUntil) rt.waitUntil(job); else await job;
}



// ============ Menus ============
function twoColumnKeyboard(rows: InlineKeyboard): InlineKeyboard {
  const buttons = rows.flat();
  const paired: InlineKeyboard = [];
  for (let i = 0; i < buttons.length; i += 2) paired.push(buttons.slice(i, i + 2));
  return paired;
}

async function mainMenu(user: BotUser | null): Promise<InlineKeyboard> {
  // Common account menu is identical for every role; privileged entries live below the composer.
  const rows: InlineKeyboard = [];
  let courseCount = 0, testCount = 0;
  if (user?.id) {
    const { data: u } = await supabase.from('chat_users').select('phone').eq('id', user.id).maybeSingle();
    const phone = u?.phone ?? user.phone ?? null;
    if (phone) {
      const variants = [phone, `0${phone}`, phone.replace(/^0/, '')];
      const [{ count: cc }, { count: tc }] = await Promise.all([
        supabase.from('enrollments').select('id', { count: 'exact', head: true })
          .in('phone', variants).in('payment_status', ['success', 'completed']),
        supabase.from('test_enrollments').select('id', { count: 'exact', head: true })
          .in('phone', variants),
      ]);
      courseCount = cc ?? 0;
      testCount = tc ?? 0;
    }
  }
  if (courseCount > 0) rows.push([{ text: '🎓 دوره‌های من', callback_data: 'student:my_courses' }]);
  if (testCount > 0) rows.push([{ text: '🧪 آزمون‌های من', callback_data: 'student:my_tests' }]);
  rows.push([{ text: '🛒 ثبت‌نام در دوره جدید', callback_data: 'student:browse:0' }]);
  rows.push([{ text: '👤 پروفایل', callback_data: 'student:profile' }]);
  return twoColumnKeyboard(rows);
}

function loginMenu(): InlineKeyboard {
  return [[{ text: '🔐 ورود با شماره موبایل', callback_data: 'login:start' }]];
}

function welcomeText(user: BotUser): string {
  const roleNames: Record<string, string> = {
    admin: 'مدیر کل',
    sales_manager: 'مدیر فروش',
    sales_agent: 'کارشناس فروش',
    social_admin: 'مدیر شبکه‌های اجتماعی',
    student: 'دانشجو',
  };
  return [
    `سلام <b>${escapeHtml(user.name)}</b> 👋`,
    `نقش شما: <b>${roleNames[user.role ?? 'student']}</b>`,
    ``,
    `از منوی زیر استفاده کنید:`,
  ].join('\n');
}

function roleLabel(role: string | null | undefined): string {
  const roleNames: Record<string, string> = {
    admin: 'مدیر کل', sales_manager: 'مدیر فروش', sales_agent: 'کارشناس فروش',
    social_admin: 'مدیر شبکه‌های اجتماعی', student: 'دانشجو',
  };
  return roleNames[role ?? 'student'] ?? 'کاربر';
}

async function loadWelcomeTemplates(): Promise<{ logged_in: string | null; logged_out: string | null }> {
  const { data } = await supabase
    .from('admin_settings')
    .select('telegram_bot_welcome_logged_in, telegram_bot_welcome_logged_out')
    .eq('id', 1)
    .maybeSingle();
  return {
    logged_in: (data as any)?.telegram_bot_welcome_logged_in ?? null,
    logged_out: (data as any)?.telegram_bot_welcome_logged_out ?? null,
  };
}

function fmtTehran(kind: 'date' | 'time' | 'datetime'): string {
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Tehran' };
  if (kind === 'date' || kind === 'datetime') {
    opts.year = 'numeric'; opts.month = '2-digit'; opts.day = '2-digit';
  }
  if (kind === 'time' || kind === 'datetime') {
    opts.hour = '2-digit'; opts.minute = '2-digit';
  }
  return new Intl.DateTimeFormat('fa-IR', opts).format(now);
}

function applyWelcomePlaceholders(template: string, ctx: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_m, k) => ctx[k] ?? '');
}

async function buildWelcomeContext(chat_id: number, user: BotUser | null): Promise<Record<string, string>> {
  const ctx: Record<string, string> = {
    chat_id: String(chat_id),
    date: fmtTehran('date'),
    time: fmtTehran('time'),
    datetime: fmtTehran('datetime'),
    name: '', first_name: '', last_name: '', phone: '', email: '', role: '', courses: '',
  };
  if (!user) return ctx;
  const { data: u } = await supabase
    .from('chat_users')
    .select('name, first_name, last_name, phone, email, role')
    .eq('id', user.id)
    .maybeSingle();
  const nm = (u as any) ?? {};
  ctx.name = escapeHtml(nm.name ?? user.name ?? '');
  ctx.first_name = escapeHtml(nm.first_name ?? '');
  ctx.last_name = escapeHtml(nm.last_name ?? '');
  ctx.phone = escapeHtml(nm.phone ?? user.phone ?? '');
  ctx.email = escapeHtml(nm.email ?? '');
  ctx.role = escapeHtml(roleLabel(user.role));
  const phone = nm.phone ?? user.phone;
  if (phone) {
    const variants = [phone, `0${phone}`, String(phone).replace(/^0/, '')];
    const { data: enrs } = await supabase
      .from('enrollments')
      .select('courses(title)')
      .in('phone', variants)
      .in('payment_status', ['success', 'completed'])
      .limit(20);
    const titles = (enrs ?? []).map((e: any) => e.courses?.title).filter(Boolean);
    ctx.courses = escapeHtml(titles.join('، '));
  }
  return ctx;
}

async function renderWelcome(chat_id: number, user: BotUser | null): Promise<string> {
  const templates = await loadWelcomeTemplates();
  const tpl = user ? templates.logged_in : templates.logged_out;
  if (tpl && tpl.trim()) {
    const ctx = await buildWelcomeContext(chat_id, user);
    return applyWelcomePlaceholders(tpl, ctx);
  }
  // Fallback to defaults
  if (user) return welcomeText(user);
  return [
    `👋 <b>به ربات آکادمی رفیعی خوش آمدید</b>`, ``,
    `از فرم‌های زیر استفاده کنید یا با شماره موبایل وارد شوید.`, ``,
    `Chat ID شما: <code>${chat_id}</code>`,
  ].join('\n');
}

// ============ Filter helpers ============
function periodSince(p?: string): string | null {
  const now = new Date();
  if (p === 'today') { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.toISOString(); }
  if (p === 'week') return new Date(now.getTime() - 7 * 86400000).toISOString();
  if (p === 'month') return new Date(now.getTime() - 30 * 86400000).toISOString();
  return null;
}

async function getCrmStatusMap() {
  const { data } = await supabase.from('crm_statuses').select('id, label').eq('is_active', true).order('order_index');
  return data ?? [];
}

async function filterByCrmStatus(enrollmentIds: string[], statusFilter: string): Promise<Set<string>> {
  if (!enrollmentIds.length) return new Set();
  // Get phones from enrollments
  const { data: enrs } = await supabase.from('enrollments').select('id, phone').in('id', enrollmentIds);
  const phoneMap = new Map<string, string>(); // phone -> enrollment_id
  enrs?.forEach(e => phoneMap.set(e.phone, e.id));
  const phones = Array.from(phoneMap.keys());
  if (!phones.length) return new Set();

  const { data: users } = await supabase.from('chat_users').select('id, phone').in('phone', phones);
  const userIdToEnr = new Map<number, string>();
  users?.forEach(u => { const e = phoneMap.get(u.phone); if (e) userIdToEnr.set(u.id, e); });

  if (statusFilter === 'no_crm') {
    const withCrm = new Set<string>();
    if (userIdToEnr.size) {
      const { data: notes } = await supabase.from('crm_notes').select('user_id').in('user_id', Array.from(userIdToEnr.keys()));
      notes?.forEach(n => { const e = userIdToEnr.get(n.user_id); if (e) withCrm.add(e); });
    }
    return new Set(enrollmentIds.filter(id => !withCrm.has(id)));
  }

  const statuses = await getCrmStatusMap();
  const target = statuses.find(s => s.id.startsWith(statusFilter));
  if (!target) return new Set();

  const matched = new Set<string>();
  if (userIdToEnr.size) {
    const { data: notes } = await supabase.from('crm_notes')
      .select('user_id, status, created_at').in('user_id', Array.from(userIdToEnr.keys()))
      .order('created_at', { ascending: false });
    const latestByUser = new Map<number, string>();
    notes?.forEach(n => { if (!latestByUser.has(n.user_id)) latestByUser.set(n.user_id, n.status ?? ''); });
    latestByUser.forEach((status, uid) => {
      if (status === target.label) { const e = userIdToEnr.get(uid); if (e) matched.add(e); }
    });
  }
  return matched;
}

// ============ Lead listing ============
async function getAgentLeads(agent_user_id: number, page: number, filters: Filters) {
  const { data: sa } = await supabase.from('sales_agents').select('id').eq('user_id', agent_user_id).maybeSingle();
  if (!sa) return { items: [], total: 0 };

  // Get all assignments for this agent (we need to post-filter by enrollment fields)
  const { data: assignments } = await supabase
    .from('lead_assignments').select('enrollment_id, assigned_at')
    .eq('sales_agent_id', sa.id).order('assigned_at', { ascending: false }).limit(500);

  let enrollmentIds = (assignments ?? []).map(a => a.enrollment_id);
  if (!enrollmentIds.length) return { items: [], total: 0 };

  let q = supabase.from('enrollments')
    .select('id, full_name, phone, payment_amount, created_at, course_id, courses(title)')
    .in('id', enrollmentIds);
  if (filters.course_id) q = q.eq('course_id', filters.course_id);
  const since = periodSince(filters.period);
  if (since) q = q.gte('created_at', since);
  const { data: enrolls } = await q;
  let list = enrolls ?? [];

  if (filters.crm_status) {
    const matched = await filterByCrmStatus(list.map(e => e.id), filters.crm_status);
    list = list.filter(e => matched.has(e.id));
  }

  // Sort by assignment order
  const order = new Map(enrollmentIds.map((id, i) => [id, i]));
  list.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));

  const total = list.length;
  return { items: list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE), total };
}

async function getAllLeads(page: number, filters: Filters) {
  let q = supabase.from('enrollments')
    .select('id, full_name, phone, payment_amount, created_at, course_id, courses(title)', { count: 'exact' })
    .in('payment_status', ['success', 'completed']);
  if (filters.course_id) q = q.eq('course_id', filters.course_id);
  const since = periodSince(filters.period);
  if (since) q = q.gte('created_at', since);

  if (filters.unassigned) {
    const { data: assigned } = await supabase.from('lead_assignments').select('enrollment_id').limit(5000);
    const assignedIds = (assigned ?? []).map(a => a.enrollment_id);
    if (assignedIds.length) q = q.not('id', 'in', `(${assignedIds.map(i => `"${i}"`).join(',')})`);
  }

  if (filters.crm_status) {
    // Fetch larger batch then filter
    const { data: candidates } = await q.order('created_at', { ascending: false }).limit(200);
    let list = candidates ?? [];
    const matched = await filterByCrmStatus(list.map(e => e.id), filters.crm_status);
    list = list.filter(e => matched.has(e.id));
    return { items: list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE), total: list.length };
  }

  const { data, count } = await q.order('created_at', { ascending: false })
    .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
  return { items: data ?? [], total: count ?? 0 };
}

function filtersSummary(f: Filters, courseTitle?: string): string {
  const parts: string[] = [];
  if (f.course_id) parts.push(`📚 ${courseTitle ?? f.course_id.slice(0, 8)}`);
  if (f.period && f.period !== 'all') {
    const p: any = { today: 'امروز', week: 'هفته اخیر', month: 'ماه اخیر' };
    parts.push(`🗓 ${p[f.period]}`);
  }
  if (f.crm_status) parts.push(`🏷 ${f.crm_status === 'no_crm' ? 'بدون CRM' : 'وضعیت خاص'}`);
  if (f.unassigned) parts.push(`🆓 تخصیص‌نشده`);
  return parts.length ? `\n<i>فیلتر: ${parts.join(' • ')}</i>` : '';
}

async function renderLeadsList(
  chat_id: number, message_id: number | null, user: BotUser,
  scope: 'my' | 'all', page = 0,
) {
  const filters = await getFilters(chat_id);
  let courseTitle: string | undefined;
  if (filters.course_id) {
    const { data: c } = await supabase.from('courses').select('title').eq('id', filters.course_id).maybeSingle();
    courseTitle = c?.title;
  }

  const { items, total } = scope === 'my'
    ? await getAgentLeads(user.id, page, filters)
    : await getAllLeads(page, filters);

  const headerText = `📋 <b>${scope === 'my' ? 'لیدهای من' : 'همه لیدها'}</b>${filtersSummary(filters, courseTitle)}`;

  const keyboard: InlineKeyboard = [];
  keyboard.push([{ text: '🔍 فیلترها', callback_data: `filters:open:${scope}` }]);

  if (items.length === 0) {
    keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
    const text = `${headerText}\n\n📭 لیدی یافت نشد.`;
    if (message_id) await editMessage(chat_id, message_id, text, keyboard);
    else await sendMessage(chat_id, text, { keyboard });
    return;
  }

  const lines = [headerText, ``, `صفحه ${page + 1} از ${Math.max(1, Math.ceil(total / PAGE_SIZE))} (${total} مورد)`, ''];
  for (const e of items as any[]) {
    const courseTitle2 = e.courses?.title ?? '-';
    lines.push(`• <b>${escapeHtml(e.full_name)}</b> — ${escapeHtml(courseTitle2)}`);
    keyboard.push([{ text: `👁 ${e.full_name}`, callback_data: `lead:view:${e.id}` }]);
  }

  const nav: any[] = [];
  if (page > 0) nav.push({ text: '⬅️ قبلی', callback_data: `leads:${scope}:${page - 1}` });
  if ((page + 1) * PAGE_SIZE < total) nav.push({ text: 'بعدی ➡️', callback_data: `leads:${scope}:${page + 1}` });
  if (nav.length) keyboard.push(nav);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);

  const text = lines.join('\n');
  if (message_id) await editMessage(chat_id, message_id, text, keyboard);
  else await sendMessage(chat_id, text, { keyboard });
}

// ============ Filter menus ============
async function renderFiltersMenu(chat_id: number, message_id: number, scope: 'my' | 'all') {
  const f = await getFilters(chat_id);
  const keyboard: InlineKeyboard = [
    [{ text: `📚 دوره ${f.course_id ? '✅' : ''}`, callback_data: `filters:course:${scope}:0` }],
    [{ text: `🏷 وضعیت CRM ${f.crm_status ? '✅' : ''}`, callback_data: `filters:crm:${scope}` }],
    [{ text: `🗓 بازه زمانی ${f.period && f.period !== 'all' ? '✅' : ''}`, callback_data: `filters:period:${scope}` }],
  ];
  if (scope === 'all') {
    keyboard.push([{ text: `🆓 فقط تخصیص‌نشده ${f.unassigned ? '✅' : ''}`, callback_data: `filters:toggle_unassigned:${scope}` }]);
  }
  keyboard.push([{ text: '🗑 پاک کردن فیلترها', callback_data: `filters:clear:${scope}` }]);
  keyboard.push([{ text: '⬅️ بازگشت به لیست', callback_data: `leads:${scope}:0` }]);
  await editMessage(chat_id, message_id, '🔍 <b>فیلترها:</b>', keyboard);
}

async function renderCoursePicker(chat_id: number, message_id: number, scope: 'my' | 'all', page: number, prefix: string) {
  const { data: courses, count } = await supabase.from('courses').select('id, title', { count: 'exact' })
    .order('created_at', { ascending: false }).range(page * 8, page * 8 + 7);
  const keyboard: InlineKeyboard = (courses ?? []).map(c => [{
    text: c.title, callback_data: `${prefix}:pick:${scope}:${c.id.slice(0, 8)}`,
  }]);
  const nav: any[] = [];
  if (page > 0) nav.push({ text: '⬅️', callback_data: `${prefix}:list:${scope}:${page - 1}` });
  if ((page + 1) * 8 < (count ?? 0)) nav.push({ text: '➡️', callback_data: `${prefix}:list:${scope}:${page + 1}` });
  if (nav.length) keyboard.push(nav);
  keyboard.push([{ text: '❌ بدون فیلتر دوره', callback_data: `${prefix}:pick:${scope}:none` }]);
  keyboard.push([{ text: '⬅️ بازگشت', callback_data: `filters:open:${scope}` }]);
  await editMessage(chat_id, message_id, '📚 <b>دوره را انتخاب کنید:</b>', keyboard);
}

async function renderCrmStatusPicker(chat_id: number, message_id: number, scope: 'my' | 'all') {
  const statuses = await getCrmStatusMap();
  const keyboard: InlineKeyboard = statuses.map(s => [{
    text: s.label, callback_data: `filters:crm_pick:${scope}:${s.id.slice(0, 8)}`,
  }]);
  keyboard.push([{ text: '🚫 بدون CRM', callback_data: `filters:crm_pick:${scope}:no_crm` }]);
  keyboard.push([{ text: '❌ بدون فیلتر', callback_data: `filters:crm_pick:${scope}:none` }]);
  keyboard.push([{ text: '⬅️ بازگشت', callback_data: `filters:open:${scope}` }]);
  await editMessage(chat_id, message_id, '🏷 <b>وضعیت CRM:</b>', keyboard);
}

async function renderPeriodPicker(chat_id: number, message_id: number, scope: 'my' | 'all') {
  const keyboard: InlineKeyboard = [
    [{ text: 'امروز', callback_data: `filters:period_pick:${scope}:today` }],
    [{ text: 'هفته اخیر', callback_data: `filters:period_pick:${scope}:week` }],
    [{ text: 'ماه اخیر', callback_data: `filters:period_pick:${scope}:month` }],
    [{ text: 'همه', callback_data: `filters:period_pick:${scope}:all` }],
    [{ text: '⬅️ بازگشت', callback_data: `filters:open:${scope}` }],
  ];
  await editMessage(chat_id, message_id, '🗓 <b>بازه زمانی:</b>', keyboard);
}

// ============ Lead detail ============
async function renderLeadDetail(chat_id: number, message_id: number | null, user: BotUser, enrollment_id: string) {
  const { data: enr, error } = await supabase.from('enrollments')
    .select('id, full_name, phone, payment_amount, created_at, course_id, courses(title)')
    .eq('id', enrollment_id).maybeSingle();
  if (error || !enr) {
    const text = `❌ لید یافت نشد.${error ? `\n<code>${escapeHtml(error.message)}</code>` : ''}`;
    if (message_id) await editMessage(chat_id, message_id, text, [[{ text: '🏠', callback_data: 'menu:home' }]]);
    else await sendMessage(chat_id, text);
    return;
  }

  if (user.role === 'sales_agent') {
    const { data: ok } = await supabase.rpc('check_sales_agent_lead_access', {
      p_agent_user_id: user.id, p_enrollment_id: enrollment_id,
    });
    if (!ok) {
      const text = '🚫 شما به این لید دسترسی ندارید.';
      if (message_id) await editMessage(chat_id, message_id, text, [[{ text: '🏠', callback_data: 'menu:home' }]]);
      else await sendMessage(chat_id, text);
      return;
    }
  }

  const { data: chatUser } = await supabase.from('chat_users').select('id').eq('phone', enr.phone).maybeSingle();
  let latestNote: any = null;
  let currentStatus = '-';
  let notesCount = 0;
  if (chatUser?.id) {
    const { data: notes } = await supabase.from('crm_notes')
      .select('content, status, created_at').eq('user_id', chatUser.id)
      .order('created_at', { ascending: false }).limit(5);
    if (notes && notes[0]) {
      latestNote = notes[0];
      currentStatus = notes[0].status ?? '-';
      notesCount = notes.length;
    }
  }

  // Current assignment
  const { data: assign } = await supabase.from('lead_assignments')
    .select('sales_agent_id, sales_agents(chat_users(name))')
    .eq('enrollment_id', enrollment_id).order('assigned_at', { ascending: false }).limit(1);
  const assignedAgent = (assign as any)?.[0]?.sales_agents?.chat_users?.name;

  const lines = [
    `👤 <b>${escapeHtml(enr.full_name)}</b>`,
    `📞 <code>${escapeHtml(enr.phone)}</code>`,
    `📚 ${escapeHtml((enr as any).courses?.title ?? '-')}`,
    `💰 ${enr.payment_amount?.toLocaleString('fa-IR') ?? '-'} تومان`,
    `📅 ${formatTehran(enr.created_at)}`,
    ``,
    `<b>وضعیت فعلی:</b> ${escapeHtml(currentStatus)}`,
    assignedAgent ? `<b>کارشناس:</b> ${escapeHtml(assignedAgent)}` : '<b>کارشناس:</b> تخصیص نیافته',
    `<b>تعداد یادداشت‌ها:</b> ${notesCount}`,
  ];
  if (latestNote?.content) {
    lines.push('', `<b>آخرین یادداشت:</b>`, escapeHtml(latestNote.content.slice(0, 300)));
  }

  const keyboard: InlineKeyboard = [
    [{ text: '✏️ تغییر وضعیت', callback_data: `status:pick:${enrollment_id}` }],
    [{ text: '📝 افزودن یادداشت', callback_data: `note:add:${enrollment_id}` }],
    [{ text: '📜 یادداشت‌ها', callback_data: `notes:list:${enrollment_id}` }],
  ];

  if (user.role === 'admin' || user.role === 'sales_manager') {
    keyboard.push([{ text: '👤 تخصیص به کارشناس', callback_data: `assign:pick:${enrollment_id}` }]);
  }
  keyboard.push([{ text: '⬅️ بازگشت', callback_data: `leads:my:0` }, { text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);

  const text = lines.join('\n');
  if (message_id) await editMessage(chat_id, message_id, text, keyboard);
  else await sendMessage(chat_id, text, { keyboard });
}

async function renderNotesList(chat_id: number, message_id: number, enrollment_id: string) {
  const { data: enr } = await supabase.from('enrollments').select('phone').eq('id', enrollment_id).maybeSingle();
  if (!enr) return;
  const { data: chatUser } = await supabase.from('chat_users').select('id').eq('phone', enr.phone).maybeSingle();
  if (!chatUser) {
    await editMessage(chat_id, message_id, '📭 یادداشتی یافت نشد.', [[{ text: '⬅️ بازگشت', callback_data: `lead:view:${enrollment_id}` }]]);
    return;
  }
  const { data: notes } = await supabase.from('crm_notes')
    .select('content, status, created_at, type').eq('user_id', chatUser.id)
    .order('created_at', { ascending: false }).limit(10);
  const lines = ['📜 <b>یادداشت‌ها (۱۰ مورد اخیر):</b>', ''];
  (notes ?? []).forEach((n, i) => {
    lines.push(`<b>${i + 1}.</b> ${formatTehran(n.created_at)}`);
    if (n.status) lines.push(`   🏷 ${escapeHtml(n.status)}`);
    if (n.content) lines.push(`   ${escapeHtml(n.content.slice(0, 200))}`);
    lines.push('');
  });
  if (!notes?.length) lines.push('یادداشتی یافت نشد.');
  await editMessage(chat_id, message_id, lines.join('\n'), [[{ text: '⬅️ بازگشت', callback_data: `lead:view:${enrollment_id}` }]]);
}

// ============ Status picker ============
async function renderStatusPicker(chat_id: number, message_id: number, enrollment_id: string) {
  const statuses = await getCrmStatusMap();
  const keyboard: InlineKeyboard = statuses.map(s => [{
    text: s.label, callback_data: `status:set:${enrollment_id}:${s.id.slice(0, 8)}`,
  }]);
  keyboard.push([{ text: '⬅️ انصراف', callback_data: `lead:view:${enrollment_id}` }]);
  await editMessage(chat_id, message_id, '✏️ <b>وضعیت جدید را انتخاب کنید:</b>', keyboard);
}

async function setLeadStatus(user: BotUser, enrollment_id: string, statusPrefix: string): Promise<string> {
  const statuses = await getCrmStatusMap();
  const status = statuses.find(s => s.id.startsWith(statusPrefix));
  if (!status) return '❌ وضعیت یافت نشد';

  const { data: enr } = await supabase.from('enrollments').select('phone, course_id').eq('id', enrollment_id).maybeSingle();
  if (!enr) return '❌ لید یافت نشد';
  const { data: chatUser } = await supabase.from('chat_users').select('id').eq('phone', enr.phone).maybeSingle();
  if (!chatUser) return '❌ کاربر یافت نشد';

  const { error } = await supabase.from('crm_notes').insert({
    user_id: chatUser.id, type: 'status_change',
    content: `تغییر وضعیت از طریق تلگرام توسط ${user.name}`,
    status: status.label, course_id: enr.course_id, created_by: String(user.id),
  });
  if (error) return `❌ خطا: ${error.message}`;
  return `✅ وضعیت به «${status.label}» تغییر یافت.`;
}

// ============ Agent picker (single assign) ============
async function renderAgentPicker(chat_id: number, message_id: number, enrollment_id: string) {
  const { data: agents } = await supabase.from('sales_agents')
    .select('user_id, chat_users!inner(id, name)').eq('is_active', true).limit(30);

  const keyboard: InlineKeyboard = (agents ?? []).map((a: any) => [{
    text: a.chat_users.name, callback_data: `assign:do:${enrollment_id}:${a.user_id}`,
  }]);
  keyboard.push([{ text: '⬅️ انصراف', callback_data: `lead:view:${enrollment_id}` }]);
  await editMessage(chat_id, message_id, '👤 <b>کارشناس را انتخاب کنید:</b>', keyboard);
}

async function assignLead(assignerId: number, enrollment_id: string, agent_user_id: number): Promise<string> {
  const { data, error } = await supabase.rpc('distribute_lead_to_agent', {
    p_enrollment_id: enrollment_id, p_agent_user_id: agent_user_id, p_assigned_by: assignerId,
  });
  if (error || !data) return `❌ تخصیص ناموفق${error ? `: ${error.message}` : ''}`;

  try {
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/telegram-notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
      body: JSON.stringify({ type: 'lead_assigned', agent_user_id, enrollment_id }),
    });
  } catch (e) { console.error('notify failed:', e); }

  return '✅ لید با موفقیت تخصیص یافت.';
}

// ============ Bulk assignment ============
async function bulkStart(chat_id: number, message_id: number, user_id: number, page = 0) {
  const { data: courses, count } = await supabase.from('courses').select('id, title', { count: 'exact' })
    .order('created_at', { ascending: false }).range(page * 8, page * 8 + 7);
  const keyboard: InlineKeyboard = (courses ?? []).map(c => [{
    text: c.title, callback_data: `bulk:course:${c.id.slice(0, 8)}`,
  }]);
  const nav: any[] = [];
  if (page > 0) nav.push({ text: '⬅️', callback_data: `bulk:courses:${page - 1}` });
  if ((page + 1) * 8 < (count ?? 0)) nav.push({ text: '➡️', callback_data: `bulk:courses:${page + 1}` });
  if (nav.length) keyboard.push(nav);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  await editMessage(chat_id, message_id, '🎯 <b>تخصیص دسته‌جمعی</b>\n\nگام ۱: دوره را انتخاب کنید:', keyboard);
}

async function bulkPickAgent(chat_id: number, message_id: number, user: BotUser, course_full_id: string) {
  await setSession(chat_id, user.id, 'bulk', { course_id: course_full_id });
  const { data: agents } = await supabase.from('sales_agents')
    .select('user_id, chat_users!inner(id, name)').eq('is_active', true).limit(30);
  const keyboard: InlineKeyboard = (agents ?? []).map((a: any) => [{
    text: a.chat_users.name, callback_data: `bulk:agent:${a.user_id}`,
  }]);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);

  // Count unassigned in this course
  const { data: enrs } = await supabase.from('enrollments').select('id')
    .eq('course_id', course_full_id).in('payment_status', ['success', 'completed']).limit(2000);
  const allIds = (enrs ?? []).map(e => e.id);
  let unassignedCount = 0;
  if (allIds.length) {
    const { data: assigned } = await supabase.from('lead_assignments').select('enrollment_id').in('enrollment_id', allIds);
    const assignedSet = new Set((assigned ?? []).map(a => a.enrollment_id));
    unassignedCount = allIds.filter(id => !assignedSet.has(id)).length;
  }

  await editMessage(chat_id, message_id,
    `🎯 <b>تخصیص دسته‌جمعی</b>\n\nلیدهای تخصیص‌نشده: <b>${unassignedCount}</b>\n\nگام ۲: کارشناس را انتخاب کنید:`,
    keyboard);
}

async function bulkPickCount(chat_id: number, message_id: number, user: BotUser, agent_user_id: number) {
  const s = await getSession(chat_id);
  const course_id = s?.context?.course_id;
  if (!course_id) { await editMessage(chat_id, message_id, '❌ خطا. لطفاً دوباره شروع کنید.', [[{ text: '🏠', callback_data: 'menu:home' }]]); return; }
  await setSession(chat_id, user.id, 'bulk', { ...s!.context, agent_user_id });

  const keyboard: InlineKeyboard = [
    [{ text: '۱۰', callback_data: 'bulk:run:10' }, { text: '۲۰', callback_data: 'bulk:run:20' }, { text: '۵۰', callback_data: 'bulk:run:50' }],
    [{ text: '۱۰۰', callback_data: 'bulk:run:100' }, { text: 'همه', callback_data: 'bulk:run:all' }],
    [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
  ];
  await editMessage(chat_id, message_id, '🎯 <b>تخصیص دسته‌جمعی</b>\n\nگام ۳: چند لید تخصیص داده شود؟', keyboard);
}

async function bulkRun(chat_id: number, message_id: number, user: BotUser, countStr: string) {
  const s = await getSession(chat_id);
  const course_id = s?.context?.course_id;
  const agent_user_id = s?.context?.agent_user_id;
  if (!course_id || !agent_user_id) {
    await editMessage(chat_id, message_id, '❌ خطا در دریافت پارامترها.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  await editMessage(chat_id, message_id, '⏳ در حال تخصیص...', []);

  const { data: enrs } = await supabase.from('enrollments').select('id')
    .eq('course_id', course_id).in('payment_status', ['success', 'completed']).limit(2000);
  const allIds = (enrs ?? []).map(e => e.id);
  const { data: assigned } = await supabase.from('lead_assignments').select('enrollment_id').in('enrollment_id', allIds);
  const assignedSet = new Set((assigned ?? []).map(a => a.enrollment_id));
  let pool = allIds.filter(id => !assignedSet.has(id));
  if (countStr !== 'all') pool = pool.slice(0, parseInt(countStr));

  let ok = 0, fail = 0;
  for (const eid of pool) {
    const { data, error } = await supabase.rpc('distribute_lead_to_agent', {
      p_enrollment_id: eid, p_agent_user_id: agent_user_id, p_assigned_by: user.id,
    });
    if (error || !data) fail++; else ok++;
  }

  await clearSession(chat_id);

  // Notify the agent once
  try {
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/telegram-notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
      body: JSON.stringify({ type: 'bulk_assigned', agent_user_id, count: ok }),
    });
  } catch (e) { console.error('notify failed:', e); }

  await sendMessage(chat_id,
    `✅ <b>تخصیص دسته‌جمعی انجام شد</b>\n\n✔️ موفق: <b>${ok}</b>\n❌ ناموفق: <b>${fail}</b>`,
    { keyboard: [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]] });
}

// ============ Admin: System management ============
async function adminMenu(chat_id: number, message_id: number) {
  const keyboard: InlineKeyboard = [
    [{ text: '📊 آمار سیستم', callback_data: 'admin:stats' }],
    [{ text: '👥 کاربران لینک‌شده', callback_data: 'admin:linked:0' }],
    [{ text: '🔗 لینک کاربر با شماره موبایل', callback_data: 'admin:link_phone' }],
    [{ text: '📢 ارسال پیام همگانی', callback_data: 'admin:broadcast' }],
    [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
  ];
  await editMessage(chat_id, message_id, '⚙️ <b>مدیریت سیستم</b>', keyboard);
}

async function adminStats(chat_id: number, message_id: number) {
  const [{ count: totalLeads }, { count: totalAgents }, { count: linked }, { count: pendingC }] = await Promise.all([
    supabase.from('enrollments').select('id', { count: 'exact', head: true }).in('payment_status', ['success', 'completed']),
    supabase.from('sales_agents').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('chat_users').select('id', { count: 'exact', head: true }).not(chatIdColumn(), 'is', null),
    supabase.from('consultation_bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);
  const text = [
    `📊 <b>آمار کلی سیستم</b>`,
    ``,
    `🎯 کل لیدهای موفق: <b>${totalLeads ?? 0}</b>`,
    `👥 کارشناسان فعال: <b>${totalAgents ?? 0}</b>`,
    `🤖 کاربران لینک‌شده ${channelLabel()}: <b>${linked ?? 0}</b>`,
    `📅 مشاوره‌های در انتظار: <b>${pendingC ?? 0}</b>`,
  ].join('\n');
  await editMessage(chat_id, message_id, text, [[{ text: '⬅️ بازگشت', callback_data: 'admin:menu' }]]);
}

async function adminListLinked(chat_id: number, message_id: number, page: number) {
  const { data, count } = await supabase.from('chat_users')
    .select(`id, name, phone, role, ${chatIdColumn()}`, { count: 'exact' })
    .not(chatIdColumn(), 'is', null).order(linkedAtColumn(), { ascending: false })
    .range(page * 10, page * 10 + 9);
  const lines = [`👥 <b>کاربران لینک‌شده</b> — ${count ?? 0} کاربر`, ``];
  (data ?? []).forEach(u => {
    lines.push(`• ${escapeHtml(u.name)} — ${escapeHtml(u.role ?? '-')} — <code>${(u as any)[chatIdColumn()]}</code>`);
  });
  const keyboard: InlineKeyboard = [];
  const nav: any[] = [];
  if (page > 0) nav.push({ text: '⬅️', callback_data: `admin:linked:${page - 1}` });
  if ((page + 1) * 10 < (count ?? 0)) nav.push({ text: '➡️', callback_data: `admin:linked:${page + 1}` });
  if (nav.length) keyboard.push(nav);
  keyboard.push([{ text: '⬅️ بازگشت', callback_data: 'admin:menu' }]);
  await editMessage(chat_id, message_id, lines.join('\n'), keyboard);
}

// ============ Reports ============
async function renderReports(chat_id: number, message_id: number | null, user: BotUser) {
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const iso = startOfDay.toISOString();

  let text: string;
  if (user.role === 'sales_agent') {
    const { data: sa } = await supabase.from('sales_agents').select('id').eq('user_id', user.id).maybeSingle();
    const { count: todayLeads } = await supabase.from('lead_assignments').select('id', { count: 'exact', head: true })
      .eq('sales_agent_id', sa?.id ?? 0).gte('assigned_at', iso);
    const { count: notesCount } = await supabase.from('crm_notes').select('id', { count: 'exact', head: true })
      .eq('created_by', String(user.id)).gte('created_at', iso);
    const { count: totalAssigned } = await supabase.from('lead_assignments').select('id', { count: 'exact', head: true })
      .eq('sales_agent_id', sa?.id ?? 0);
    text = [
      `📊 <b>عملکرد امروز شما</b>`, ``,
      `🎯 لیدهای جدید امروز: <b>${todayLeads ?? 0}</b>`,
      `📝 یادداشت‌های امروز: <b>${notesCount ?? 0}</b>`,
      `📋 کل لیدهای تخصیص یافته: <b>${totalAssigned ?? 0}</b>`,
    ].join('\n');
  } else {
    const { count: totalLeads } = await supabase.from('enrollments').select('id', { count: 'exact', head: true })
      .in('payment_status', ['success', 'completed']).gte('created_at', iso);
    const { count: totalAgents } = await supabase.from('sales_agents').select('id', { count: 'exact', head: true }).eq('is_active', true);
    const { count: pendingConsultations } = await supabase.from('consultation_bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending');
    const { count: assignedToday } = await supabase.from('lead_assignments').select('id', { count: 'exact', head: true }).gte('assigned_at', iso);
    text = [
      `📊 <b>گزارش کلی امروز</b>`, ``,
      `🎯 لیدهای جدید امروز: <b>${totalLeads ?? 0}</b>`,
      `🎯 تخصیص‌های امروز: <b>${assignedToday ?? 0}</b>`,
      `👥 کارشناسان فعال: <b>${totalAgents ?? 0}</b>`,
      `📅 مشاوره‌های در انتظار: <b>${pendingConsultations ?? 0}</b>`,
    ].join('\n');
  }

  const keyboard: InlineKeyboard = [];
  const canSales = ['admin', 'sales_manager', 'sales_agent'].includes(user.role ?? '');
  const canSupport = ['admin', 'sales_manager'].includes(user.role ?? '') || await userIsSupport(user.id);
  if (canSales) keyboard.push([{ text: '📝 ثبت گزارش فروش', callback_data: 'report:start:sales' }]);
  if (canSupport) keyboard.push([{ text: '📝 ثبت گزارش پشتیبانی', callback_data: 'report:start:support' }]);
  if (user.role === 'admin' || user.role === 'sales_manager') {
    keyboard.push([
      { text: '📈 خلاصه امروز', callback_data: 'report:sum:today' },
      { text: '📈 هفتگی', callback_data: 'report:sum:week' },
      { text: '📈 ماهانه', callback_data: 'report:sum:month' },
    ]);
  }
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  if (message_id) await editMessage(chat_id, message_id, text, keyboard);
  else await sendMessage(chat_id, text, { keyboard });
}

async function userIsSupport(user_id: number): Promise<boolean> {
  const { data } = await supabase
    .from('user_roles')
    .select('role_name')
    .eq('user_id', user_id)
    .eq('is_active', true);
  const names = (data ?? []).map((r: any) => r.role_name);
  return names.some((n: string) => ['support_agent', 'enrollment_admin', 'support_admin'].includes(n));
}

// ============ Daily Report flow ============
async function startReportFlow(chat_id: number, user: BotUser, role: ReportRole, message_id: number | null) {
  const fields = getReportFields(role);
  await setSession(chat_id, user.id, 'awaiting_report_field', {
    report_role: role,
    field_index: 0,
    values: {},
    notes: null,
  });
  const first = fields[0];
  const intro = [
    `📋 <b>ثبت گزارش روزانه — ${role === 'sales' ? 'فروش' : 'پشتیبانی'}</b>`,
    `در هر مرحله فقط یک عدد ارسال کنید. /cancel برای انصراف.`,
    '',
    `مرحله ۱ از ${fields.length + 1}`,
    `${first.emoji} <b>${first.label}</b>`,
    `عدد را ارسال کنید:`,
  ].join('\n');
  const kbd: InlineKeyboard = [[{ text: '❌ انصراف', callback_data: 'menu:reports' }]];
  if (message_id) await editMessage(chat_id, message_id, intro, kbd);
  else await sendMessage(chat_id, intro, { keyboard: kbd });
}

async function handleReportFieldInput(chat_id: number, user: BotUser, text: string, session: any) {
  const ctx = session.context ?? {};
  const role: ReportRole = ctx.report_role;
  const fields = getReportFields(role);
  const idx: number = ctx.field_index ?? 0;
  const values: Record<string, number> = { ...(ctx.values ?? {}) };

  // Notes step (last, after all fields)
  if (idx >= fields.length) {
    const notes = text.trim().toLowerCase() === '/skip' || text.trim() === '-' ? null : text.trim();
    await finalizeReport(chat_id, user, role, values, notes);
    return;
  }

  const trimmed = text.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const num = parseInt(trimmed, 10);
  if (!Number.isFinite(num) || num < 0) {
    await sendMessage(chat_id, '⚠️ لطفاً یک عدد صحیح غیرمنفی ارسال کنید.');
    return;
  }
  values[fields[idx].key] = num;
  const nextIdx = idx + 1;
  await setSession(chat_id, user.id, 'awaiting_report_field', {
    ...ctx, field_index: nextIdx, values,
  });

  if (nextIdx < fields.length) {
    const f = fields[nextIdx];
    await sendMessage(chat_id, [
      `✅ ثبت شد.`,
      '',
      `مرحله ${nextIdx + 1} از ${fields.length + 1}`,
      `${f.emoji} <b>${f.label}</b>`,
      `عدد را ارسال کنید:`,
    ].join('\n'));
  } else {
    await sendMessage(chat_id, [
      `مرحله آخر — 📝 <b>یادداشت (اختیاری)</b>`,
      `توضیحی برای امروز بنویسید یا برای رد شدن /skip ارسال کنید.`,
    ].join('\n'));
  }
}

async function finalizeReport(
  chat_id: number,
  user: BotUser,
  role: ReportRole,
  values: Record<string, number>,
  notes: string | null,
) {
  await clearSession(chat_id);
  await sendMessage(chat_id, '⏳ در حال ثبت گزارش و تحلیل AI...');
  try {
    await saveDailyReport(user.id, role, values, notes);
    const history = await fetchPreviousReports(user.id, role, 7);
    const previous = history.filter((h) => h.report_date !== new Date().toISOString().split('T')[0]);
    const analysis = await generateUserAnalysis(user.name, role, values, notes, previous);
    const card = renderReportCardHtml(user.name, role, values, notes);
    const userText = `✅ <b>گزارش با موفقیت ثبت شد.</b>\n\n${card}\n\n🤖 <b>تحلیل AI:</b>\n${escapeHtml(analysis)}`;
    await sendMessage(chat_id, userText, {
      keyboard: [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]],
    });

    // Forward to admins
    const adminIds = await getAdminChatIds();
    const adminText = `📥 <b>گزارش جدید دریافت شد</b>\n\n${card}\n\n🤖 ${escapeHtml(analysis)}`;
    for (const aid of adminIds) {
      if (aid === chat_id) continue;
      await sendMessage(aid, adminText).catch(() => {});
    }
  } catch (e: any) {
    console.error('finalizeReport error', e);
    await sendMessage(chat_id, `❌ خطا در ثبت گزارش: ${escapeHtml(String(e?.message ?? e))}`, {
      keyboard: [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]],
    });
  }
}

async function renderAdminSummary(chat_id: number, message_id: number, period: 'today' | 'week' | 'month') {
  await editMessage(chat_id, message_id, '⏳ در حال تحلیل خلاصه...', [[{ text: '🏠', callback_data: 'menu:home' }]]);
  const { text } = await generateAdminPeriodSummary(period);
  await editMessage(chat_id, message_id, text, [
    [{ text: '📊 گزارش‌ها', callback_data: 'menu:reports' }, { text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
  ]);
}

// ============ Student / Login flow ============
const ACADEMY_BASE = 'https://academy.rafiei.co';
const ACADEMY_HOSTS = new Set(['academy.rafiei.co', 'www.academy.rafiei.co']);

/**
 * Wrap a URL in an SSO redirect so the user lands auto-logged-in.
 * - If the URL points to the academy site (or is a relative path), generate
 *   an sso_tokens row for `userEmail` and return `/sso-access?token=...&redirect=...`.
 * - Otherwise (t.me links, other domains) return the URL as-is.
 * Falls back to the original URL on any error / missing email.
 */
async function wrapWithSso(
  url: string,
  userEmail: string | null,
  opts?: { courseSlug?: string | null; enrollmentId?: string | null }
): Promise<string> {
  if (!url) return url;
  if (!userEmail) return url;
  try {
    let path: string;
    if (url.startsWith('/')) {
      path = url;
    } else {
      const u = new URL(url);
      if (!ACADEMY_HOSTS.has(u.hostname)) return url;
      // Already an SSO url — leave alone
      if (u.pathname === '/sso-access') return url;
      path = `${u.pathname}${u.search}${u.hash}`;
    }
    const token = `sso_${crypto.randomUUID().replace(/-/g, '')}_${Date.now()}`;
    const { error } = await supabase.from('sso_tokens').insert({
      token,
      user_email: userEmail,
      type: 'academy',
      course_slug: opts?.courseSlug ?? 'general',
      enrollment_id: opts?.enrollmentId ?? null,
      multi_use: true,
      expires_at: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
    });
    if (error) {
      console.warn('wrapWithSso insert failed', error);
      return url;
    }
    return `${ACADEMY_BASE}/sso-access?token=${token}&redirect=${encodeURIComponent(path)}`;
  } catch (e) {
    console.warn('wrapWithSso failed for url', url, e);
    return url;
  }
}

/**
 * Build a one-click webinar auto-login link for a telegram user.
 * Creates a `webinar_login_tokens` row so the site can log the user into the
 * webinar (and register them as a participant) without asking name/phone.
 */
async function buildWebinarLoginUrl(
  w: any,
  targetChat: number | null,
  targetUser: { name?: string | null; phone?: string | null } | null,
): Promise<string | null> {
  try {
    const phone = (targetUser?.phone || '').trim();
    if (!w?.slug || !phone) return null;
    const token = `wl_${crypto.randomUUID().replace(/-/g, '')}`;
    const { error } = await supabase.from('webinar_login_tokens').insert({
      token,
      webinar_id: w.id,
      phone,
      display_name: targetUser?.name || null,
      telegram_chat_id: targetChat ?? null,
      channel: currentChannel(),
    });
    if (error) {
      console.warn('webinar login token insert failed', error);
      return null;
    }
    return `${ACADEMY_BASE}/webinar/${w.slug}/live?wl=${token}`;
  } catch (e) {
    console.warn('buildWebinarLoginUrl failed', e);
    return null;
  }
}



function normalizePhoneIR(input: string): { local: string; formatted: string } | null {
  // local: 9XXXXXXXXX (no leading 0)  formatted: +989XXXXXXXXX
  const digits = input.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('98')) local = local.slice(2);
  if (local.startsWith('0')) local = local.slice(1);
  if (!/^9\d{9}$/.test(local)) return null;
  return { local, formatted: `+98${local}` };
}

async function findChatUserByPhone(local: string) {
  const variants = [local, `0${local}`, `+98${local}`, `98${local}`];
  const { data } = await supabase.from('chat_users')
    .select('id, name, phone, email, role, is_messenger_admin')
    .in('phone', variants).limit(1);
  return data?.[0] ?? null;
}

async function startLogin(chat_id: number, message_id?: number) {
  const existing = await getSession(chat_id);
  await setSession(chat_id, null, 'awaiting_phone', existing?.context ?? {});
  const txt = [
    `🔐 <b>ورود به حساب</b>`, ``,
    `برای ورود سریع، دکمه <b>📱 ارسال شماره من</b> را بزنید تا با همان شماره تلگرام وارد شوید.`,
    `یا شماره موبایل خود را دستی ارسال کنید (مثال: <code>09120000000</code>)`, ``,
    `/cancel برای انصراف`,
  ].join('\n');
  const kbd: InlineKeyboard = [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]];
  if (message_id) await editMessage(chat_id, message_id, txt, kbd);
  else await sendMessage(chat_id, txt, { keyboard: kbd });
  // Follow-up message with a reply keyboard offering the request_contact button.
  await sendMessage(chat_id, '👇 برای ورود سریع، دکمه زیر را بزنید:', {
    replyKeyboard: [[{ text: '📱 ارسال شماره من', request_contact: true }]],
    one_time_keyboard: true,
  });
}

async function handleContactLogin(chat_id: number, phoneRaw: string) {
  const norm = normalizePhoneIR(phoneRaw);
  if (!norm) {
    await sendMessage(chat_id, '❌ شماره ارسال‌شده معتبر نیست. لطفاً به‌صورت دستی ارسال کنید یا از سایت ثبت‌نام کنید.', { keyboard: BACK_HOME_KBD, removeKeyboard: false });
    return;
  }
  const existing = await findChatUserByPhone(norm.local);
  if (existing) {
    // Auto-login: link telegram_chat_id to this account
    await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
    const { error } = await supabase.from('chat_users')
      .update(chatIdPatch(chat_id))
      .eq('id', existing.id);
    if (error) {
      await sendMessage(chat_id, `❌ خطا در ورود: ${escapeHtml(error.message)}`, { removeKeyboard: true });
      return;
    }
    const prior = await getSession(chat_id);
    const pending_enroll = prior?.context?.pending_enroll as string | undefined;
    await clearSession(chat_id);
    await sendMessage(chat_id, '✅ شماره شما تایید شد. در حال ورود...', { removeKeyboard: true });
    const user = await resolveUser(chat_id);
    if (user) {
      await sendMessage(chat_id, `✅ <b>ورود موفق!</b>\n\n${await renderWelcome(chat_id, user)}`, { keyboard: await buildStartKeyboard(user) });
      if (pending_enroll) await tryLinkEnrollment(chat_id, pending_enroll, user);
    }
    return;
  }
  // Not registered — instruct signup on website
  await sendMessage(chat_id,
    [
      '👤 حسابی با این شماره در آکادمی پیدا نشد.',
      '',
      `شماره تلگرام شما: <code>${escapeHtml(norm.formatted)}</code>`,
      '',
      'برای ساخت حساب، لطفاً از طریق سایت ثبت‌نام کنید و سپس دوباره وارد ربات شوید:',
      'https://academy.rafiei.co/auth',
    ].join('\n'),
    { removeKeyboard: true, keyboard: [[{ text: '🌐 ثبت‌نام در سایت', url: 'https://academy.rafiei.co/auth' }, { text: '🏠 منوی اصلی', callback_data: 'menu:home' }]] });
}


const BACK_HOME_KBD: InlineKeyboard = [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]];

async function handlePhoneInput(chat_id: number, text: string) {
  const norm = normalizePhoneIR(text);
  if (!norm) {
    await sendMessage(chat_id, '❌ شماره معتبر نیست. لطفاً به فرمت <code>09120000000</code> ارسال کنید.', { keyboard: BACK_HOME_KBD });
    return;
  }
  const user = await findChatUserByPhone(norm.local);
  // Send OTP regardless (signup or login)
  try {
    const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
      body: JSON.stringify({ phone: norm.local, countryCode: '+98' }),
    });
    const json = await res.json();
    if (!res.ok) {
      await sendMessage(chat_id, `❌ ارسال کد ناموفق: ${escapeHtml(json?.error ?? 'خطا')}`, { keyboard: BACK_HOME_KBD });
      return;
    }
  } catch (e: any) {
    await sendMessage(chat_id, `❌ خطا در ارسال پیامک: ${escapeHtml(e?.message)}`, { keyboard: BACK_HOME_KBD });
    return;
  }

  const prior = await getSession(chat_id);
  const pending_enroll = prior?.context?.pending_enroll;
  if (user) {
    await setSession(chat_id, user.id, 'awaiting_otp', { phone_local: norm.local, phone_formatted: norm.formatted, chat_user_id: user.id, pending_enroll });
    await sendMessage(chat_id, `📨 کد ۴ رقمی برای <b>${escapeHtml(user.name)}</b> ارسال شد.\n\nلطفاً کد را ارسال کنید:`, { keyboard: BACK_HOME_KBD });
  } else {
    // New user — signup flow
    await setSession(chat_id, null, 'awaiting_signup_otp', { phone_local: norm.local, phone_formatted: norm.formatted, pending_enroll });
    await sendMessage(chat_id,
      `👤 <b>کاربری با این شماره یافت نشد — ساخت حساب جدید</b>\n\n📨 کد ۴ رقمی برای <code>${escapeHtml(norm.formatted)}</code> ارسال شد. لطفاً کد را ارسال کنید:`,
      { keyboard: BACK_HOME_KBD });
  }
}

async function handleOtpInput(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  if (!session?.context?.phone_local) { await sendMessage(chat_id, '❌ جلسه منقضی شده. /start را بزنید.', { keyboard: BACK_HOME_KBD }); return; }
  const code = text.trim().replace(/\D/g, '');
  if (!/^\d{4}$/.test(code)) { await sendMessage(chat_id, '❌ کد باید ۴ رقم باشد.', { keyboard: BACK_HOME_KBD }); return; }

  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
    body: JSON.stringify({ phone: session.context.phone_local, otpCode: code }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    await sendMessage(chat_id, `❌ کد نامعتبر یا منقضی. دوباره تلاش کنید یا /cancel.`, { keyboard: BACK_HOME_KBD });
    return;
  }

  // Unlink any other account holding this chat_id, then link this user
  await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
  const { error } = await supabase.from('chat_users')
    .update(chatIdPatch(chat_id))
    .eq('id', session.context.chat_user_id);
  if (error) { await sendMessage(chat_id, `❌ خطا در لینک حساب: ${error.message}`, { keyboard: BACK_HOME_KBD }); return; }

  const pending_enroll = session.context?.pending_enroll as string | undefined;
  await clearSession(chat_id);
  const user = await resolveUser(chat_id);
  if (user) {
    await sendMessage(chat_id, `✅ <b>ورود موفق!</b>\n\n${await renderWelcome(chat_id, user)}`, { keyboard: await buildStartKeyboard(user) });
    if (pending_enroll) await tryLinkEnrollment(chat_id, pending_enroll, user);
  }
}

// ============ Signup flow (new user) ============
async function handleSignupOtpInput(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  if (!session?.context?.phone_local) { await sendMessage(chat_id, '❌ جلسه منقضی شده. /start را بزنید.', { keyboard: BACK_HOME_KBD }); return; }
  const code = text.trim().replace(/\D/g, '');
  if (!/^\d{4}$/.test(code)) { await sendMessage(chat_id, '❌ کد باید ۴ رقم باشد.', { keyboard: BACK_HOME_KBD }); return; }
  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
    body: JSON.stringify({ phone: session.context.phone_local, otpCode: code }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    await sendMessage(chat_id, `❌ کد نامعتبر یا منقضی. دوباره تلاش کنید یا /cancel.`, { keyboard: BACK_HOME_KBD });
    return;
  }
  await setSession(chat_id, null, 'awaiting_signup_first_name', { ...session.context });
  await sendMessage(chat_id, `✅ کد تایید شد.\n\n👤 لطفاً <b>نام</b> خود را ارسال کنید:`, { keyboard: BACK_HOME_KBD });
}

async function handleSignupFirstName(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  const name = (text ?? '').trim();
  if (!name || name.length < 2 || name.length > 50) {
    await sendMessage(chat_id, '❌ نام باید بین ۲ تا ۵۰ کاراکتر باشد.', { keyboard: BACK_HOME_KBD });
    return;
  }
  await setSession(chat_id, null, 'awaiting_signup_last_name', { ...session?.context, first_name: name });
  await sendMessage(chat_id, `👤 لطفاً <b>نام خانوادگی</b> خود را ارسال کنید:`, { keyboard: BACK_HOME_KBD });
}

async function handleSignupLastName(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  const name = (text ?? '').trim();
  if (!name || name.length < 2 || name.length > 50) {
    await sendMessage(chat_id, '❌ نام خانوادگی باید بین ۲ تا ۵۰ کاراکتر باشد.', { keyboard: BACK_HOME_KBD });
    return;
  }
  await setSession(chat_id, null, 'awaiting_signup_email', { ...session?.context, last_name: name });
  await sendMessage(chat_id, `📧 لطفاً <b>ایمیل</b> خود را ارسال کنید:\n\n(برای رد کردن /skip ارسال کنید)`, { keyboard: BACK_HOME_KBD });
}

async function handleSignupEmail(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  if (!session?.context?.phone_local) { await sendMessage(chat_id, '❌ جلسه منقضی شده.', { keyboard: BACK_HOME_KBD }); return; }
  const raw = (text ?? '').trim();
  let email: string | null = null;
  if (raw !== '/skip') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) || raw.length > 255) {
      await sendMessage(chat_id, '❌ ایمیل معتبر نیست. دوباره ارسال کنید یا /skip بزنید.', { keyboard: BACK_HOME_KBD });
      return;
    }
    email = raw.toLowerCase();
  }

  const ctx = session.context;
  const firstName = String(ctx.first_name ?? '').trim();
  const lastName = String(ctx.last_name ?? '').trim();
  const fullName = `${firstName} ${lastName}`.trim();
  const phoneLocal = String(ctx.phone_local);

  // Generate unique user_id
  const { data: uidData, error: uidErr } = await supabase.rpc('generate_unique_user_id');
  if (uidErr) { await sendMessage(chat_id, `❌ خطا: ${escapeHtml(uidErr.message)}`, { keyboard: BACK_HOME_KBD }); return; }

  // Double-check no race
  const existing = await findChatUserByPhone(phoneLocal);
  let newUserId: number | null = existing?.id ?? null;

  if (!existing) {
    const { data: ins, error: insErr } = await supabase.from('chat_users').insert({
      name: fullName || firstName,
      phone: phoneLocal,
      email,
      first_name: firstName,
      last_name: lastName,
      full_name: fullName,
      user_id: uidData,
      country_code: '+98',
      signup_source: 'telegram_bot',
      is_approved: true,
      role: 'user',
      ...chatIdPatch(chat_id),
    }).select('id').single();
    if (insErr) { await sendMessage(chat_id, `❌ خطا در ساخت حساب: ${escapeHtml(insErr.message)}`, { keyboard: BACK_HOME_KBD }); return; }
    newUserId = ins.id;
  } else {
    // Existing — just link telegram
    await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
    await supabase.from('chat_users')
      .update(chatIdPatch(chat_id))
      .eq('id', existing.id);
  }

  const pending_enroll = session.context?.pending_enroll as string | undefined;
  await clearSession(chat_id);
  const user = await resolveUser(chat_id);
  if (user) {
    await sendMessage(chat_id, `🎉 <b>حساب شما با موفقیت ساخته شد!</b>\n\n${await renderWelcome(chat_id, user)}`, { keyboard: await buildStartKeyboard(user) });
    if (pending_enroll) await tryLinkEnrollment(chat_id, pending_enroll, user);
  }
}

// ============ Enrollment follow-up linking ============

async function getFollowupSettings() {
  const { data } = await supabase.from('admin_settings')
    .select('telegram_bot_username, telegram_miniapp_base_url, telegram_followup_ai_prompt')
    .eq('id', 1).maybeSingle();
  return {
    botUsername: ((data as any)?.telegram_bot_username ?? 'rafiei_bot').replace(/^@/, ''),
    miniappBase: ((data as any)?.telegram_miniapp_base_url ?? 'https://academy.rafiei.co').replace(/\/+$/, ''),
    aiPrompt: (data as any)?.telegram_followup_ai_prompt ?? '',
  };
}

async function generateEnrollmentSsoUrl(enrollmentId: string, email: string | null, redirect: string): Promise<string> {
  if (!email) return redirect;
  try {
    const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/generate-sso-tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
      body: JSON.stringify({ enrollmentId, userEmail: email, multiUse: true }),
    });
    const j = await r.json();
    const academy = j?.tokens?.find?.((t: any) => t.type === 'academy');
    if (academy?.url) return `${academy.url}&redirect=${encodeURIComponent(redirect)}`;
  } catch (e) { console.error('sso gen failed', e); }
  return redirect;
}

function normPhone(p: string | null | undefined): string {
  return (p ?? '').replace(/\D/g, '').replace(/^98/, '').replace(/^0/, '');
}

async function tryLinkEnrollment(chat_id: number, enrollment_id: string, user: BotUser): Promise<void> {
  const { data: enr } = await supabase.from('enrollments')
    .select(`id, phone, course_id, payment_status, ${chatIdColumn()}`)
    .eq('id', enrollment_id).maybeSingle();
  if (!enr) { await sendMessage(chat_id, '❌ ثبت‌نام پیدا نشد.', { keyboard: await buildStartKeyboard(user) }); return; }
  const { data: course } = await supabase.from('courses')
    .select('id, title, slug, rafiei_bot_followup_enabled, support_link, telegram_channel_link')
    .eq('id', enr.course_id).maybeSingle();
  if (!(course as any)?.rafiei_bot_followup_enabled) {
    await sendMessage(chat_id, '⚠️ پیگیری ربات برای این دوره فعال نیست.', { keyboard: await buildStartKeyboard(user) });
    return;
  }
  if (normPhone(user.phone) && normPhone(enr.phone) && normPhone(user.phone) !== normPhone(enr.phone)) {
    await sendMessage(chat_id, '🚫 این ثبت‌نام مربوط به شماره دیگری است. لطفاً با همان حساب وارد شوید.',
      { keyboard: await buildStartKeyboard(user) });
    return;
  }

  await supabase.from('enrollments').update({
    ...chatIdPatch(chat_id),
    followup_state: 'linked',
  }).eq('id', enrollment_id);

  const { data: cu } = await supabase.from('chat_users').select('email').eq('id', user.id).maybeSingle();
  const settings = await getFollowupSettings();
  const slugOrId = (course as any).slug ?? (course as any).id;
  const redirect = `${settings.miniappBase}/app/course/${slugOrId}`;
  const ssoUrl = await generateEnrollmentSsoUrl(enrollment_id, cu?.email ?? null, redirect);

  const kbd: InlineKeyboard = [
    [{ text: '📚 شروع دوره (Mini App)', web_app: { url: ssoUrl } }],
    [{ text: '🌐 باز کردن در مرورگر', url: ssoUrl }],
  ];
  kbd.push([{ text: '⏰ تنظیم زمان یادآوری روزانه', callback_data: `enroll:settime:${enrollment_id}` }]);
  kbd.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);

  await sendMessage(chat_id, [
    `🎉 <b>به دوره «${escapeHtml((course as any).title)}» خوش آمدید!</b>`,
    ``,
    `از این پس کوچ شخصی شما در همین ربات کنار شماست تا قدم‌به‌قدم دوره را با شما کامل کند. ✨`,
    ``,
    `👇 برای شروع، یک گزینه را انتخاب کنید:`,
  ].join('\n'), { keyboard: kbd });

  // If the course has telegram support / channel links, prompt the user to join
  // them right here in Telegram so they don't have to return to the academy.
  const supportUrl = (course as any).support_link as string | null;
  const channelUrl = (course as any).telegram_channel_link as string | null;
  if (supportUrl || channelUrl) {
    const joinKbd: InlineKeyboard = [];
    if (supportUrl) joinKbd.push([{ text: '🎧 ورود به پشتیبانی تلگرام', url: supportUrl }]);
    if (channelUrl) joinKbd.push([{ text: '📢 عضویت در کانال دوره', url: channelUrl }]);
    joinKbd.push([{ text: '🎓 بازگشت به آکادمی', web_app: { url: ssoUrl } }]);
    joinKbd.push([{ text: '🌐 بازگشت در مرورگر', url: ssoUrl }]);
    await sendMessage(chat_id, [
      `📌 <b>تکمیل دسترسی به دوره</b>`,
      ``,
      `برای استفاده‌ی کامل از دوره، لطفاً ${supportUrl ? 'به <b>پشتیبانی تلگرام</b>' : ''}${supportUrl && channelUrl ? ' و ' : ''}${channelUrl ? '<b>کانال دوره</b>' : ''} بپیوندید.`,
      ``,
      `✅ پس از عضویت، با همین دکمه‌ی پایین می‌توانید مستقیم به آکادمی برگردید — نیازی به خروج از تلگرام نیست.`,
    ].join('\n'), { keyboard: joinKbd });
  }

  await sendMessage(chat_id,
    [
      `⏰ <b>چه ساعتی از روز برای یادآوری مناسب است؟</b>`,
      `یک عدد بین ۰ تا ۲۳ ارسال کنید (ساعت تهران).`,
      `مثال: <code>21</code> یعنی هر روز ساعت ۹ شب.`,
      ``,
      `برای رد کردن: /skip`,
    ].join('\n'));
  await setSession(chat_id, user.id, 'awaiting_followup_time', { enrollment_id });
}


async function handleFollowupTimeInput(chat_id: number, text: string, user: BotUser) {
  const session = await getSession(chat_id);
  const enrollment_id = session?.context?.enrollment_id;
  if (!enrollment_id) { await clearSession(chat_id); return; }
  if (text.trim() === '/skip') {
    await clearSession(chat_id);
    await sendMessage(chat_id, '✅ بعداً می‌توانید زمان یادآوری را تنظیم کنید.',
      { keyboard: await buildStartKeyboard(user) });
    return;
  }
  const m = text.trim().replace(/\D/g, '');
  const hour = parseInt(m, 10);
  if (isNaN(hour) || hour < 0 || hour > 23) {
    await sendMessage(chat_id, '❌ لطفاً عددی بین ۰ تا ۲۳ ارسال کنید.');
    return;
  }
  await supabase.from('enrollments').update({ followup_hour_tehran: hour }).eq('id', enrollment_id);
  await clearSession(chat_id);
  await sendMessage(chat_id,
    `✅ <b>عالی!</b> هر روز حدود ساعت ${hour}:00 تهران یک پیام شخصی از طرف کوچ شخصی شما دریافت می‌کنید. 🎯`,
    { keyboard: await buildStartKeyboard(user) });
}

// ----- Student menu actions -----
async function studentProfile(chat_id: number, message_id: number, user: BotUser) {
  const { data: u } = await supabase.from('chat_users')
    .select('name, phone, email, country_code, created_at, telegram_username, role, user_id')
    .eq('id', user.id).maybeSingle();
  if (!u) {
    await editMessage(chat_id, message_id, '❌ اطلاعات کاربری یافت نشد.', [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]]);
    return;
  }

  const variants = u.phone ? [u.phone, `0${u.phone}`, u.phone.replace(/^0/, '')] : [];
  let courseCount = 0, testCount = 0;
  if (variants.length) {
    const [{ count: cc }, { count: tc }] = await Promise.all([
      supabase.from('enrollments').select('id', { count: 'exact', head: true })
        .in('phone', variants).in('payment_status', ['success', 'completed']),
      supabase.from('test_enrollments').select('id', { count: 'exact', head: true }).in('phone', variants),
    ]);
    courseCount = cc ?? 0;
    testCount = tc ?? 0;
  }

  const roleNames: Record<string, string> = {
    admin: 'مدیر کل',
    sales_manager: 'مدیر فروش',
    sales_agent: 'کارشناس فروش',
    social_admin: 'مدیر شبکه‌های اجتماعی',
    support: 'پشتیبان',
  };
  const roleLabel = roleNames[user.role ?? ''] ?? 'دانشجو';

  const text = [
    `👤 <b>پروفایل من</b>`, ``,
    `نام: <b>${escapeHtml(u.name)}</b>`,
    `نقش: ${escapeHtml(roleLabel)}`,
    `موبایل: <code>${escapeHtml((u.country_code ? `${u.country_code} ` : '') + (u.phone ?? '-'))}</code>`,
    `ایمیل: <code>${escapeHtml(u.email ?? '-')}</code>`,
    u.telegram_username ? `تلگرام: @${escapeHtml(u.telegram_username)}` : `تلگرام: متصل ✅`,
    `شناسه کاربری: <code>${escapeHtml(String(u.user_id ?? user.id))}</code>`,
    `عضو از: ${formatTehran(u.created_at)}`, ``,
    `🎓 دوره‌ها: <b>${courseCount}</b>`,
    `🧪 آزمون‌ها: <b>${testCount}</b>`,
  ].join('\n');

  const keyboard: InlineKeyboard = [];
  if (courseCount > 0) keyboard.push([{ text: '🎓 دوره‌های من', callback_data: 'student:my_courses' }]);
  if (testCount > 0) keyboard.push([{ text: '🧪 آزمون‌های من', callback_data: 'student:my_tests' }]);
  keyboard.push([{ text: '🚪 خروج از حساب', callback_data: 'student:logout_confirm' }]);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  await editMessage(chat_id, message_id, text, keyboard);
}

async function studentLogoutConfirm(chat_id: number, message_id: number) {
  await editMessage(chat_id, message_id, [
    `🚪 <b>خروج از حساب</b>`, ``,
    `با خروج، اتصال حساب شما از این ربات قطع می‌شود و دیگر پیام‌ها و دسترسی‌های شخصی دریافت نمی‌کنید.`,
    `هر زمان بخواهید می‌توانید دوباره با /start وارد شوید.`,
  ].join('\n'), [
    [{ text: '✅ بله، خارج شو', callback_data: 'student:logout' }],
    [{ text: '↩️ انصراف', callback_data: 'student:profile' }],
  ]);
}

async function studentLogout(chat_id: number, message_id: number, user: BotUser) {
  await supabase.from('chat_users').update(chatIdPatch(null)).eq('id', user.id);
  await clearSession(chat_id);
  await editMessage(chat_id, message_id,
    '✅ با موفقیت خارج شدید. حساب شما از این ربات جدا شد.\nبرای ورود مجدد /start را بزنید.', []);
}

async function studentMyCourses(chat_id: number, message_id: number, user: BotUser) {
  const { data: u } = await supabase.from('chat_users').select('phone').eq('id', user.id).maybeSingle();
  if (!u) return;
  const variants = [u.phone, `0${u.phone}`, u.phone.replace(/^0/, '')];
  const { data: enrolls } = await supabase.from('enrollments')
    .select('id, course_id, payment_status, created_at, courses(id, slug, title, redirect_url)')
    .in('phone', variants).in('payment_status', ['success', 'completed'])
    .order('created_at', { ascending: false }).limit(50);

  if (!enrolls?.length) {
    await editMessage(chat_id, message_id, '📭 هنوز در دوره‌ای ثبت‌نام نکرده‌اید.', [
      [{ text: '🛒 مشاهده دوره‌ها', callback_data: 'student:browse:0' }],
      [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
    ]);
    return;
  }
  const keyboard: InlineKeyboard = enrolls.map((e: any) => [{
    text: `📚 ${e.courses?.title ?? '-'}`, callback_data: `student:course:${e.course_id.slice(0, 8)}`,
  }]);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  await editMessage(chat_id, message_id, `🎓 <b>دوره‌های من</b> (${enrolls.length})`, keyboard);
}

async function studentCourseDetail(chat_id: number, message_id: number, user: BotUser, coursePrefix: string) {
  const { data: courses } = await supabase.from('courses').select('id, slug, title, description, redirect_url').limit(500);
  const course = (courses ?? []).find((c: any) => c.id.startsWith(coursePrefix));
  if (!course) { await editMessage(chat_id, message_id, '❌ دوره یافت نشد.', [[{ text: '🏠', callback_data: 'menu:home' }]]); return; }

  // Verify user owns this course
  const { data: u } = await supabase.from('chat_users').select('phone, email').eq('id', user.id).maybeSingle();
  const variants = [u?.phone, `0${u?.phone}`].filter(Boolean) as string[];
  const { data: owns } = await supabase.from('enrollments').select('id, email')
    .in('phone', variants).eq('course_id', course.id).in('payment_status', ['success', 'completed']).limit(1);
  if (!owns?.length) { await editMessage(chat_id, message_id, '🚫 شما در این دوره ثبت‌نام نکرده‌اید.', [[{ text: '🏠', callback_data: 'menu:home' }]]); return; }

  const userEmail = u?.email || (owns[0] as any).email;
  const enrollmentId = owns[0].id;

  const { data: lessons } = await supabase.from('course_lessons')
    .select('id, title, lesson_number, order_index').eq('course_id', course.id)
    .order('order_index', { ascending: true }).limit(30);

  const text = [
    `📚 <b>${escapeHtml(course.title)}</b>`,
    course.description ? escapeHtml(String(course.description).slice(0, 200)) : '',
    ``,
    lessons?.length ? `<b>درس‌ها (${lessons.length}):</b>` : '📭 درسی ثبت نشده.',
  ].filter(Boolean).join('\n');

  // Generate one SSO token per link so the user lands directly logged in
  const buildSsoUrl = async (redirectPath: string): Promise<string> => {
    if (!userEmail) return `${ACADEMY_BASE}${redirectPath}`;
    const token = `sso_${crypto.randomUUID().replace(/-/g, '')}_${Date.now()}`;
    const { error } = await supabase.from('sso_tokens').insert({
      user_email: userEmail,
      course_slug: course.slug,
      token,
      type: 'academy',
      enrollment_id: enrollmentId,
      multi_use: true,
      expires_at: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
    });
    if (error) return `${ACADEMY_BASE}${redirectPath}`;
    return `${ACADEMY_BASE}/sso-access?token=${token}&redirect=${encodeURIComponent(redirectPath)}`;
  };

  const keyboard: InlineKeyboard = [];
  for (const l of (lessons ?? []) as any[]) {
    const lessonPath = `/app/course/${course.slug}/lesson/${l.lesson_number ?? l.order_index ?? 1}`;
    const url = await buildSsoUrl(lessonPath);
    keyboard.push([{ text: `▶️ ${l.lesson_number ? `${l.lesson_number}. ` : ''}${l.title}`, url }]);
  }
  // Always send the user to the in-app (/app) course page so the Mini App stays in the app UI
  const coursePageUrl = await buildSsoUrl(`/app/course/${course.slug}`);
  keyboard.push([{ text: '📱 صفحه دوره (Mini App)', url: coursePageUrl }]);
  keyboard.push([{ text: '⬅️ بازگشت', callback_data: 'student:my_courses' }, { text: '🏠', callback_data: 'menu:home' }]);
  await editMessage(chat_id, message_id, text, keyboard);
}

async function studentMyTests(chat_id: number, message_id: number, user: BotUser) {
  const { data: u } = await supabase.from('chat_users').select('phone').eq('id', user.id).maybeSingle();
  const variants = [u?.phone, `0${u?.phone}`].filter(Boolean) as string[];
  const { data: tests } = await supabase.from('test_enrollments')
    .select('id, payment_status, enrollment_status, created_at, tests(title, slug)')
    .in('phone', variants).order('created_at', { ascending: false }).limit(30);

  if (!tests?.length) {
    await editMessage(chat_id, message_id, '📭 هنوز در آزمونی ثبت‌نام نکرده‌اید.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  const lines = [`🧪 <b>آزمون‌های من</b>`, ``];
  tests.forEach((t: any, i) => {
    const status = t.enrollment_status || t.payment_status || '-';
    lines.push(`${i + 1}. <b>${escapeHtml(t.tests?.title ?? '-')}</b> — ${escapeHtml(status)}`);
  });
  await editMessage(chat_id, message_id, lines.join('\n'), [
    [{ text: '🌐 مرکز سنجش', url: `${ACADEMY_BASE}/assessment-center` }],
    [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
  ]);
}

async function studentBrowse(chat_id: number, message_id: number, page: number) {
  const { data: courses, count } = await supabase.from('courses')
    .select('id, slug, title, price, is_active', { count: 'exact' })
    .eq('is_active', true).order('created_at', { ascending: false })
    .range(page * 6, page * 6 + 5);

  if (!courses?.length) {
    await editMessage(chat_id, message_id, '📭 دوره‌ای موجود نیست.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  const lines = [`🛒 <b>دوره‌های موجود</b> — صفحه ${page + 1}`, ''];
  const keyboard: InlineKeyboard = [];
  courses.forEach((c: any) => {
    const price = c.price > 0 ? `${Number(c.price).toLocaleString('fa-IR')} تومان` : 'رایگان';
    lines.push(`• <b>${escapeHtml(c.title)}</b> — ${price}`);
    keyboard.push([{ text: `📖 ${c.title}`, callback_data: `student:enroll:${c.id.slice(0, 8)}` }]);
  });
  const nav: any[] = [];
  if (page > 0) nav.push({ text: '⬅️', callback_data: `student:browse:${page - 1}` });
  if ((page + 1) * 6 < (count ?? 0)) nav.push({ text: '➡️', callback_data: `student:browse:${page + 1}` });
  if (nav.length) keyboard.push(nav);
  keyboard.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  await editMessage(chat_id, message_id, lines.join('\n'), keyboard);
}

async function studentEnroll(chat_id: number, message_id: number, user: BotUser, coursePrefix: string) {
  await editMessage(chat_id, message_id, '⏳ در حال پردازش ثبت‌نام... لطفاً چند لحظه صبر کنید.', []);
  const { data: courses } = await supabase.from('courses').select('id, slug, title, price, redirect_url').eq('is_active', true).limit(500);
  const course = (courses ?? []).find((c: any) => c.id.startsWith(coursePrefix));
  if (!course) { await editMessage(chat_id, message_id, '❌ دوره یافت نشد.', [[{ text: '🏠', callback_data: 'menu:home' }]]); return; }

  const { data: u } = await supabase.from('chat_users').select('name, phone, email, country_code').eq('id', user.id).maybeSingle();
  if (!u) return;

  if (Number(course.price) > 0) {
    const url = course.redirect_url || `${ACADEMY_BASE}/course/${course.slug}`;
    await editMessage(chat_id, message_id,
      `💳 <b>${escapeHtml(course.title)}</b>\n\nقیمت: <b>${Number(course.price).toLocaleString('fa-IR')} تومان</b>\n\nبرای ثبت‌نام و پرداخت روی دکمه زیر بزنید:`,
      [
        [{ text: '🛒 ثبت‌نام و پرداخت', url }],
        [{ text: '⬅️ بازگشت', callback_data: 'student:browse:0' }],
      ]);
    return;
  }

  // Free course → enroll directly
  try {
    const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/create-enrollment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
      body: JSON.stringify({
        course_id: course.id,
        full_name: u.name,
        email: u.email || `${u.phone}@telegram.local`,
        phone: u.phone,
        country_code: u.country_code || '+98',
        payment_amount: 0,
        payment_method: 'free',
        payment_status: 'completed',
        chat_user_id: user.id,
        force_create: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      await editMessage(chat_id, message_id, `❌ خطا: ${escapeHtml(json?.error ?? 'ناموفق')}`,
        [[{ text: '⬅️ بازگشت', callback_data: 'student:browse:0' }]]);
      return;
    }
    await editMessage(chat_id, message_id,
      `✅ <b>ثبت‌نام موفق</b>\n\nشما در «${escapeHtml(course.title)}» ثبت‌نام شدید.`,
      [
        [{ text: '🎓 مشاهده دوره', callback_data: `student:course:${course.id.slice(0, 8)}` }],
        [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }],
      ]);
  } catch (e: any) {
    await editMessage(chat_id, message_id, `❌ خطا: ${escapeHtml(e?.message)}`,
      [[{ text: '🏠', callback_data: 'menu:home' }]]);
  }
}

// ============ Forms System ============
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY') ?? '';

async function getActiveForms() {
  const { data } = await supabase.from('telegram_forms')
    .select('id, title, description, require_login, is_active, show_in_bot')
    .eq('is_active', true).eq('show_in_bot', true).order('created_at', { ascending: false }).limit(20);
  return botVisibleForms(data ?? []);
}

async function formsKeyboardRows(): Promise<InlineKeyboard> {
  const forms = await getActiveForms();
  return forms.map((f: any) => [{ text: `📝 ${f.title}`, callback_data: `form:start:${f.id.slice(0, 8)}` }]);
}

// ============ AI Assistant ============
async function isAiAssistantEnabled(): Promise<boolean> {
  const { data } = await supabase
    .from('admin_settings')
    .select('telegram_ai_assistant_enabled')
    .eq('id', 1)
    .maybeSingle();
  return Boolean((data as any)?.telegram_ai_assistant_enabled);
}

async function aiKeyboardRows(authed: boolean): Promise<InlineKeyboard> {
  if (!authed) return [];
  if (!(await isAiAssistantEnabled())) return [];
  return [[{ text: '🤖 دستیار هوشمند', callback_data: 'ai:start' }]];
}

// Reply keyboard labels (persistent bottom buttons)
const KBD_END_CHAT = '⏹ پایان گفت‌وگو';
const KBD_HOME = '🏠 منوی اصلی';
const KBD_SALES_PAY = '💳 لینک پرداخت دوره';
const KBD_SALES_HUMAN = '📞 مشاور انسانی';

const AI_REPLY_KBD = [[KBD_END_CHAT], [KBD_HOME]];
const SALES_REPLY_KBD_BASE = [[KBD_SALES_HUMAN], [KBD_END_CHAT, KBD_HOME]];
const SALES_REPLY_KBD_WITH_PAY = [[KBD_SALES_PAY], [KBD_SALES_HUMAN], [KBD_END_CHAT, KBD_HOME]];

async function startAiChat(chat_id: number, _message_id: number | null, user: BotUser | null) {
  await setSession(chat_id, user?.id ?? null, 'ai_chat', { messages: [] });
  const txt = [
    `🤖 <b>دستیار هوشمند آکادمی رفیعی</b>`,
    ``,
    `هر سوالی دارید بپرسید — می‌توانید متن، عکس، فایل صوتی یا سند ارسال کنید.`,
    ``,
    `برای خروج از گفت‌وگو روی دکمه «${KBD_END_CHAT}» در پایین صفحه بزنید.`,
  ].join('\n');
  await sendMessage(chat_id, txt, { replyKeyboard: AI_REPLY_KBD });
}

async function endAiChat(chat_id: number, _message_id: number | null, user: BotUser | null) {
  await clearSession(chat_id);
  await sendMessage(chat_id, '✅ گفت‌وگو پایان یافت.', { removeKeyboard: true });
  const homeKbd = await buildStartKeyboard(user);
  await sendMessage(chat_id, await renderWelcome(chat_id, user), { keyboard: homeKbd });
}

const AI_SYSTEM_PROMPT = `شما دستیار هوشمند فارسی‌زبان آکادمی رفیعی هستید. به سوالات کاربران به صورت دقیق، دوستانه و کاربردی پاسخ دهید. اگر کاربر عکس، فایل صوتی یا سند ارسال کرد، محتوای آن را تحلیل و توضیح دهید. پاسخ‌ها را به فارسی، با لحن گرم و در صورت لزوم با استفاده از ایموجی و بولد (**متن مهم**) ارائه کنید. از فهرست‌بندی با خط تیره (-) برای موارد چندتایی استفاده کنید.`;

async function tgSendChatAction(chat_id: number, action: string) {
  try {
    const token = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
    await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id, action }),
    });
  } catch { /* ignore */ }
}

async function fileToDataUrl(file_id: string): Promise<{ dataUrl: string; mime: string } | null> {
  const f = await downloadFile(file_id);
  if (!f) return null;
  // base64 encode
  let bin = '';
  const bytes = f.bytes;
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const b64 = btoa(bin);
  return { dataUrl: `data:${f.mime};base64,${b64}`, mime: f.mime };
}

type AiMsg = { role: 'system' | 'user' | 'assistant'; content: any };

async function buildUserContentFromMessage(msg: any): Promise<any> {
  const parts: any[] = [];
  const text: string = msg.caption ?? msg.text ?? '';
  if (text) parts.push({ type: 'text', text });

  // Photo
  if (Array.isArray(msg.photo) && msg.photo.length) {
    const largest = msg.photo[msg.photo.length - 1];
    const f = await fileToDataUrl(largest.file_id);
    if (f) parts.push({ type: 'image_url', image_url: { url: f.dataUrl } });
  }
  // Voice / audio
  if (msg.voice?.file_id) {
    const f = await fileToDataUrl(msg.voice.file_id);
    if (f) {
      const format = f.mime.includes('ogg') ? 'ogg' : (f.mime.includes('mp3') ? 'mp3' : 'ogg');
      const b64 = f.dataUrl.split(',')[1];
      parts.push({ type: 'input_audio', input_audio: { data: b64, format } });
    }
  }
  if (msg.audio?.file_id) {
    const f = await fileToDataUrl(msg.audio.file_id);
    if (f) {
      const b64 = f.dataUrl.split(',')[1];
      const format = f.mime.includes('mp3') || f.mime.includes('mpeg') ? 'mp3' : 'ogg';
      parts.push({ type: 'input_audio', input_audio: { data: b64, format } });
    }
  }
  // Document — image, PDF, text, or note
  if (msg.document?.file_id) {
    const mime = msg.document.mime_type ?? '';
    const fname = msg.document.file_name ?? 'سند';
    if (mime.startsWith('image/')) {
      const f = await fileToDataUrl(msg.document.file_id);
      if (f) parts.push({ type: 'image_url', image_url: { url: f.dataUrl } });
    } else if (mime === 'application/pdf' || fname.toLowerCase().endsWith('.pdf')) {
      // Gemini accepts PDFs as inline data via image_url on the Lovable gateway
      const f = await fileToDataUrl(msg.document.file_id);
      if (f) {
        parts.push({ type: 'image_url', image_url: { url: f.dataUrl } });
        parts.push({ type: 'text', text: `\n\n[فایل PDF پیوست شده: ${fname}]` });
      }
    } else if (mime.startsWith('text/') || mime.includes('json') || mime.includes('csv') || mime.includes('xml') || mime.includes('markdown')) {
      const f = await downloadFile(msg.document.file_id);
      if (f && f.bytes.length < 200_000) {
        const txt = new TextDecoder().decode(f.bytes);
        parts.push({ type: 'text', text: `\n\n[محتوای فایل ${fname}]\n${txt}` });
      } else {
        parts.push({ type: 'text', text: `\n\n[فایل ${fname} (${mime}) خیلی بزرگ است.]` });
      }
    } else {
      parts.push({ type: 'text', text: `\n\n[کاربر فایلی به نام ${fname} با نوع ${mime} ارسال کرد. در حال حاضر این نوع فایل قابل پردازش نیست — لطفاً PDF، تصویر، صوت یا متن ارسال کنید.]` });
    }
  }
  // Video
  if (msg.video?.file_id) {
    parts.push({ type: 'text', text: `\n\n[کاربر ویدیویی ارسال کرد. در حال حاضر پردازش ویدیو ممکن نیست.]` });
  }

  if (!parts.length) parts.push({ type: 'text', text: '(پیام خالی)' });
  return parts;
}

async function streamAiToTelegram(chat_id: number, messages: AiMsg[]): Promise<string> {
  const apiKey = Deno.env.get('LOVABLE_API_KEY');
  if (!apiKey) {
    await sendMessage(chat_id, '❌ کلید LOVABLE_API_KEY تنظیم نشده است.');
    return '';
  }

  await tgSendChatAction(chat_id, 'typing');

  const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Lovable-API-Key': apiKey,
      'X-Lovable-AIG-SDK': 'vercel-ai-sdk',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-flash',
      stream: true,
      messages,
    }),
  });

  if (!res.ok || !res.body) {
    const errTxt = await res.text().catch(() => '');
    if (res.status === 429) { await sendMessage(chat_id, '⚠️ محدودیت تعداد درخواست. کمی بعد دوباره تلاش کنید.'); return ''; }
    if (res.status === 402) { await sendMessage(chat_id, '⚠️ اعتبار سرویس هوش مصنوعی تمام شده است. لطفاً به مدیر اطلاع دهید.'); return ''; }
    console.error('AI gateway error', res.status, errTxt);
    await sendMessage(chat_id, '❌ خطا در ارتباط با هوش مصنوعی.');
    return '';
  }

  // Send placeholder message we'll keep editing
  const placeholder = await sendMessage(chat_id, '⏳ ...');
  const messageId: number | null = (placeholder as any)?.result?.message_id ?? null;

  let full = '';
  let lastEditedText = '';
  let lastEditAt = 0;
  const decoder = new TextDecoder();
  const reader = res.body.getReader();
  let buf = '';

  const tryEdit = async (force = false) => {
    if (!messageId) return;
    const now = Date.now();
    if (!force && (now - lastEditAt < 600 || full === lastEditedText)) return;
    lastEditAt = now;
    lastEditedText = full;
    const display = (full || '⏳ ...').slice(0, 3900);
    try {
      await editMessage(chat_id, messageId, mdToTelegramHtml(display));
    } catch (e) { /* ignore edit errors (e.g. unchanged) */ }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') break;
        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta?.content;
          if (typeof delta === 'string') {
            full += delta;
            await tryEdit(false);
          }
        } catch { /* ignore parse */ }
      }
    }
  } catch (e) {
    console.error('stream read error', e);
  }
  await tryEdit(true);
  if (messageId && full) {
    try {
      await editMessage(chat_id, messageId, mdToTelegramHtml(full).slice(0, 4000));
    } catch { /* ignore */ }
  } else if (!full) {
    await sendMessage(chat_id, '❌ پاسخی دریافت نشد.');
  }
  return full;
}

async function handleAiChat(chat_id: number, user: BotUser | null, msg: any, session: any) {
  const userText: string = msg.caption ?? msg.text ?? '';
  // Reply keyboard button interception
  if (userText === KBD_END_CHAT || userText === KBD_HOME) {
    await endAiChat(chat_id, null, user);
    return;
  }
  // Build user content
  const userContent = await buildUserContentFromMessage(msg);

  // Conversation history
  const history: AiMsg[] = Array.isArray(session?.context?.messages) ? session.context.messages : [];
  const messages: AiMsg[] = [
    { role: 'system', content: AI_SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: userContent },
  ];

  const reply = await streamAiToTelegram(chat_id, messages);

  // Persist only text snippets in history (avoid huge base64 blobs)
  const userTextOnly = Array.isArray(userContent)
    ? userContent.filter((p: any) => p.type === 'text').map((p: any) => p.text).join(' ').slice(0, 2000) || '[رسانه]'
    : String(userContent);
  const newHistory = [...history, { role: 'user' as const, content: userTextOnly }];
  if (reply) newHistory.push({ role: 'assistant' as const, content: reply.slice(0, 2000) });
  // Keep last 12 turns
  const trimmed = newHistory.slice(-12);
  await setSession(chat_id, user?.id ?? null, 'ai_chat', { messages: trimmed });
}

// ============ 🛒 AI Sales Advisor ============
async function getSalesSettings() {
  const { data } = await supabase
    .from('admin_settings')
    .select('telegram_sales_ai_enabled, telegram_sales_ai_prompt, telegram_sales_ai_model, telegram_sales_default_course_id')
    .eq('id', 1).maybeSingle();
  return {
    enabled: Boolean((data as any)?.telegram_sales_ai_enabled),
    prompt: (data as any)?.telegram_sales_ai_prompt as string | null,
    model: (data as any)?.telegram_sales_ai_model || 'google/gemini-2.5-flash',
    defaultCourseId: (data as any)?.telegram_sales_default_course_id as string | null,
  };
}

async function getActiveSalesCoursesText(): Promise<string> {
  const { data } = await supabase
    .from('courses')
    .select('id, title, slug, price, description')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(30);
  if (!data?.length) return '(فهرست دوره موجود نیست)';
  return data.map((c: any) => {
    const price = c.price ? `${Number(c.price).toLocaleString('fa-IR')} تومان` : 'رایگان';
    return `• ${c.title} — ${price} — slug: ${c.slug}${c.description ? `\n  ${String(c.description).slice(0, 120)}` : ''}`;
  }).join('\n');
}

function extractPhoneFromText(t: string): string | null {
  const m = t.replace(/[٠-٩۰-۹]/g, (d) => String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(d) % 10))
    .match(/(?:\+?98|0)?9\d{9}/);
  return m ? m[0] : null;
}

async function getOrCreateSalesLead(chat_id: number, telegram_user: any): Promise<string | null> {
  // Look up existing lead_request keyed by telegram chat
  const tgKey = `telegram:${chat_id}`;
  const { data: existing } = await supabase
    .from('lead_requests')
    .select('id, answers')
    .eq('phone', tgKey)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing) return existing.id;

  const name = [telegram_user?.first_name, telegram_user?.last_name].filter(Boolean).join(' ').trim()
    || telegram_user?.username || `Telegram ${chat_id}`;
  const { data: created, error } = await supabase
    .from('lead_requests')
    .insert({
      phone: tgKey,
      name,
      status: 'new',
      answers: {
        source: 'telegram_sales_ai',
        telegram_chat_id: chat_id,
        telegram_username: telegram_user?.username ?? null,
        history: [],
      },
    })
    .select('id').maybeSingle();
  if (error) { console.error('sales lead create failed', error); return null; }
  return created?.id ?? null;
}

async function updateSalesLead(lead_id: string, patch: Record<string, any>, appendHistory?: { role: string; content: string }) {
  if (appendHistory) {
    const { data: cur } = await supabase.from('lead_requests').select('answers').eq('id', lead_id).maybeSingle();
    const answers = (cur?.answers ?? {}) as any;
    const history = Array.isArray(answers.history) ? answers.history : [];
    history.push({ ...appendHistory, at: new Date().toISOString() });
    patch.answers = { ...answers, ...(patch.answers ?? {}), history: history.slice(-40) };
  }
  await supabase.from('lead_requests').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', lead_id);
}

async function notifySalesTeamAboutLead(lead_id: string, summary: string) {
  const { data: lead } = await supabase.from('lead_requests')
    .select('id, name, phone, answers').eq('id', lead_id).maybeSingle();
  if (!lead) return;
  const { data: staff } = await supabase
    .from('chat_users')
    .select(`${chatIdColumn()}, name, role, is_messenger_admin`)
    .not(chatIdColumn(), 'is', null)
    .or('is_messenger_admin.eq.true,role.eq.admin,role.eq.sales_manager,role.eq.sales_agent')
    .limit(50);
  const tg = (lead.answers as any)?.telegram_chat_id;
  const username = (lead.answers as any)?.telegram_username;
  const text = [
    `🛒 <b>لید جدید از مشاور هوشمند تلگرام</b>`,
    ``,
    `👤 نام: ${escapeHtml(lead.name ?? '-')}`,
    username ? `🆔 @${escapeHtml(username)}` : '',
    tg ? `💬 Chat ID: <code>${tg}</code>` : '',
    ``,
    `<b>خلاصه گفت‌وگو:</b>`,
    escapeHtml(summary).slice(0, 1500),
  ].filter(Boolean).join('\n');
  const kbd: InlineKeyboard = tg ? [[{ text: '💬 شروع گفت‌وگو در تلگرام', url: `tg://user?id=${tg}` }]] : [];
  for (const s of (staff ?? [])) {
    try { await sendMessage((s as any)[chatIdColumn()] as number, text, { keyboard: kbd }); } catch { /* ignore */ }
  }
}

async function startSalesChat(chat_id: number, _message_id: number | null, telegram_user: any) {
  const settings = await getSalesSettings();
  if (!settings.enabled) {
    await sendMessage(chat_id, '⚠️ مشاور هوشمند فروش در حال حاضر غیرفعال است. لطفاً بعداً مراجعه کنید.', { removeKeyboard: true });
    return;
  }
  const lead_id = await getOrCreateSalesLead(chat_id, telegram_user);
  await setSession(chat_id, null, 'sales_chat', { lead_id, messages: [] });
  const txt = [
    `🛒 <b>مشاور دوره‌های آکادمی رفیعی</b>`,
    ``,
    `سلام 👋 من اینجام تا بهترین دوره یا خدمت رو متناسب با هدف و شرایط شما پیشنهاد بدم.`,
    ``,
    `لطفاً در یک یا دو جمله بگید چه هدفی دارید یا دنبال چه چیزی هستید؟`,
  ].join('\n');
  await sendMessage(chat_id, txt, { replyKeyboard: SALES_REPLY_KBD_BASE });
}

async function endSalesChat(chat_id: number, _message_id: number | null) {
  const s = await getSession(chat_id);
  const leadId = s?.context?.lead_id;
  if (leadId) await updateSalesLead(leadId, { status: 'closed' });
  await clearSession(chat_id);
  await sendMessage(chat_id, '✅ گفت‌وگو پایان یافت. ممنون از وقتی که گذاشتید 🙏', { removeKeyboard: true });
  const u = await resolveUser(chat_id);
  const homeKbd = await buildStartKeyboard(u, chat_id);
  await sendMessage(chat_id, await renderWelcome(chat_id, u), { keyboard: homeKbd });
}

async function showSalesPaymentOptions(chat_id: number, _message_id: number | null) {
  const { data: courses } = await supabase
    .from('courses').select('id, title, slug, price')
    .eq('is_active', true).order('created_at', { ascending: false }).limit(15);
  if (!courses?.length) {
    await sendMessage(chat_id, '❌ دوره‌ای فعال نیست.');
    return;
  }
  const baseUrl = 'https://academy.rafiei.co/enroll';
  const kbd: InlineKeyboard = courses.map((c: any) => [{
    text: `💳 ${c.title}${c.price ? ` — ${Number(c.price).toLocaleString('fa-IR')} ت` : ''}`,
    url: `${baseUrl}?course=${encodeURIComponent(c.slug)}&source=telegram_sales`,
  }]);
  await sendMessage(chat_id,
    '💳 <b>دوره موردنظر را برای دریافت لینک پرداخت انتخاب کنید:</b>\n\nروی هر دوره بزنید تا به صفحه پرداخت هدایت شوید.',
    { keyboard: kbd });
}

async function handoffSalesToHuman(chat_id: number, _message_id: number | null) {
  const s = await getSession(chat_id);
  const leadId = s?.context?.lead_id;
  if (!leadId) {
    await sendMessage(chat_id, '❌ نشست فعال یافت نشد. لطفاً /start را بزنید.', { removeKeyboard: true });
    return;
  }
  const history = Array.isArray(s?.context?.messages) ? s.context.messages : [];
  const summary = history.slice(-10).map((m: any) =>
    `${m.role === 'user' ? '👤 کاربر' : '🤖 مشاور'}: ${typeof m.content === 'string' ? m.content : '[رسانه]'}`).join('\n');
  await updateSalesLead(leadId, { status: 'handoff_requested' });
  await notifySalesTeamAboutLead(leadId, summary || 'بدون گفت‌وگو');
  await sendMessage(chat_id,
    '✅ درخواست شما به تیم فروش ارسال شد. به‌زودی یک کارشناس انسانی با شما تماس می‌گیرد.\n\nاگر سوال دیگری دارید همینجا بنویسید.');
}

// Detect when user is explicitly asking for payment info or agreed to buy
function userWantsPayment(text: string): boolean {
  if (!text) return false;
  const t = text.toLowerCase().replace(/\s+/g, ' ');
  const patterns = [
    'پرداخت', 'لینک پرداخت', 'لینک خرید', 'بخرم', 'خرید کنم', 'خرید میکنم',
    'ثبت نام', 'ثبت‌نام', 'موافقم', 'قبول', 'باشه میخرم', 'می‌خرم', 'میخرم',
    'چطور بخرم', 'چجوری ثبت نام', 'هزینه چقدر', 'قیمت', 'تومن', 'تومان',
    'pay', 'buy', 'enroll', 'checkout',
  ];
  return patterns.some(p => t.includes(p));
}

const SALES_PAY_MARKER = '[SHOW_PAY]';

function extractCourseSlugs(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const re = /<COURSE:([a-zA-Z0-9_\-]+)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const slug = m[1];
    if (!seen.has(slug)) { seen.add(slug); out.push(slug); }
  }
  return out.slice(0, 6);
}

async function sendSuggestedCourseButtons(chat_id: number, slugs: string[]) {
  const { data: courses } = await supabase
    .from('courses')
    .select('id, slug, title, price, redirect_url')
    .in('slug', slugs)
    .eq('is_active', true);
  if (!courses?.length) return;
  // Preserve the order the AI mentioned them
  const bySlug = new Map(courses.map((c: any) => [c.slug, c]));
  const ordered = slugs.map((s) => bySlug.get(s)).filter(Boolean) as any[];

  const kbd: InlineKeyboard = [];
  const lines: string[] = ['🎯 <b>دوره‌های پیشنهادی برای شما:</b>', ''];
  for (const c of ordered) {
    const isFree = !c.price || Number(c.price) === 0;
    const priceTxt = isFree ? 'رایگان' : `${Number(c.price).toLocaleString('fa-IR')} تومان`;
    const url = c.redirect_url || `${ACADEMY_BASE}/course/${c.slug}`;
    lines.push(`📚 <b><a href="${url}">${escapeHtml(c.title)}</a></b> — ${priceTxt}`);
    if (isFree) {
      kbd.push([{ text: `🎁 ثبت‌نام رایگان: ${c.title}`, callback_data: `student:enroll:${c.id.slice(0, 8)}` }]);
    } else {
      kbd.push([{ text: `💳 ${c.title} — ${priceTxt}`, url }]);
    }
  }
  await sendMessage(chat_id, lines.join('\n'), { keyboard: kbd });
}



async function handleSalesChat(chat_id: number, msg: any, session: any) {
  const settings = await getSalesSettings();
  if (!settings.enabled) {
    await sendMessage(chat_id, '⚠️ مشاور هوشمند فروش غیرفعال شد.', { removeKeyboard: true });
    await clearSession(chat_id);
    return;
  }
  const leadId: string | null = session?.context?.lead_id ?? null;
  const userText: string = msg.caption ?? msg.text ?? '';

  // Reply keyboard button interception
  if (userText === KBD_END_CHAT) { await endSalesChat(chat_id, null); return; }
  if (userText === KBD_HOME) { await endSalesChat(chat_id, null); return; }
  if (userText === KBD_SALES_HUMAN) { await handoffSalesToHuman(chat_id, null); return; }
  if (userText === KBD_SALES_PAY) { await showSalesPaymentOptions(chat_id, null); return; }

  // Detect phone in user message
  if (leadId && userText) {
    const phone = extractPhoneFromText(userText);
    if (phone) {
      let normalized = phone.replace(/^\+?98/, '').replace(/^0/, '');
      normalized = '0' + normalized;
      await updateSalesLead(leadId, { phone: normalized });
    }
  }

  const userAskedPay = userWantsPayment(userText);
  const courseList = await getActiveSalesCoursesText();
  const basePrompt = settings.prompt || `شما «مشاور فروش هوشمند آکادمی رفیعی» هستید. با لحن گرم، فارسی روان و حرفه‌ای پاسخ دهید. از تکنیک‌های فروش مشاوره‌ای استفاده کنید: ابتدا نیاز و هدف کاربر را بفهمید، سپس دوره مناسب را پیشنهاد دهید و مزایا را شفاف توضیح دهید. هرگز فشار نیاورید.`;
  const systemPrompt = [
    basePrompt,
    ``,
    `📚 فهرست دوره‌های فعال آکادمی:`,
    courseList,
    ``,
    `قوانین مهم پاسخگویی:`,
    `1) از فرمت تلگرام استفاده کنید: **متن مهم** برای بولد و ایموجی مناسب. از عناوین #/## یا کد بلاک استفاده نکنید.`,
    `2) پاسخ‌ها کوتاه و خوانا باشد (حداکثر ۳-۴ پاراگراف کوتاه).`,
    `3) قبل از پیشنهاد دوره، **حداکثر ۲ سوال کوتاه** بپرسید، سپس مستقیماً دوره مناسب را پیشنهاد بدهید. سوال سوم نپرسید.`,
    `4) وقتی دوره‌ای پیشنهاد می‌دهید، **هرگز** خودتان لینک URL یا فرمت \`[متن](لینک)\` ننویسید و از نوشتن \`slug: xxx\` در متن خودداری کنید. فقط نام دوره را بولد کنید و بلافاصله در یک خط جدا این نشانه را قرار دهید: <COURSE:slug-دوره>. سیستم به‌طور خودکار لینک و دکمه ثبت‌نام را اضافه می‌کند.`,
    `   مثال درست:\n   **زندگی هوشمند | شروع با هوش مصنوعی** — رایگان\n   <COURSE:smart-life>`,
    `5) **هرگز** خودتان لینک پرداخت یا قیمت اضافه ننویسید مگر اینکه کاربر صریحاً درخواست خرید/پرداخت/قیمت کند. فقط زمانی که کاربر آماده خرید است، در انتهای پیام (در یک خط جدا) دقیقاً این علامت را بنویسید: ${SALES_PAY_MARKER}`,
    `6) اگر کاربر شماره موبایل یا نام داد، تشکر کنید و ادامه دهید.`,
  ].join('\n');


  const userContent = await buildUserContentFromMessage(msg);
  const history: AiMsg[] = Array.isArray(session?.context?.messages) ? session.context.messages : [];
  const messages: AiMsg[] = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userContent },
  ];

  // Use the same fast model as the smart assistant for speed
  const rawReply = await streamSalesAiToTelegram(chat_id, messages, 'google/gemini-2.5-flash');
  const showPay = userAskedPay || rawReply.includes(SALES_PAY_MARKER);
  const suggestedSlugs = extractCourseSlugs(rawReply);
  const cleanReply = rawReply
    .replace(SALES_PAY_MARKER, '')
    .replace(/<COURSE:[^>\s]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (suggestedSlugs.length) {
    await sendSuggestedCourseButtons(chat_id, suggestedSlugs);
  }
  if (showPay) {
    await showSalesPaymentOptions(chat_id, null);
  }



  const userTextOnly = Array.isArray(userContent)
    ? userContent.filter((p: any) => p.type === 'text').map((p: any) => p.text).join(' ').slice(0, 2000) || '[رسانه]'
    : String(userContent);
  const newHistory = [...history, { role: 'user' as const, content: userTextOnly }];
  if (cleanReply) newHistory.push({ role: 'assistant' as const, content: cleanReply.slice(0, 2000) });
  const trimmed = newHistory.slice(-16);
  await setSession(chat_id, null, 'sales_chat', { lead_id: leadId, messages: trimmed });

  if (leadId) {
    await updateSalesLead(leadId, { status: 'in_progress' }, { role: 'user', content: userTextOnly });
    if (cleanReply) await updateSalesLead(leadId, {}, { role: 'assistant', content: cleanReply.slice(0, 800) });
  }
}

async function streamSalesAiToTelegram(chat_id: number, messages: AiMsg[], model: string): Promise<string> {
  const apiKey = Deno.env.get('LOVABLE_API_KEY');
  if (!apiKey) { await sendMessage(chat_id, '❌ LOVABLE_API_KEY تنظیم نشده.'); return ''; }
  await tgSendChatAction(chat_id, 'typing');
  const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk', 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: true, messages }),
  });
  if (!res.ok || !res.body) {
    if (res.status === 429) { await sendMessage(chat_id, '⚠️ محدودیت درخواست. کمی بعد دوباره تلاش کنید.'); return ''; }
    if (res.status === 402) { await sendMessage(chat_id, '⚠️ اعتبار سرویس هوش مصنوعی تمام شده.'); return ''; }
    await sendMessage(chat_id, '❌ خطا در ارتباط با هوش مصنوعی.'); return '';
  }
  const placeholder = await sendMessage(chat_id, '⏳ ...');
  const messageId: number | null = (placeholder as any)?.result?.message_id ?? null;
  let full = '', lastEdit = '', lastAt = 0;
  const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
  const stripMarkers = (s: string) => s.replace(SALES_PAY_MARKER, '').replace(/<COURSE:[^>\s]+>/g, '');
  const displayText = () => mdToTelegramHtml((stripMarkers(full) || '⏳ ...').slice(0, 3900));
  const tryEdit = async (force = false) => {
    if (!messageId) return;
    const now = Date.now();
    // Faster updates: ~600ms throttle instead of 1300ms
    if (!force && (now - lastAt < 600 || full === lastEdit)) return;
    lastAt = now; lastEdit = full;
    try { await editMessage(chat_id, messageId, displayText()); } catch { /* ignore */ }
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') break;
        try {
          const j = JSON.parse(data);
          const delta = j.choices?.[0]?.delta?.content;
          if (typeof delta === 'string') { full += delta; await tryEdit(false); }
        } catch { /* ignore */ }
      }
    }
  } catch (e) { console.error('sales stream error', e); }
  await tryEdit(true);
  if (messageId && full) {
    try { await editMessage(chat_id, messageId, mdToTelegramHtml(stripMarkers(full)).slice(0, 4000)); } catch { /* ignore */ }
  } else if (!full) {
    await sendMessage(chat_id, '❌ پاسخی دریافت نشد.');
  }
  return full;
}

// ============ Webinars ============
async function getActiveWebinars() {
  const { data } = await supabase
    .from('webinar_entries')
    .select('id, title, slug, start_date, status, telegram_bot_enabled')
    .eq('telegram_bot_enabled', true)
    .order('start_date', { ascending: true, nullsFirst: false })
    .limit(10);
  const now = Date.now();
  return (data ?? []).filter((w: any) => w.status === 'live' || !w.start_date || new Date(w.start_date).getTime() > now - 2 * 60 * 60 * 1000);
}

async function webinarsKeyboardRows(): Promise<InlineKeyboard> {
  const webinars = await getActiveWebinars();
  return webinars.map((w: any) => [{
    text: `🟢🔴 ${w.status === 'live' ? 'پخش زنده' : 'ثبت‌نام وبینار'}: ${w.title}`,
    callback_data: `webinar:view:${w.id.slice(0, 8)}`,
  }]);
}

async function findWebinarByPrefix(prefix: string) {
  const { data } = await supabase.from('webinar_entries').select('*').limit(500);
  return (data ?? []).find((w: any) => w.id.startsWith(prefix));
}

function formatWebinarDate(d: string | null): string {
  if (!d) return 'به‌زودی';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      timeZone: 'Asia/Tehran', dateStyle: 'full', timeStyle: 'short',
    }).format(new Date(d));
  } catch { return d; }
}

async function renderWebinar(chat_id: number, message_id: number | null, prefix: string, user: BotUser | null, opts: { hideMenu?: boolean; phone?: string | null } = {}) {
  const hideMenu = !!opts.hideMenu;
  const w = await findWebinarByPrefix(prefix);
  if (!w) {
    const msg = '❌ وبینار یافت نشد.';
    if (message_id) await editMessage(chat_id, message_id, msg, [[{ text: '🏠', callback_data: 'menu:home' }]]);
    else await sendMessage(chat_id, msg);
    return;
  }
  let alreadyRegistered = false;
  const knownPhone = user?.phone || opts.phone || null;
  if (knownPhone) {
    const normPhone = normalizeIntlPhone(knownPhone);
    const { data: part } = await supabase
      .from('webinar_participants').select('id').eq('webinar_id', w.id).eq('phone', normPhone).maybeSingle();
    alreadyRegistered = !!part;
    if (!alreadyRegistered) {
      const variants = Array.from(new Set([normPhone, knownPhone, knownPhone.replace(/^\+/, '')]));
      const { data: sig } = await supabase
        .from('webinar_signups').select('id').eq('webinar_id', w.id).in('mobile_number', variants).maybeSingle();
      alreadyRegistered = !!sig;
    }
  }
  const lines = [
    `🎥 <b>${escapeHtml(w.title)}</b>`,
    w.host_name ? `👤 مدرس: ${escapeHtml(w.host_name)}` : '',
    `🗓 ${escapeHtml(formatWebinarDate(w.start_date))}`,
    w.description ? `\n${escapeHtml(w.description)}` : '',
    '',
    alreadyRegistered ? '✅ شما قبلاً ثبت‌نام کرده‌اید.' : 'برای ثبت‌نام دکمه زیر را بزنید.',
  ].filter(Boolean).join('\n');
  const kbd: InlineKeyboard = [];
  if (!alreadyRegistered) {
    kbd.push([{ text: '✅ ثبت‌نام در وبینار', callback_data: user ? `webinar:reg:${prefix}` : `webinar:greg:${prefix}` }]);
  }
  const supportActivated = alreadyRegistered ? await isWebinarSupportActivated(w.id, chat_id) : false;
  if (alreadyRegistered && !supportActivated) {
    // FOMO-focused single CTA — hide every other link until support is activated.
    const fomo = [
      `🎥 <b>${escapeHtml(w.title)}</b>`,
      `🗓 ${escapeHtml(formatWebinarDate(w.start_date))}`,
      '',
      '✅ ثبت‌نام شما ثبت شد، اما هنوز <b>کامل نیست</b>.',
      '',
      '🔴 <b>بدون فعال‌سازی پشتیبانی:</b>',
      '• لینک ورود به وبینار برای شما ارسال نمی‌شود',
      '• به کانال و منابع وبینار دسترسی ندارید',
      '• یادآوری قبل از شروع دریافت نمی‌کنید',
      '',
      '⏳ ظرفیت پشتیبانی محدود است — همین حالا فعال کنید.',
      'کافیست دکمه زیر را بزنید و در چت پشتیبانی فقط Send / ارسال را بزنید.',
    ].join('\n');
    const only: InlineKeyboard = [
      [{ text: '🚀 فعال‌سازی پشتیبانی وبینار', url: webinarSupportLink(w, { name: user?.name || '', phone: knownPhone || '' } as any, chat_id) }],
    ];
    if (!hideMenu) only.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
    if (message_id) await editMessage(chat_id, message_id, fomo, only);
    else await sendMessage(chat_id, fomo, { keyboard: only });
    return;
  }
  if (w.webinar_link && (alreadyRegistered || (w.status === 'live'))) {
    kbd.push([{ text: '🔗 ورود به وبینار', url: w.webinar_link }]);
  }
  if (w.telegram_channel_link && alreadyRegistered) {
    kbd.push([{ text: '📢 کانال تلگرام وبینار', url: w.telegram_channel_link }]);
  }
  if (!hideMenu) kbd.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  if (message_id) await editMessage(chat_id, message_id, lines, kbd);
  else await sendMessage(chat_id, lines, { keyboard: kbd });
}

async function isWebinarSupportActivated(webinar_id: string, chat_id: number): Promise<boolean> {
  const { data } = await supabase
    .from('webinar_support_activations')
    .select('status')
    .eq('webinar_id', webinar_id)
    .eq(chatIdColumn(), chat_id)
    .maybeSingle();
  return (data as any)?.status === 'activated';
}


// ===== Webinar support activation (Telegram Business prefilled message) =====
function webinarSupportToken(webinarId: string, chat_id: number): string {
  return `${webinarId.replace(/-/g, '').slice(0, 8)}-${chat_id}`;
}

function applyWebinarVars(tpl: string, w: any, vars: { name?: string; phone?: string; token?: string }): string {
  return tpl
    .replace(/\{name\}|\{\{name\}\}/g, vars.name || '-')
    .replace(/\{phone\}|\{\{phone\}\}/g, vars.phone || '-')
    .replace(/\{webinar_title\}|\{\{webinar_title\}\}/g, w?.title || '')
    .replace(/\{date\}|\{\{date\}\}/g, formatWebinarDate(w?.start_date ?? null))
    .replace(/\{token\}|\{\{token\}\}/g, vars.token || '');
}

function webinarSupportLink(w: any, user: BotUser | null, chat_id: number): string {
  const token = webinarSupportToken(w.id, chat_id);
  const defaultTpl = [
    '🌟 فعال‌سازی پشتیبانی وبینار 🌟',
    '',
    'درود و وقت بخیر 🌱',
    'برای فعال‌سازی پشتیبانی وبینار «{webinar_title}» در خدمتتون هستم 🙌',
    '',
    '━━━━━━━━━━━━━━━',
    '👤 نام: {name}',
    '📱 موبایل: {phone}',
    '━━━━━━━━━━━━━━━',
    '',
    '🔑 کد فعال‌سازی وبینار: {token}',
    '',
    '🙏 ممنون از همراهی شما',
  ].join('\n');
  const tpl = (w?.telegram_support_prefilled_message as string | null)?.trim() || defaultTpl;
  let raw = applyWebinarVars(tpl, w, { name: user?.name || '', phone: user?.phone || '', token });
  if (!raw.includes(token)) raw += `\n\n🔑 کد فعال‌سازی وبینار: ${token}`;
  const username = String(w?.telegram_support_username || 'rafieiacademy').replace(/^@/, '');
  return `https://t.me/${username}?text=${encodeURIComponent(raw)}`;
}



function normalizeIntlPhone(input: string): string {
  let p = (input || '').replace(/[^\d+]/g, '');
  if (p.startsWith('+')) return p;
  if (p.startsWith('00')) return '+' + p.substring(2);
  if (p.startsWith('0')) return '+98' + p.substring(1);
  if (p.startsWith('98')) return '+' + p;
  if (/^9\d{9}$/.test(p)) return '+98' + p;
  return '+' + p;
}

async function registerWebinar(chat_id: number, message_id: number | null, prefix: string, user: BotUser, opts: { hideMenu?: boolean } = {}) {
  const hideMenu = !!opts.hideMenu;
  const out = async (text: string, kbd: InlineKeyboard) => {
    if (message_id) await editMessage(chat_id, message_id, text, kbd);
    else await sendMessage(chat_id, text, { keyboard: kbd, removeKeyboard: true });
  };
  const w = await findWebinarByPrefix(prefix);
  if (!w) { await out('❌ وبینار یافت نشد.', hideMenu ? [] : [[{ text: '🏠', callback_data: 'menu:home' }]]); return; }
  if (!user.phone) { await out('❌ شماره موبایل شما ثبت نشده. لطفاً مجدداً وارد شوید.', [[{ text: '🔐 ورود', callback_data: 'login:start' }]]); return; }

  const normPhone = normalizeIntlPhone(user.phone);

  // 1. webinar_participants (canonical — used by site live page)
  const { error: partErr } = await supabase
    .from('webinar_participants')
    .upsert(
      { webinar_id: w.id, phone: normPhone, display_name: user.name || null },
      { onConflict: 'webinar_id,phone' },
    );
  if (partErr) {
    console.error('webinar_participants upsert failed:', partErr);
    await out(`❌ خطا در ثبت‌نام: ${escapeHtml(partErr.message)}`, hideMenu ? [] : [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }

  // 2. webinar_signups (legacy — used by admin signups view)
  const { data: existing } = await supabase
    .from('webinar_signups').select('id').eq('webinar_id', w.id).eq('mobile_number', normPhone).maybeSingle();
  if (!existing) {
    const { error: sigErr } = await supabase.from('webinar_signups').insert({
      webinar_id: w.id, mobile_number: normPhone,
    });
    if (sigErr) console.error('webinar_signups insert failed:', sigErr);
  }

  // 3. webinar_registrations (used by admin registrations count/view)
  const { data: existingReg } = await supabase
    .from('webinar_registrations').select('id').eq('webinar_id', w.id).eq('mobile_number', normPhone).maybeSingle();
  if (!existingReg) {
    const { error: regErr } = await supabase.from('webinar_registrations').insert({
      webinar_id: w.id, mobile_number: normPhone,
    });
    if (regErr) console.error('webinar_registrations insert failed:', regErr);
  }

  // Track support activation state (pending until the user messages the business account)
  try {
    await supabase.from('webinar_support_activations').upsert({
      webinar_id: w.id,
      [chatIdColumn()]: chat_id,
      phone: normPhone,
      status: 'pending',
      updated_at: new Date().toISOString(),
    }, { onConflict: `webinar_id,${chatIdColumn()}`, ignoreDuplicates: false });
  } catch (e) { console.warn('webinar_support_activations upsert failed', e); }

  const activated = await isWebinarSupportActivated(w.id, chat_id);
  const kbd: InlineKeyboard = [];
  kbd.push([{ text: '🚀 فعال‌سازی پشتیبانی وبینار', url: webinarSupportLink(w, user, chat_id) }]);
  if (activated) {
    if (w.webinar_link) kbd.push([{ text: '🔗 ورود به وبینار', url: w.webinar_link }]);
    if (w.telegram_channel_link) kbd.push([{ text: '📢 کانال تلگرام وبینار', url: w.telegram_channel_link }]);
  }
  if (!hideMenu) kbd.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  await out(
    [
      '✅ <b>ثبت‌نام شما در وبینار ثبت شد</b>',
      '',
      `🎥 ${escapeHtml(w.title)}`,
      `🗓 ${escapeHtml(formatWebinarDate(w.start_date))}`,
      '',
      '⚠️ <b>یک قدم باقی مانده!</b>',
      'تا زمانی که پشتیبانی وبینار را فعال نکنید، لینک ورود، کانال وبینار و یادآوری‌ها برای شما ارسال نمی‌شود.',
      '',
      '⏳ ظرفیت پشتیبانی محدود است — همین حالا فعال کنید 👇',
      'بعد از باز شدن چت پشتیبانی، فقط دکمه ارسال (Send) را بزنید.',
    ].join('\n'),
    kbd,
  );

}

// ===== Guest webinar registration (no bot login required) =====
async function startWebinarGuest(chat_id: number, prefix: string) {
  const w = await findWebinarByPrefix(prefix);
  if (!w) { await sendMessage(chat_id, '❌ وبینار یافت نشد.'); return; }
  await setSession(chat_id, null, 'awaiting_webinar_phone', { webinar_prefix: prefix });
  await sendMessage(chat_id,
    [
      `🎥 <b>${escapeHtml(w.title)}</b>`,
      '',
      '📱 برای ثبت‌نام، شماره موبایل خود را ارسال کنید.',
      'می‌توانید دکمه <b>📱 ارسال شماره من</b> را بزنید یا شماره را تایپ کنید (مثال: <code>09120000000</code>)',
    ].join('\n'),
    { replyKeyboard: [[{ text: '📱 ارسال شماره من', request_contact: true }]], one_time_keyboard: true },
  );
}

async function handleWebinarGuestPhone(chat_id: number, rawPhone: string) {
  const session = await getSession(chat_id);
  const prefix = String(session?.context?.webinar_prefix ?? '');
  if (!prefix) { await clearSession(chat_id); return; }
  const normPhone = normalizeIntlPhone(rawPhone);
  if (!/^\+\d{8,15}$/.test(normPhone)) {
    await sendMessage(chat_id, '❌ شماره معتبر نیست. دوباره ارسال کنید (مثال: <code>09120000000</code>)');
    return;
  }
  const phoneLocal = normPhone.startsWith('+98') ? '0' + normPhone.slice(3) : normPhone;
  const existing = await findChatUserByPhone(phoneLocal.replace(/^0/, ''));
  if (existing) {
    // Link telegram to the existing academy account and register right away
    await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
    await supabase.from('chat_users')
      .update(chatIdPatch(chat_id))
      .eq('id', existing.id);
    await clearSession(chat_id);
    await sendMessage(chat_id, '✅ شماره شما تایید شد.', { removeKeyboard: true });
    const user = (await resolveUser(chat_id)) ?? ({ id: existing.id, name: existing.name, phone: normPhone } as any);
    await registerWebinar(chat_id, null, prefix, user, { hideMenu: true });
    return;
  }
  await setSession(chat_id, null, 'awaiting_webinar_name', { webinar_prefix: prefix, phone: normPhone, phone_local: phoneLocal });
  await sendMessage(chat_id, '👤 نام و نام خانوادگی خود را ارسال کنید:', { removeKeyboard: true });
}

async function handleWebinarGuestName(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  const ctx = session?.context ?? {};
  const prefix = String(ctx.webinar_prefix ?? '');
  const phone = String(ctx.phone ?? '');
  if (!prefix || !phone) { await clearSession(chat_id); return; }
  const name = (text ?? '').trim();
  if (name.length < 2 || name.length > 80) {
    await sendMessage(chat_id, '❌ نام معتبر نیست. دوباره ارسال کنید.');
    return;
  }
  await setSession(chat_id, null, 'awaiting_webinar_email', { ...ctx, name });
  await sendMessage(chat_id, '✉️ ایمیل خود را ارسال کنید (برای ارسال اطلاعات وبینار) یا /skip بزنید.');
}

async function handleWebinarGuestEmail(chat_id: number, text: string) {
  const session = await getSession(chat_id);
  const ctx = session?.context ?? {};
  const prefix = String(ctx.webinar_prefix ?? '');
  const phone = String(ctx.phone ?? '');
  const phoneLocal = String(ctx.phone_local ?? phone);
  const name = String(ctx.name ?? '');
  if (!prefix || !phone) { await clearSession(chat_id); return; }
  const raw = (text ?? '').trim();
  let email: string | null = null;
  if (raw !== '/skip') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) || raw.length > 255) {
      await sendMessage(chat_id, '❌ ایمیل معتبر نیست. دوباره ارسال کنید یا /skip بزنید.');
      return;
    }
    email = raw.toLowerCase();
  }

  const parts = name.split(/\s+/);
  const firstName = parts[0] ?? name;
  const lastName = parts.slice(1).join(' ');
  let botUser: BotUser | null = null;
  const { data: uidData } = await supabase.rpc('generate_unique_user_id');
  const { data: ins, error: insErr } = await supabase.from('chat_users').insert({
    name,
    phone: phoneLocal,
    email,
    first_name: firstName,
    last_name: lastName,
    full_name: name,
    user_id: uidData,
    country_code: phone.startsWith('+98') ? '+98' : `+${phone.slice(1, 3)}`,
    signup_source: 'telegram_webinar',
    is_approved: true,
    role: 'user',
    ...chatIdPatch(chat_id),
  }).select('id').single();
  if (insErr) console.error('guest chat_users insert failed:', insErr);
  await clearSession(chat_id);
  botUser = (await resolveUser(chat_id)) ?? ({ id: ins?.id, name, phone } as any);
  await registerWebinar(chat_id, null, prefix, botUser as BotUser, { hideMenu: true });
}




async function salesAdvisorRows(): Promise<InlineKeyboard> {
  const s = await getSalesSettings();
  if (!s.enabled) return [];
  return [[{ text: '🛒 مشاور دوره‌های آکادمی', callback_data: 'sales:start' }]];
}

async function syncPrivilegedKeyboard(chatId: number, user: BotUser | null) {
  const access = await enrollmentReportAccess(supabase, chatId);
  const rows = privilegedReplyKeyboard(user?.role, access?.active === true);
  const sent = await sendMessage(chatId, rows.length ? '🔐 دسترسی‌های ویژه' : '🏠 منوی اصلی',
    rows.length ? { replyKeyboard: rows } : { removeKeyboard: true });
  if (!sent?.ok) throw new Error('به‌روزرسانی منوی ربات انجام نشد');
  console.info('Bot privileged keyboard updated', { channel: currentChannel(), rows: rows.length });
}

async function buildStartKeyboard(user: BotUser | null, chatId = user?.telegram_chat_id): Promise<InlineKeyboard> {
  if (chatId) await syncPrivilegedKeyboard(chatId, user);
  const authed = !!user;
  const [salesRows, formRows, webinarRows, aiRows, base] = await Promise.all([
    salesAdvisorRows(),
    formsKeyboardRows(),
    webinarsKeyboardRows(),
    aiKeyboardRows(authed),
    authed ? mainMenu(user) : Promise.resolve(loginMenu()),
  ]);
  return [...webinarRows, ...twoColumnKeyboard([...salesRows, ...aiRows, ...formRows, ...base])];
}

async function findFormByPrefix(prefix: string) {
  const { data } = await supabase.from('telegram_forms').select('*').eq('is_active', true).limit(500);
  return (data ?? []).find((f: any) => f.id.startsWith(prefix));
}

async function getFormFields(form_id: string) {
  const { data } = await supabase.from('telegram_form_fields')
    .select('*').eq('form_id', form_id).order('order_index');
  return data ?? [];
}

function fieldPrompt(field: any, index: number, total: number): string {
  const req = field.required ? ' <i>(الزامی)</i>' : ' <i>(اختیاری — برای رد کردن /skip)</i>';
  const hint = field.help_text ? `\n<i>${escapeHtml(field.help_text)}</i>` : '';
  const typeHints: Record<string, string> = {
    text: '✍️ پاسخ متنی کوتاه بنویسید.',
    long_text: '✍️ پاسخ متنی خود را بنویسید.',
    phone: '📱 شماره موبایل را ارسال کنید (مثال: 09120000000).',
    email: '📧 ایمیل را ارسال کنید.',
    number: '🔢 یک عدد ارسال کنید.',
    dropdown: '👇 یکی از گزینه‌های زیر را انتخاب کنید:',
    image: '🖼 یک عکس ارسال کنید.',
    voice: '🎤 یک پیام صوتی ضبط و ارسال کنید.',
    file: '📎 یک فایل ارسال کنید.',
  };
  return [
    `📝 سؤال ${index + 1} از ${total}`,
    ``,
    `<b>${escapeHtml(field.label)}</b>${req}${hint}`,
    ``,
    typeHints[field.field_type] || typeHints.text,
    ``,
    `/cancel برای انصراف`,
  ].join('\n');
}

async function startForm(chat_id: number, message_id: number, formId: string, user: BotUser | null) {
  const form = await findFormByPrefix(formId);
  if (!form) {
    await editMessage(chat_id, message_id, '❌ فرم یافت نشد.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  if (form.require_login && !user) {
    await editMessage(chat_id, message_id,
      `🔒 برای شرکت در «${escapeHtml(form.title)}» باید وارد حساب کاربری خود شوید.`,
      [[{ text: '🔐 ورود', callback_data: 'login:start' }]]);
    return;
  }
  const fields = await getFormFields(form.id);
  if (!fields.length) {
    await editMessage(chat_id, message_id, '⚠️ این فرم هیچ فیلدی ندارد.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  const { data: sub, error } = await supabase.from('telegram_form_submissions').insert({
    form_id: form.id, chat_id, chat_user_id: user?.id ?? null, status: 'in_progress',
  }).select('id').single();
  if (error || !sub) {
    await editMessage(chat_id, message_id, `❌ خطا: ${escapeHtml(error?.message ?? '')}`, [[{ text: '🏠', callback_data: 'menu:home' }]]);
    return;
  }
  await setSession(chat_id, user?.id ?? null, 'awaiting_form_field', {
    submission_id: sub.id, form_id: form.id, field_index: 0,
  });
  await editMessage(chat_id, message_id,
    `📋 <b>${escapeHtml(form.title)}</b>\n${form.description ? escapeHtml(form.description) : ''}`,
    [[{ text: '⬅️ انصراف', callback_data: 'form:cancel' }]]);
  await askField(chat_id, sub.id, form.id, 0);
}

async function askField(chat_id: number, submission_id: string, form_id: string, index: number) {
  const fields = await getFormFields(form_id);
  const field = fields[index];
  if (!field) return;
  const text = fieldPrompt(field, index, fields.length);
  if (field.field_type === 'dropdown') {
    const opts: string[] = Array.isArray(field.options) ? field.options : (field.options?.values ?? []);
    const kbd: InlineKeyboard = opts.map((o, i) => [{ text: o, callback_data: `form:opt:${i}` }]);
    kbd.push([{ text: '❌ انصراف', callback_data: 'form:cancel' }]);
    await sendMessage(chat_id, text, { keyboard: kbd });
  } else {
    await sendMessage(chat_id, text, { keyboard: [[{ text: '❌ انصراف', callback_data: 'form:cancel' }]] });
  }
}

function validateFieldValue(field: any, text: string): { ok: boolean; value?: string; error?: string } {
  const t = text.trim();
  if (field.field_type === 'phone') {
    const norm = normalizePhoneIR(t);
    if (!norm) return { ok: false, error: 'شماره معتبر نیست (مثال: 09120000000).' };
    return { ok: true, value: norm.formatted };
  }
  if (field.field_type === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { ok: false, error: 'ایمیل معتبر نیست.' };
    return { ok: true, value: t };
  }
  if (field.field_type === 'number') {
    if (!/^-?\d+(\.\d+)?$/.test(t)) return { ok: false, error: 'لطفاً فقط عدد ارسال کنید.' };
    return { ok: true, value: t };
  }
  return { ok: true, value: t };
}

async function uploadTelegramFile(submission_id: string, field_id: string, file_id: string, bucket: string, ext: string) {
  const f = await downloadFile(file_id);
  if (!f) return null;
  const path = `telegram-forms/${submission_id}/${field_id}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, f.bytes, {
    contentType: f.mime, upsert: true,
  });
  if (error) { console.error('upload error:', error); return null; }
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, mime: f.mime };
}

async function saveAnswerAndAdvance(
  chat_id: number,
  user_id: number | null,
  submission_id: string,
  form_id: string,
  field: any,
  field_index: number,
  answer: { value_text?: string | null; value_json?: any; file_url?: string | null; file_mime?: string | null },
) {
  await supabase.from('telegram_form_answers').insert({
    submission_id, field_id: field.id,
    value_text: answer.value_text ?? null,
    value_json: answer.value_json ?? null,
    file_url: answer.file_url ?? null,
    file_mime: answer.file_mime ?? null,
  });
  const fields = await getFormFields(form_id);
  const next = field_index + 1;
  if (next >= fields.length) {
    await completeSubmission(chat_id, user_id, submission_id, form_id);
  } else {
    await setSession(chat_id, user_id, 'awaiting_form_field', { submission_id, form_id, field_index: next });
    await askField(chat_id, submission_id, form_id, next);
  }
}

async function completeSubmission(chat_id: number, user_id: number | null, submission_id: string, form_id: string) {
  await supabase.from('telegram_form_submissions').update({
    status: 'completed', completed_at: new Date().toISOString(),
  }).eq('id', submission_id);
  await clearSession(chat_id);
  const { data: form } = await supabase.from('telegram_forms').select('title, ai_prompt').eq('id', form_id).single();
  await sendMessage(chat_id, `✅ <b>فرم با موفقیت ثبت شد!</b>\n\nاز پاسخگویی شما متشکریم. 🙏`,
    { keyboard: [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]] });
  if (form?.ai_prompt) {
    await runFormAIAnalysis(chat_id, submission_id, form.ai_prompt, form.title);
  }
}

async function buildFormDataText(submission_id: string): Promise<string> {
  const { data: sub } = await supabase.from('telegram_form_submissions')
    .select('id, form_id, chat_id, telegram_form_answers(value_text, value_json, file_url, telegram_form_fields(label, field_type, order_index))')
    .eq('id', submission_id).single();
  if (!sub) return '';
  const answers = (sub as any).telegram_form_answers ?? [];
  answers.sort((a: any, b: any) => (a.telegram_form_fields?.order_index ?? 0) - (b.telegram_form_fields?.order_index ?? 0));
  return answers.map((a: any) => {
    const label = a.telegram_form_fields?.label ?? '?';
    const val = a.value_text ?? (a.file_url ? `[فایل: ${a.file_url}]` : (a.value_json ? JSON.stringify(a.value_json) : '-'));
    return `${label}: ${val}`;
  }).join('\n');
}

async function runFormAIAnalysis(chat_id: number, submission_id: string, prompt: string, formTitle: string) {
  if (!LOVABLE_API_KEY) {
    await sendMessage(chat_id, '⚠️ تحلیل هوش مصنوعی فعال نیست (کلید پیکربندی نشده).');
    return;
  }
  const dataText = await buildFormDataText(submission_id);
  const userContent = `پاسخ‌های ارسال‌شده در فرم «${formTitle}»:\n\n${dataText}`;

  // Send initial message to edit later
  const init = await sendMessage(chat_id, '🤖 <i>در حال تحلیل پاسخ‌ها با هوش مصنوعی...</i>');
  const msgId = (init as any)?.result?.message_id;
  if (!msgId) return;

  try {
    const resp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: userContent },
        ],
        stream: true,
      }),
    });

    if (!resp.ok || !resp.body) {
      const errText = await resp.text().catch(() => '');
      await editMessage(chat_id, msgId, `❌ خطای AI: ${escapeHtml(errText.slice(0, 200))}`);
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let full = '';
    let lastEdit = 0;

    const flush = async (final = false) => {
      const now = Date.now();
      if (!final && now - lastEdit < 1300) return;
      lastEdit = now;
      const shown = full.length > 3800 ? full.slice(-3800) : full;
      try {
        await editMessage(chat_id, msgId, `🤖 <b>تحلیل هوش مصنوعی:</b>\n\n${escapeHtml(shown)}${final ? '' : ' ▌'}`);
      } catch (e) {
        // Telegram errors on identical content — ignore
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';
      for (const line of lines) {
        const l = line.trim();
        if (!l.startsWith('data:')) continue;
        const payload = l.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const j = JSON.parse(payload);
          const delta = j.choices?.[0]?.delta?.content;
          if (delta) {
            full += delta;
            await flush(false);
          }
        } catch {}
      }
    }
    await flush(true);
    await supabase.from('telegram_form_submissions').update({
      ai_response: full, status: 'analyzed',
    }).eq('id', submission_id);
  } catch (e: any) {
    await editMessage(chat_id, msgId, `❌ خطا در تحلیل: ${escapeHtml(e?.message ?? String(e))}`);
  }
}

async function cancelForm(chat_id: number, message_id: number) {
  const session = await getSession(chat_id);
  const subId = session?.context?.submission_id;
  if (subId) {
    await supabase.from('telegram_form_submissions').update({ status: 'cancelled' }).eq('id', subId);
  }
  await clearSession(chat_id);
  const user = await resolveUser(chat_id);
  const kbd = await buildStartKeyboard(user);
  await editMessage(chat_id, message_id, '❌ فرم لغو شد.', kbd);
}

async function handleFormMessage(chat_id: number, user_id: number | null, msg: any, session: any) {
  const { submission_id, form_id, field_index } = session.context;
  const fields = await getFormFields(form_id);
  const field = fields[field_index];
  if (!field) { await clearSession(chat_id); return; }

  const text: string = msg.text ?? '';
  if (text === '/cancel') {
    await supabase.from('telegram_form_submissions').update({ status: 'cancelled' }).eq('id', submission_id);
    await clearSession(chat_id);
    await sendMessage(chat_id, '❌ فرم لغو شد.');
    return;
  }
  if (text === '/skip') {
    if (field.required) { await sendMessage(chat_id, '⚠️ این فیلد الزامی است و قابل رد کردن نیست.'); return; }
    await saveAnswerAndAdvance(chat_id, user_id, submission_id, form_id, field, field_index, { value_text: null });
    return;
  }

  // Photo
  if (field.field_type === 'image') {
    const photos = msg.photo;
    if (!photos?.length) { await sendMessage(chat_id, '⚠️ لطفاً یک عکس ارسال کنید.'); return; }
    const best = photos[photos.length - 1];
    const up = await uploadTelegramFile(submission_id, field.id, best.file_id, 'messenger-files', 'jpg');
    if (!up) { await sendMessage(chat_id, '❌ خطا در آپلود عکس.'); return; }
    await sendMessage(chat_id, '✅ عکس دریافت شد.');
    await saveAnswerAndAdvance(chat_id, user_id, submission_id, form_id, field, field_index, { file_url: up.url, file_mime: up.mime });
    return;
  }
  if (field.field_type === 'voice') {
    const voice = msg.voice ?? msg.audio;
    if (!voice?.file_id) { await sendMessage(chat_id, '⚠️ لطفاً یک پیام صوتی ارسال کنید.'); return; }
    const up = await uploadTelegramFile(submission_id, field.id, voice.file_id, 'voice-messages', 'ogg');
    if (!up) { await sendMessage(chat_id, '❌ خطا در آپلود صدا.'); return; }
    await sendMessage(chat_id, '✅ پیام صوتی دریافت شد.');
    await saveAnswerAndAdvance(chat_id, user_id, submission_id, form_id, field, field_index, { file_url: up.url, file_mime: up.mime });
    return;
  }
  if (field.field_type === 'file') {
    const doc = msg.document;
    if (!doc?.file_id) { await sendMessage(chat_id, '⚠️ لطفاً یک فایل ارسال کنید.'); return; }
    const ext = (doc.file_name?.split('.').pop() ?? 'bin').toLowerCase();
    const up = await uploadTelegramFile(submission_id, field.id, doc.file_id, 'messenger-files', ext);
    if (!up) { await sendMessage(chat_id, '❌ خطا در آپلود فایل.'); return; }
    await sendMessage(chat_id, '✅ فایل دریافت شد.');
    await saveAnswerAndAdvance(chat_id, user_id, submission_id, form_id, field, field_index, { file_url: up.url, file_mime: up.mime });
    return;
  }
  if (field.field_type === 'dropdown') {
    await sendMessage(chat_id, '👇 لطفاً از دکمه‌های گزینه‌ها انتخاب کنید.');
    return;
  }

  // text-based
  if (!text) { await sendMessage(chat_id, '⚠️ لطفاً یک پاسخ متنی ارسال کنید.'); return; }
  const v = validateFieldValue(field, text);
  if (!v.ok) { await sendMessage(chat_id, `⚠️ ${v.error}`); return; }
  await saveAnswerAndAdvance(chat_id, user_id, submission_id, form_id, field, field_index, { value_text: v.value });
}

// ============ Update routing ============


async function handleUpdate(update: any, reportAuthenticated = false, replyDispatch = false) {
  if (reportAuthenticated && await handleEnrollmentReport(supabase, update,
    async target => syncPrivilegedKeyboard(target, await resolveUser(target)))) return;
  const incoming = update.message;
  // Telegram replies to relayed messenger messages go back to the same messenger chat.
  if (incoming?.reply_to_message && currentChannel() === 'telegram' && await handleMessengerReply(supabase, incoming)) return;
  if (!update.callback_query && incoming?.text?.trim() === KBD_HOME) {
    if (incoming.chat?.type !== 'private' || incoming.from?.id !== incoming.chat.id) return;
    const chatId = Number(incoming.chat.id);
    await clearSession(chatId);
    const user = await resolveUser(chatId);
    await sendMessage(chatId, await renderWelcome(chatId, user), { keyboard: await buildStartKeyboard(user, chatId) });
    return;
  }
  const entry = !update.callback_query && incoming?.text ? replyAction(String(incoming.text).trim()) : undefined;
  if (entry && entry.callback_data !== 'ereg:menu') {
    if (incoming.chat?.type !== 'private' || incoming.from?.id !== incoming.chat.id) return;
    const chatId = Number(incoming.chat.id);
    const user = await resolveUser(chatId);
    if (!allowsPrivilegedAction(user?.role, entry.callback_data)) {
      await sendMessage(chatId, '⛔ دسترسی ندارید.');
      return;
    }
    await clearSession(chatId);
    // Reply buttons send text, not callbacks. Reuse the existing guarded callback flow
    // on a bot-authored message, never try to edit the user's message.
    const sent = await sendMessage(chatId, '⏳ در حال دریافت…');
    if (!sent?.ok || !sent.result?.message_id) return;
    await handleUpdate({ callback_query: {
      id: 'reply-keyboard', from: incoming.from, data: entry.callback_data,
      message: { chat: incoming.chat, message_id: sent.result.message_id },
    } }, reportAuthenticated, true);
    return;
  }
  if (update.business_connection?.id) {
    if (update.business_connection.is_enabled !== false) {
      await saveBusinessConnectionId(update.business_connection.id);
    }
    return;
  }

  if (update.callback_query) {
    const cq = update.callback_query;
    const chat_id = cq.message.chat.id;
    const message_id = cq.message.message_id;
    const data: string = cq.data;
    if (!replyDispatch) await answerCallback(cq.id);

    if (data.startsWith('chal_ok:') || data.startsWith('chal_no:')) {
      const pid = data.slice(8);
      const coach = await chalCoachCheck(chat_id, pid);
      if (!coach) { await sendMessage(chat_id, '⛔ فقط مربی این چالش می‌تواند درخواست را بررسی کند.'); return; }
      if (data.startsWith('chal_ok:')) {
        const r = await chalReview(pid, 'approve', null, coach);
        await sendMessage(chat_id, r.ok ? '✅ درخواست تایید شد و پیام پذیرش برای دانشجو ارسال شد.' : `❌ ${(r as any).error}`);
      } else {
        await setSession(chat_id, null, 'awaiting_challenge_reject', { participant_id: pid });
        await sendMessage(chat_id, '✍️ دلیل رد درخواست را بنویسید (این متن برای دانشجو ارسال می‌شود):');
      }
      return;
    }

    // Handle login + form + webinar callbacks before user-resolution
    if (data === 'login:start') { await startLogin(chat_id, message_id); return; }
    if (data === 'form:cancel') { await cancelForm(chat_id, message_id); return; }
    if (data === 'menu:home') {
      await clearSession(chat_id);
      const u = await resolveUser(chat_id);
      const kbd = await buildStartKeyboard(u);
      const txt = await renderWelcome(chat_id, u);
      await editMessage(chat_id, message_id, txt, kbd);

      return;
    }
    if (data === 'ai:start') {
      const u = await resolveUser(chat_id);
      if (!u) {
        await editMessage(chat_id, message_id, '🔐 دستیار هوشمند فقط برای کاربران واردشده فعال است. ابتدا وارد شوید.',
          [[{ text: '🔐 ورود با شماره موبایل', callback_data: 'login:start' }], [{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]]);
        return;
      }
      await startAiChat(chat_id, message_id, u);
      return;
    }
    if (data === 'ai:end') {
      const u = await resolveUser(chat_id);
      await endAiChat(chat_id, message_id, u);
      return;
    }
    if (data === 'sales:start') {
      await startSalesChat(chat_id, message_id, cq.from);
      return;
    }
    if (data === 'sales:end') { await endSalesChat(chat_id, message_id); return; }
    if (data === 'sales:pay') { await showSalesPaymentOptions(chat_id, message_id); return; }
    if (data === 'sales:handoff') { await handoffSalesToHuman(chat_id, message_id); return; }
    if (data === 'sales:back') {
      await sendMessage(chat_id, '✅ ادامه گفت‌وگو — هر سوالی دارید بپرسید.', { replyKeyboard: SALES_REPLY_KBD_BASE });
      return;
    }

    // ===== Support activation: user confirmed sending message → fully activate =====
    if (data.startsWith('sact:sent:')) {
      const actId = data.slice('sact:sent:'.length);
      const { data: cur } = await supabase
        .from('support_activations')
        .select('id, status, user_id, course_id, telegram_id')
        .eq('id', actId)
        .maybeSingle();
      if (cur) {
        if (cur.status !== 'activated') {
          await supabase.from('support_activations').update({
            status: 'activated',
            activated_at: new Date().toISOString(),
            clicked_support_button_at: new Date().toISOString(),
          }).eq('id', actId);
          await supabase.from('support_activation_events').insert({
            support_activation_id: actId,
            user_id: cur.user_id,
            course_id: cur.course_id,
            event_type: 'activated_via_confirm_button',
            payload_json: { via: 'inline_button' },
          });
        }

        // Load course + user, build welcome + buttons
        const [{ data: course }, { data: cu }] = await Promise.all([
          supabase.from('courses').select('title, telegram_bot_activated_enabled, telegram_bot_activated_message, telegram_bot_activated_media_url, telegram_bot_activated_media_type, telegram_bot_activated_media_items, telegram_bot_activated_delay_minutes, activation_extra_messages, telegram_bot_activation_buttons, telegram_channel_link, redirect_url, support_link, slug').eq('id', cur.course_id).maybeSingle(),
          supabase.from('chat_users').select('name, first_name, email').eq('id', cur.user_id).maybeSingle(),
        ]);
        const displayName = (cu as any)?.first_name || (cu as any)?.name || 'دوست عزیز';
        const courseTitle = (course as any)?.title || 'دوره';
        const userEmail: string | null = (cu as any)?.email ?? null;
        const defaultTpl = [
          'درود بر شما {{name}} 🌱',
          'پشتیبانی اختصاصی شما با موفقیت فعال شد ✅',
          '',
          'دسترسی به دوره «{{course_title}}» از دکمه‌های زیر برای شما فعال است.',
          '',
          'با آرزوی موفقیت',
          'تیم پشتیبانی آکادمی رفیعی',
        ].join('\n');
        const tpl = ((course as any)?.telegram_bot_activated_message as string | null) || defaultTpl;
        const welcome = tpl
          .replace(/\{\{name\}\}/g, escapeHtml(displayName))
          .replace(/\{\{course_title\}\}/g, escapeHtml(courseTitle));

        const buttons: { text: string; url: string }[][] = [];
        const slug = (course as any)?.slug;
        const ssoOpts = { courseSlug: slug ?? null };
        const accessUrl = (course as any)?.redirect_url || (slug ? `https://academy.rafiei.co/access?course=${slug}` : null);
        if (accessUrl) buttons.push([{ text: '🚀 شروع و دسترسی به دوره', url: await wrapWithSso(accessUrl, userEmail, ssoOpts) }]);
        const channel = (course as any)?.telegram_channel_link;
        if (channel) buttons.push([{ text: '📢 کانال دوره', url: await wrapWithSso(channel, userEmail, ssoOpts) }]);
        const support = (course as any)?.support_link;
        if (support) buttons.push([{ text: '💬 ارتباط با پشتیبان', url: await wrapWithSso(support, userEmail, ssoOpts) }]);
        const customButtons = Array.isArray((course as any)?.telegram_bot_activation_buttons)
          ? ((course as any).telegram_bot_activation_buttons as any[])
          : [];
        for (const b of customButtons) {
          if (b?.text && b?.url) buttons.push([{ text: String(b.text), url: await wrapWithSso(String(b.url), userEmail, ssoOpts) }]);
        }

        try {
          await editMessage(chat_id, message_id, '✅ پشتیبانی شما فعال شد.', []);
        } catch {}
        if ((course as any)?.telegram_bot_activated_enabled !== false) {
          await actSendOrQueue({
            chatId: chat_id,
            text: welcome,
            mediaItems: (course as any)?.telegram_bot_activated_media_items,
            mediaUrl: (course as any)?.telegram_bot_activated_media_url,
            mediaType: (course as any)?.telegram_bot_activated_media_type,
            keyboard: buttons.length ? (buttons as any) : undefined,
            delayMinutes: (course as any)?.telegram_bot_activated_delay_minutes,
            source: 'course_activated_main',
          });
        }
        await actSendExtras(course, 'activated', { userChatId: chat_id, name: displayName, courseTitle });

        // Gamification welcome goes AFTER the activation welcome message
        await gamificationWelcomeAfterActivation(cur.user_id, cur.course_id);
      } else {
        await editMessage(chat_id, message_id, '❌ فعال‌سازی یافت نشد.', []);
      }
      return;
    }



    const userEarly = await resolveUser(chat_id);
    if (data.startsWith('webinar:view:')) {
      const prefix = data.split(':')[2];
      await renderWebinar(chat_id, message_id, prefix, userEarly);
      return;
    }
    if (data.startsWith('webinar:greg:')) {
      const prefix = data.split(':')[2];
      if (userEarly) { await registerWebinar(chat_id, message_id, prefix, userEarly, { hideMenu: true }); return; }
      await startWebinarGuest(chat_id, prefix);
      return;
    }
    if (data.startsWith('webinar:reg:')) {
      const prefix = data.split(':')[2];
      if (!userEarly) { await startWebinarGuest(chat_id, prefix); return; }
      await registerWebinar(chat_id, message_id, prefix, userEarly);
      return;
    }
    if (data.startsWith('form:start:')) {
      const prefix = data.split(':')[2];
      await startForm(chat_id, message_id, prefix, userEarly);
      return;
    }
    if (data.startsWith('form:opt:')) {
      const session = await getSession(chat_id);
      if (session?.state !== 'awaiting_form_field') {
        await sendMessage(chat_id, '⚠️ جلسه فرم منقضی شده. /start را بزنید.');
        return;
      }
      const idx = parseInt(data.split(':')[2]);
      const fields = await getFormFields(session.context.form_id);
      const field = fields[session.context.field_index];
      if (!field || field.field_type !== 'dropdown') return;
      const opts: string[] = Array.isArray(field.options) ? field.options : (field.options?.values ?? []);
      const choice = opts[idx];
      if (!choice) return;
      await sendMessage(chat_id, `✅ انتخاب شد: <b>${escapeHtml(choice)}</b>`);
      await saveAnswerAndAdvance(chat_id, session.user_id, session.context.submission_id, session.context.form_id, field, session.context.field_index, { value_text: choice });
      return;
    }

    const user = userEarly;
    if (!user) {
      await sendMessage(chat_id, '🚫 حساب شما لینک نشده. /start را بزنید.');
      return;
    }


    if (isPrivilegedEntry(data) && !allowsPrivilegedAction(user.role, data)) {
      await sendMessage(chat_id, '⛔ دسترسی ندارید.');
      return;
    }

    const [action, ...rest] = data.split(':');

    try {
      if (action === 'menu') {
        const sub = rest[0];
        if (sub === 'home') {
          await clearSession(chat_id);
  const homeKbd = await buildStartKeyboard(user, chat_id);
          await editMessage(chat_id, message_id, await renderWelcome(chat_id, user), homeKbd);
        } else if (sub === 'my_leads') {
          await renderLeadsList(chat_id, message_id, user, 'my', 0);
        } else if (sub === 'all_leads') {
          if (user.role === 'sales_agent') {
            await editMessage(chat_id, message_id, '🚫 دسترسی ندارید.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
          } else {
            await renderLeadsList(chat_id, message_id, user, 'all', 0);
          }
        } else if (sub === 'reports') {
          await renderReports(chat_id, message_id, user);
        }
        return;
      }

      if (action === 'leads') {
        const scope = rest[0] as 'my' | 'all';
        const page = parseInt(rest[1] ?? '0');
        if (scope === 'all' && user.role === 'sales_agent') return;
        await renderLeadsList(chat_id, message_id, user, scope, page);
        return;
      }

      if (action === 'manual') {
        if (!['admin', 'sales_manager', 'sales_agent'].includes(user.role ?? '')) {
          await answerCallback(cq.id, '🚫 دسترسی ندارید');
          return;
        }
        const sub = rest[0]; // 'approve' | 'reject'
        const enrollment_id = rest[1];
        if (sub !== 'approve' && sub !== 'reject') return;

        try {
          const res = await fetch(
            `${Deno.env.get('SUPABASE_URL')}/functions/v1/approve-manual-payment`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                enrollmentId: enrollment_id,
                action: sub,
                adminNotes: `از طریق تلگرام توسط ${user.name}`,
              }),
            },
          );
          const out = await res.json().catch(() => ({}));
          const ok = res.ok && out?.success !== false;
          const verdict = sub === 'approve'
            ? `✅ <b>تایید شد</b> توسط ${escapeHtml(user.name)}`
            : `❌ <b>رد شد</b> توسط ${escapeHtml(user.name)}`;

          if (cq.message?.caption) {
            // Photo message → edit caption
            await tgCall('editMessageCaption', {
              chat_id, message_id,
              caption: `${cq.message.caption}\n\n${verdict}`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: [[{ text: '👁 مشاهده لید', callback_data: `lead:view:${enrollment_id}` }]] },
            });
          } else {
            await editMessage(
              chat_id, message_id,
              `${cq.message?.text ?? ''}\n\n${verdict}`,
              [[{ text: '👁 مشاهده لید', callback_data: `lead:view:${enrollment_id}` }]],
            );
          }
          await answerCallback(cq.id, ok ? (sub === 'approve' ? 'تایید شد' : 'رد شد') : 'خطا در ثبت');
        } catch (e: any) {
          console.error('manual action error', e);
          await answerCallback(cq.id, 'خطا');
        }
        return;
      }

      if (action === 'lead' && rest[0] === 'view') {
        await renderLeadDetail(chat_id, message_id, user, rest[1]);
        return;
      }
      if (action === 'notes' && rest[0] === 'list') {
        await renderNotesList(chat_id, message_id, rest[1]);
        return;
      }

      if (action === 'status') {
        if (rest[0] === 'pick') await renderStatusPicker(chat_id, message_id, rest[1]);
        else if (rest[0] === 'set') {
          const msg = await setLeadStatus(user, rest[1], rest[2]);
          await editMessage(chat_id, message_id, msg, [[{ text: '⬅️ بازگشت به لید', callback_data: `lead:view:${rest[1]}` }]]);
        }
        return;
      }

      if (action === 'note' && rest[0] === 'add') {
        await setSession(chat_id, user.id, 'awaiting_note', { enrollment_id: rest[1] });
        await editMessage(chat_id, message_id, '📝 لطفاً متن یادداشت را ارسال کنید:\n\n/cancel برای انصراف',
          [[{ text: '⬅️ انصراف', callback_data: `lead:view:${rest[1]}` }]]);
        return;
      }

      if (action === 'assign') {
        if (user.role === 'sales_agent') return;
        if (rest[0] === 'pick') await renderAgentPicker(chat_id, message_id, rest[1]);
        else if (rest[0] === 'do') {
          const msg = await assignLead(user.id, rest[1], parseInt(rest[2]));
          await editMessage(chat_id, message_id, msg, [[{ text: '⬅️ بازگشت به لید', callback_data: `lead:view:${rest[1]}` }]]);
        }
        return;
      }

      if (action === 'filters') {
        const sub = rest[0];
        const scope = rest[1] as 'my' | 'all';
        if (sub === 'open') { await renderFiltersMenu(chat_id, message_id, scope); return; }
        if (sub === 'clear') { await saveFilters(chat_id, user.id, {}); await renderFiltersMenu(chat_id, message_id, scope); return; }
        if (sub === 'course') { await renderCoursePicker(chat_id, message_id, scope, parseInt(rest[2] ?? '0'), 'filters'); return; }
        if (sub === 'list') { await renderCoursePicker(chat_id, message_id, scope, parseInt(rest[2] ?? '0'), 'filters'); return; }
        if (sub === 'pick') {
          const prefix = rest[2];
          const f = await getFilters(chat_id);
          if (prefix === 'none') delete f.course_id;
          else {
            const { data: courses } = await supabase.from('courses').select('id').limit(1000);
            const match = (courses ?? []).find((c: any) => c.id.startsWith(prefix));
            if (match) f.course_id = match.id;
          }
          await saveFilters(chat_id, user.id, f);
          await renderFiltersMenu(chat_id, message_id, scope);
          return;
        }
        if (sub === 'crm') { await renderCrmStatusPicker(chat_id, message_id, scope); return; }
        if (sub === 'crm_pick') {
          const v = rest[2];
          const f = await getFilters(chat_id);
          if (v === 'none') delete f.crm_status; else f.crm_status = v;
          await saveFilters(chat_id, user.id, f);
          await renderFiltersMenu(chat_id, message_id, scope);
          return;
        }
        if (sub === 'period') { await renderPeriodPicker(chat_id, message_id, scope); return; }
        if (sub === 'period_pick') {
          const f = await getFilters(chat_id);
          f.period = rest[2] as any;
          await saveFilters(chat_id, user.id, f);
          await renderFiltersMenu(chat_id, message_id, scope);
          return;
        }
        if (sub === 'toggle_unassigned') {
          const f = await getFilters(chat_id);
          f.unassigned = !f.unassigned;
          await saveFilters(chat_id, user.id, f);
          await renderFiltersMenu(chat_id, message_id, scope);
          return;
        }
      }

      if (action === 'bulk') {
        if (user.role === 'sales_agent') return;
        const sub = rest[0];
        if (sub === 'start') { await bulkStart(chat_id, message_id, user.id, 0); return; }
        if (sub === 'courses') { await bulkStart(chat_id, message_id, user.id, parseInt(rest[1] ?? '0')); return; }
        if (sub === 'course') {
          const prefix = rest[1];
          const { data: courses } = await supabase.from('courses').select('id').limit(1000);
          const match = (courses ?? []).find((c: any) => c.id.startsWith(prefix));
          if (match) await bulkPickAgent(chat_id, message_id, user, match.id);
          return;
        }
        if (sub === 'agent') { await bulkPickCount(chat_id, message_id, user, parseInt(rest[1])); return; }
        if (sub === 'run') { await bulkRun(chat_id, message_id, user, rest[1]); return; }
      }

      if (action === 'social') {
        if (user.role !== 'admin' && user.role !== 'social_admin') {
          await editMessage(chat_id, message_id, '❌ دسترسی مجاز نیست.', [[{ text: '🏠', callback_data: 'menu:home' }]]);
          return;
        }
        await handleSocialCallback(chat_id, message_id, user, rest);
        return;
      }

      if (action === 'admin') {
        if (user.role !== 'admin') return;
        const sub = rest[0];
        if (sub === 'menu') { await adminMenu(chat_id, message_id); return; }
        if (sub === 'stats') { await adminStats(chat_id, message_id); return; }
        if (sub === 'linked') { await adminListLinked(chat_id, message_id, parseInt(rest[1] ?? '0')); return; }
        if (sub === 'link_phone') {
          await setSession(chat_id, user.id, 'awaiting_link_phone', {});
          await editMessage(chat_id, message_id, '🔗 شماره موبایل کاربر و سپس Chat ID را با فرمت زیر ارسال کنید:\n\n<code>09xxxxxxxxx 123456789</code>\n\n/cancel برای انصراف',
            [[{ text: '⬅️ انصراف', callback_data: 'admin:menu' }]]);
          return;
        }
        if (sub === 'broadcast') {
          await setSession(chat_id, user.id, 'awaiting_broadcast', {});
          await editMessage(chat_id, message_id, '📢 متن پیام همگانی را ارسال کنید (به تمام کاربران لینک‌شده ارسال می‌شود):\n\n/cancel برای انصراف',
            [[{ text: '⬅️ انصراف', callback_data: 'admin:menu' }]]);
          return;
        }
        if (sub === 'bc_clear') {
          const s = await getSession(chat_id);
          const bText = s?.context?.broadcast_text ?? '';
          if (!bText) { await sendMessage(chat_id, '⛔️ پیامی در صف نیست.'); return; }
          await setSession(chat_id, user.id, 'broadcast_confirm', { ...(s?.context ?? {}), broadcast_buttons: [] });
          await showBroadcastPreview(chat_id, user, bText, []);
          return;
        }
        if (sub === 'bc_send') {
          const s = await getSession(chat_id);
          const bText = s?.context?.broadcast_text ?? '';
          if (!bText) { await sendMessage(chat_id, '⛔️ پیامی در صف نیست.'); return; }
          await startBroadcast(chat_id, user, bText, (s?.context?.broadcast_buttons ?? []) as BroadcastButton[]);
          return;
        }

      }

      if (action === 'student') {
        const sub = rest[0];
        if (sub === 'my_courses') { await studentMyCourses(chat_id, message_id, user); return; }
        if (sub === 'my_tests') { await studentMyTests(chat_id, message_id, user); return; }
        if (sub === 'browse') { await studentBrowse(chat_id, message_id, parseInt(rest[1] ?? '0')); return; }
        if (sub === 'course') { await studentCourseDetail(chat_id, message_id, user, rest[1]); return; }
        if (sub === 'enroll') { await studentEnroll(chat_id, message_id, user, rest[1]); return; }
        if (sub === 'profile') { await studentProfile(chat_id, message_id, user); return; }
        if (sub === 'logout_confirm') { await studentLogoutConfirm(chat_id, message_id); return; }
        if (sub === 'logout') { await studentLogout(chat_id, message_id, user); return; }
      }

      if (action === 'enroll' && rest[0] === 'settime') {
        const enrollment_id = rest[1];
        await setSession(chat_id, user.id, 'awaiting_followup_time', { enrollment_id });
        await editMessage(chat_id, message_id,
          [
            `⏰ <b>تنظیم زمان یادآوری روزانه</b>`,
            `یک عدد بین ۰ تا ۲۳ ارسال کنید (ساعت تهران).`,
            `برای حذف یادآوری: /skip`,
          ].join('\n'),
          [[{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]]);
        return;
      }

      if (action === 'report') {
        const sub = rest[0];
        if (sub === 'start') {
          const role = (rest[1] === 'support' ? 'support' : 'sales') as ReportRole;
          await startReportFlow(chat_id, user, role, message_id);
          return;
        }
        if (sub === 'sum') {
          if (!['admin', 'sales_manager'].includes(user.role ?? '')) {
            await answerCallback(cq.id, '🚫 دسترسی ندارید');
            return;
          }
          const period = (rest[1] === 'week' ? 'week' : rest[1] === 'month' ? 'month' : 'today') as 'today' | 'week' | 'month';
          await renderAdminSummary(chat_id, message_id, period);
          return;
        }
      }
    } catch (e: any) {
      console.error('callback error:', e, 'data:', data);
      try {
        await editMessage(chat_id, message_id, `❌ خطا: <code>${escapeHtml(String(e?.message ?? e))}</code>`,
          [[{ text: '🏠', callback_data: 'menu:home' }]]);
      } catch {}
    }
    return;
  }

  // Messages (including Telegram Business messages)
  const msg = update.message ?? update.edited_message ?? update.business_message ?? update.edited_business_message;
  if (!msg?.chat?.id) return;
  const chat_id = msg.chat.id;
  const business_connection_id: string | undefined = msg?.business_connection_id ?? update.business_message?.business_connection_id ?? update.edited_business_message?.business_connection_id;
  if (business_connection_id) await saveBusinessConnectionId(business_connection_id);
  const text: string = msg.text ?? '';

  // Personalized coach: refresh activity + capture coaching answers (best-effort)
  try {
    await supabase.from('enrollments')
      .update({ last_activity_at: new Date().toISOString(), inactivity_stage: 0 })
      .eq(chatIdColumn(), chat_id);
    if (text && text.trim()) {
      const { data: enrs } = await supabase.from('enrollments')
        .select('id').eq(chatIdColumn(), chat_id);
      const ids = (enrs ?? []).map((e: any) => e.id);
      if (ids.length) {
        const cutoff = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
        const { data: events } = await supabase.from('enrollment_followup_events')
          .select('id, enrollment_id, payload, user_replied_at, event_type, sent_at')
          .in('enrollment_id', ids)
          .eq('event_type', 'coaching_checkin')
          .is('user_replied_at', null)
          .gte('sent_at', cutoff)
          .order('sent_at', { ascending: false })
          .limit(1);
        const ev = events?.[0];
        if (ev) {
          await supabase.from('enrollment_followup_events').update({
            user_replied_at: new Date().toISOString(),
            reply_text: text.slice(0, 2000),
            payload: { ...(ev.payload ?? {}), answer: text.slice(0, 2000) },
          }).eq('id', ev.id);
          // Surface to CRM as a note
          try {
            await supabase.from('crm_notes').insert({
              enrollment_id: ev.enrollment_id,
              content: `پاسخ کوچینگ تلگرام:\nسوال: ${ev?.payload?.question ?? ''}\nپاسخ: ${text.slice(0, 2000)}`,
              type: 'coaching_reply',
            });
          } catch (e) { console.warn('crm_notes insert skipped', e); }
        }
      }
    }
  } catch (e) { console.warn('activity tracking skipped', e); }

  if (text === '/myid') {
    await sendMessage(chat_id, `🆔 Chat ID شما: <code>${chat_id}</code>`);
    return;
  }
  if (text === '/cancel') {
    await clearSession(chat_id);
  }

  const user = await resolveUser(chat_id);

  // Parse /start payload (deep link, e.g. /start enroll_<id>)
  const startMatch = text.match(/^\/start(?:\s+(\S+))?$/);
  const startPayload = startMatch?.[1] ?? null;
  console.log('📥 msg chat_id=', chat_id, 'text=', JSON.stringify(text), 'startPayload=', startPayload, 'user_linked=', !!user);

  // ===== Webinar registration deep-link with phone: /start wreg_<id-prefix>_<digits> =====
  if (startPayload?.startsWith('wreg_')) {
    const rest = startPayload.slice('wreg_'.length);
    const sep = rest.lastIndexOf('_');
    const wPrefix = sep > 0 ? rest.slice(0, sep) : rest;
    const digits = sep > 0 ? rest.slice(sep + 1).replace(/\D/g, '') : '';
    if (user) { await renderWebinar(chat_id, null, wPrefix, user, { hideMenu: true }); return; }
    if (digits.length >= 8) {
      await setSession(chat_id, null, 'awaiting_webinar_phone', { webinar_prefix: wPrefix });
      await handleWebinarGuestPhone(chat_id, '+' + digits);
      return;
    }
    await startWebinarGuest(chat_id, wPrefix);
    return;
  }

  // ===== Webinar registration deep-link: /start webinar_<id-prefix> =====
  if (startPayload?.startsWith('webinar_')) {
    const wPrefix = startPayload.slice('webinar_'.length);
    if (!user) { await startWebinarGuest(chat_id, wPrefix); return; }
    await renderWebinar(chat_id, null, wPrefix, user, { hideMenu: true });
    return;
  }


  // ===== Guest webinar registration states (work without bot login) =====
  {
    const gs = await getSession(chat_id);
    if (gs?.state?.startsWith('awaiting_webinar_') && text === '/cancel') {
      await clearSession(chat_id);
      await sendMessage(chat_id, '✅ لغو شد.', { removeKeyboard: true });
      return;
    }
    if (gs?.state === 'awaiting_webinar_phone' && (msg?.contact?.phone_number || text)) {
      await handleWebinarGuestPhone(chat_id, String(msg?.contact?.phone_number ?? text));
      return;
    }
    if (gs?.state === 'awaiting_webinar_name' && text) { await handleWebinarGuestName(chat_id, text); return; }
    if (gs?.state === 'awaiting_webinar_email' && text) { await handleWebinarGuestEmail(chat_id, text); return; }
  }

  // ===== Website login deep-link: /start login_<token> =====
  if (startPayload?.startsWith('login_')) {
    const loginToken = startPayload.slice('login_'.length);
    const { data: row } = await supabase
      .from('telegram_login_tokens')
      .select('token, expires_at')
      .eq('token', loginToken)
      .maybeSingle();
    if (!row) {
      await sendMessage(chat_id, '❌ این لینک ورود نامعتبر است. لطفاً از وب‌سایت لینک جدید بگیرید.');
      return;
    }
    if (new Date(row.expires_at) < new Date()) {
      await sendMessage(chat_id, '⏰ این لینک ورود منقضی شده. لطفاً از وب‌سایت دوباره تلاش کنید.');
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const tgUsername = msg?.from?.username ?? null;
    const fName = msg?.from?.first_name ?? null;
    await supabase
      .from('telegram_login_tokens')
      .update({
        telegram_chat_id: chat_id,
        channel: currentChannel(),
        telegram_username: tgUsername,
        first_name: fName,
        otp_code: otp,
        updated_at: new Date().toISOString(),
      })
      .eq('token', loginToken);
    await sendMessage(chat_id, [
      '🔐 <b>Academy login code / کد ورود به آکادمی</b>',
      '',
      `One-time code: <code>${otp}</code>`,
      '',
      'Enter this code on the website to finish signing in.',
      'Valid for 15 minutes.',
    ].join('\n'));
    // Ask the user to share their phone so registration can skip the second OTP.
    await tgCall('sendMessage', {
      chat_id,
      text: '📱 Optional: tap the button below to share your phone with the academy so registration is one-tap.',
      reply_markup: {
        keyboard: [[{ text: '📱 Share my phone', request_contact: true }]],
        resize_keyboard: true,
        one_time_keyboard: true,
      },
    });
    return;
  }

  // ===== Support activation deep-link: /start sact_<token> =====
  if (startPayload?.startsWith('chact_')) {
    const token = startPayload.slice('chact_'.length);
    const { data: act } = await supabase.from('challenge_activations').select('id, user_id, challenge_id, status').eq('token', token).maybeSingle();
    if (!act) { await sendMessage(chat_id, '❌ لینک فعال‌سازی چالش نامعتبر است. از صفحه چالش دوباره تلاش کنید.'); return; }
    const [{ data: ch }, { data: cu }] = await Promise.all([
      supabase.from('challenges').select('title, slug').eq('id', act.challenge_id).maybeSingle(),
      supabase.from('chat_users').select('name, first_name, full_name').eq('id', act.user_id).maybeSingle(),
    ]);
    try {
      await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
      await supabase.from('chat_users').update(chatIdPatch(chat_id)).eq('id', act.user_id);
    } catch (e) { console.warn('chact auto-login failed', e); }
    await supabase.from('challenge_activations').update({
      status: act.status === 'activated' ? 'activated' : 'opened_bot', telegram_chat_id: chat_id,
      opened_bot_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }).eq('id', act.id);
    const name = String((cu as any)?.first_name || (cu as any)?.full_name || (cu as any)?.name || 'دوست عزیز').trim().split(/\s+/)[0];
    const title = (ch as any)?.title || 'چالش';
    const prefill = `سلام، می‌خواهم پشتیبانی چالش «${title}» را فعال کنم.\nکد فعال‌سازی: CH-${token}`;
    const supportUrl = isBaleChannel()
      ? `https://ble.ir/rafieiacademy?text=${encodeURIComponent(prefill)}`
      : `https://t.me/rafieiacademy?text=${encodeURIComponent(prefill)}`;
    if (act.status === 'activated') {
      await tgCall('sendMessage', { chat_id, text: `✅ ${escapeHtml(name)} عزیز، پشتیبانی چالش «${escapeHtml(title)}» قبلاً فعال شده است.`, parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: '🎯 ادامه ثبت‌نام در چالش', url: `https://academy.rafiei.co/challenges/${(ch as any)?.slug}` }]] } });
      return;
    }
    await tgCall('sendMessage', {
      chat_id, parse_mode: 'HTML',
      text: `درود ${escapeHtml(name)} عزیز 🌱\n\nبرای فعال‌سازی پشتیبانی چالش «<b>${escapeHtml(title)}</b>» روی دکمه زیر بزن و در چت پشتیبانی فقط گزینه <b>ارسال</b> را بزن.\nبلافاصله پس از ارسال، پشتیبانی فعال می‌شود و لینک ادامه ثبت‌نام برایت ارسال می‌شود.`,
      reply_markup: { inline_keyboard: [[{ text: '🚀 فعال‌سازی پشتیبانی چالش', url: supportUrl }]] },
    });
    return;
  }

  // ===== Consultation notice deep-link: /start cons_<token> =====
  if (startPayload?.startsWith('cons_')) {
    const token = startPayload.slice('cons_'.length);
    const { data: link } = await supabase.from('consultation_telegram_links').select('id, user_id, status').eq('token', token).maybeSingle();
    if (!link) { await sendMessage(chat_id, '❌ لینک اتصال مشاوره نامعتبر است. از صفحه رزرو مشاوره دوباره تلاش کنید.'); return; }
    const { data: cu } = await supabase.from('chat_users').select('name, first_name, full_name').eq('id', link.user_id).maybeSingle();
    try {
      await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
      await supabase.from('chat_users').update(chatIdPatch(chat_id)).eq('id', link.user_id);
    } catch (e) { console.warn('cons auto-login failed', e); }
    const activated = link.status === 'activated';
    await supabase.from('consultation_telegram_links').update({
      status: activated ? 'activated' : 'opened_bot', opened_bot_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      ...(isBaleChannel() ? {} : { telegram_chat_id: chat_id }),
    }).eq('id', link.id);
    const name = String((cu as any)?.first_name || (cu as any)?.full_name || (cu as any)?.name || 'دوست عزیز').trim().split(/\s+/)[0];
    if (activated || isBaleChannel()) {
      await sendMessage(chat_id, `✅ ${escapeHtml(name)} عزیز، اطلاع‌رسانی مشاوره برای شما فعال است.\nتأیید مشاوره و لینک جلسه همین‌جا برایتان ارسال می‌شود.`);
      return;
    }
    await tgCall('sendMessage', {
      chat_id, parse_mode: 'HTML',
      text: `درود ${escapeHtml(name)} عزیز 🌱\n\nربات برای اطلاع‌رسانی مشاوره به حساب شما وصل شد ✅\n\nبرای اینکه تأیید مشاوره و لینک جلسه در چت شخصی پشتیبانی هم به دست شما برسد، روی دکمه زیر بزنید و در چت پشتیبانی فقط گزینه <b>ارسال</b> را بزنید.`,
      reply_markup: { inline_keyboard: [[{ text: '💬 فعال‌سازی چت پشتیبانی', url: `https://t.me/rafieiacademy?text=${encodeURIComponent(consultationLinkPrefill(token))}` }]] },
    });
    return;
  }

  if (startPayload?.startsWith('sact_')) {
    const token = startPayload.slice('sact_'.length);
    const { data: act } = await supabase
      .from('support_activations')
      .select('id, user_id, course_id, status, support_prefilled_link')
      .eq('activation_token', token)
      .maybeSingle();
    if (!act) {
      await sendMessage(chat_id, '❌ لینک فعال‌سازی نامعتبر است. لطفاً از داشبورد آکادمی دوباره تلاش کنید.');
      return;
    }
    // Load course + user for message rendering
    const [{ data: course }, { data: cu }] = await Promise.all([
      supabase.from('courses').select('title, telegram_bot_welcome_message, bale_activation_link, bale_bot_welcome_message, activation_extra_messages').eq('id', act.course_id).maybeSingle(),
      supabase.from('chat_users').select('name, first_name').eq('id', act.user_id).maybeSingle(),
    ]);
    const displayName = (cu as any)?.first_name || (cu as any)?.name || 'دوست عزیز';
    const courseTitle = (course as any)?.title || 'دوره';
    const defaultTpl = 'درود {{name}} عزیز 🌱\n\nبه آکادمی رفیعی خوش اومدی.\n\nبرای فعال‌سازی پشتیبانی دوره «{{course_title}}»، روی دکمه زیر بزن.\nبعد از باز شدن چت پشتیبانی، فقط گزینه Send / ارسال پیام رو بزن تا اطلاعاتت برای تیم پشتیبانی ارسال بشه.';
    const tpl = (isBaleChannel()
      ? ((course as any)?.bale_bot_welcome_message as string | null) || ((course as any)?.telegram_bot_welcome_message as string | null)
      : ((course as any)?.telegram_bot_welcome_message as string | null)) || defaultTpl;
    const welcome = tpl
      .replace(/\{\{name\}\}/g, escapeHtml(displayName))
      .replace(/\{\{course_title\}\}/g, escapeHtml(courseTitle));

    // Update status → opened_bot (do not downgrade if already further)
    const newStatus = ['clicked_support_button', 'pending_manual_confirmation', 'activated'].includes(act.status)
      ? act.status
      : 'opened_bot';
    await supabase.from('support_activations').update({
      status: newStatus,
      opened_bot_at: new Date().toISOString(),
      telegram_id: currentChannel() === 'telegram' ? chat_id : null,
      bale_chat_id: currentChannel() === 'bale' ? chat_id : null,
      activation_channel: currentChannel(),
      telegram_username: msg?.from?.username ?? null,
      telegram_first_name: msg?.from?.first_name ?? null,
      telegram_last_name: msg?.from?.last_name ?? null,
    }).eq('id', act.id);
    await supabase.from('support_activation_events').insert({
      support_activation_id: act.id,
      user_id: act.user_id,
      course_id: act.course_id,
      event_type: 'opened_bot',
      payload_json: { chat_id },
    });

    // Auto-login: link this telegram chat to the academy user account
    try {
      await supabase.from('chat_users').update(chatIdPatch(null)).eq(chatIdColumn(), chat_id);
      await supabase
        .from('chat_users')
        .update(chatIdPatch(chat_id))
        .eq('id', act.user_id);
    } catch (e) { console.warn('auto-login on sact_ failed', e); }

    const baleCustom = ((course as any)?.bale_activation_link || '').trim();
    let supportUrl = act.support_prefilled_link || 'https://t.me/rafieiacademy';
    if (isBaleChannel()) {
      const baseBale = (/ble\.ir/i.test(baleCustom) ? baleCustom : 'https://ble.ir/rafieiacademy').split('?')[0];
      let prefill = '';
      try { prefill = new URL(act.support_prefilled_link || '').searchParams.get('text') || ''; } catch { /* no prefill */ }
      supportUrl = prefill ? `${baseBale}?text=${encodeURIComponent(prefill)}` : baseBale;
    }
    await tgCall('sendMessage', {
      chat_id,
      text: welcome,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🚀 فعال‌سازی پشتیبانی دوره', url: supportUrl }],
          [{ text: '✅ پیام را ارسال کردم', callback_data: `sact:sent:${act.id}` }],
        ],
      },
    });
    await actSendExtras(course, 'welcome', { userChatId: chat_id, name: displayName, courseTitle });
    return;
  }

  // ===== Consultation notice activation (message sent to Telegram Business support) =====
  const consultationToken = consultationLinkToken(text);
  if (consultationToken) {
    const { data: link } = await supabase.from('consultation_telegram_links').select('id').eq('token', consultationToken).maybeSingle();
    if (link) {
      await supabase.from('consultation_telegram_links').update({
        status: 'activated', activated_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        ...(isBaleChannel() ? {} : { telegram_chat_id: chat_id }),
      }).eq('id', link.id);
      const payload: any = {
        chat_id, parse_mode: 'HTML',
        text: '✅ اطلاع‌رسانی مشاوره فعال شد.\n\nتأیید مشاوره و لینک جلسه همین‌جا برای شما ارسال می‌شود. حالا می‌توانید به صفحه رزرو مشاوره برگردید.',
      };
      if (business_connection_id) payload.business_connection_id = business_connection_id;
      const r: any = await tgCall('sendMessage', payload);
      if (!r?.ok && business_connection_id) console.warn('consultation activation business reply failed', r?.description);
      return;
    }
  }

  // ===== Challenge support activation (message sent to Telegram Business support) =====
  if (text && /CH-([a-f0-9]{16})/i.test(text)) {
    const token = text.match(/CH-([a-f0-9]{16})/i)![1].toLowerCase();
    const { data: act } = await supabase.from('challenge_activations').select('id, user_id, challenge_id, status').eq('token', token).maybeSingle();
    if (act) {
      const { data: ch } = await supabase.from('challenges').select('title, slug').eq('id', act.challenge_id).maybeSingle();
      await supabase.from('challenge_activations').update({
        status: 'activated', telegram_id: chat_id, activated_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq('id', act.id);
      const link = `https://academy.rafiei.co/challenges/${(ch as any)?.slug}`;
      const payload: any = {
        chat_id, parse_mode: 'HTML',
        text: `✅ پشتیبانی چالش «<b>${escapeHtml((ch as any)?.title || '')}</b>» فعال شد.\n\nحالا برگرد به صفحه چالش و فرم شروع را تکمیل کن تا درخواستت برای مربی ارسال شود.`,
        reply_markup: { inline_keyboard: [[{ text: '🎯 تکمیل فرم شروع چالش', url: link }]] },
      };
      if (business_connection_id) payload.business_connection_id = business_connection_id;
      const r: any = await tgCall('sendMessage', payload);
      if (!r?.ok && business_connection_id) console.warn('challenge activation business reply failed', r);
      return;
    }
  }

  // ===== Auto-detect webinar support-activation message (Telegram Business / support chat) =====
  if (text) {
    // Robust: match the token pattern anywhere (templates can be edited by admins),
    // then confirm a real webinar exists with that id prefix.
    const wMatch = text.match(/([a-f0-9]{8})\s*-\s*(\d{5,})/i);
    if (wMatch) {
      const wPrefixRaw = wMatch[1].toLowerCase();
      const targetChat = Number(wMatch[2]);
      const { data: allW } = await supabase.from('webinar_entries').select('*').limit(500);
      const w = (allW ?? []).find((x: any) => String(x.id).replace(/-/g, '').toLowerCase().startsWith(wPrefixRaw));
      console.log('🎥 webinar activation token detected:', wPrefixRaw, 'targetChat=', targetChat, 'matched=', !!w, 'business=', !!business_connection_id);
      if (w) {
      const defaultConfirmTpl = [
        '✅ پشتیبانی وبینار شما فعال شد',
        '',
        '🎥 {webinar_title}',
        '🗓 {date}',
        '',
        'از این پس می‌توانید سوالات خود را همینجا مطرح کنید.',
        'تیم پشتیبانی آکادمی رفیعی 🌱',
      ].join('\n');
      let targetUser: BotUser | null = null;
      try { targetUser = await resolveUser(targetChat); } catch { /* ignore */ }
      const confirmTpl = ((w as any)?.telegram_support_activated_message as string | null)?.trim() || defaultConfirmTpl;
      const confirm = escapeHtml(
        applyWebinarVars(confirmTpl, w, { name: targetUser?.name || '', phone: targetUser?.phone || '' }),
      ).replace(/^(.*)$/m, '<b>$1</b>');

      // Mark activated
      try {
        await supabase.from('webinar_support_activations').upsert({
          webinar_id: w.id,
          telegram_chat_id: targetChat,
          phone: targetUser?.phone ?? null,
          status: 'activated',
          activated_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'webinar_id,telegram_chat_id', ignoreDuplicates: false });
      } catch (e) { console.warn('webinar activation upsert failed', e); }

      const wButtons: { text: string; url: string }[][] = [];
      const customWButtons = Array.isArray((w as any)?.telegram_support_activation_buttons)
        ? ((w as any).telegram_support_activation_buttons as any[])
        : [];
      for (const b of customWButtons) {
        if (!b?.text) continue;
        // Special button type: auto-login into the webinar (no name/phone needed)
        if (b?.type === 'webinar_login' || String(b?.url || '').trim() === 'webinar_login') {
          const loginUrl = await buildWebinarLoginUrl(w, targetChat, targetUser);
          if (loginUrl) wButtons.push([{ text: String(b.text), url: loginUrl }]);
          continue;
        }
        if (b?.url) wButtons.push([{ text: String(b.text), url: String(b.url) }]);
      }



      // Reply in the chat the message came from (business chat / support group)
      const wMediaUrl = ((w as any)?.telegram_support_activated_media_url as string | null) || '';
      const wMediaType = ((w as any)?.telegram_support_activated_media_type as string | null) || null;
      // Inline keyboards work on business chats too; sendRichMessage falls back to links if rejected.
      const confirmForChat = confirm;

      // Reply in the chat the message came from (business chat / support group)
      try {
        const res = await sendRichMessage(chat_id, confirmForChat, {
          mediaUrl: wMediaUrl,
          mediaType: wMediaType,
          keyboard: wButtons.length ? (wButtons as any) : undefined,
          reply_to_message_id: msg.message_id,
          business_connection_id,
        });
        if (!res?.ok) {
          // Retry without the reply anchor (some business chats reject replies)
          await sendRichMessage(chat_id, confirmForChat, {
            mediaUrl: wMediaUrl,
            mediaType: wMediaType,
            keyboard: wButtons.length ? (wButtons as any) : undefined,
            business_connection_id,
          });
        }
      } catch (e) { console.warn('webinar support confirm reply failed', e); }



      // Also confirm in the user's private chat with the bot
      if (targetChat && targetChat !== chat_id) {
        try {
          await sendRichMessage(targetChat, confirm, {
            mediaUrl: wMediaUrl,
            mediaType: wMediaType,
            keyboard: wButtons.length ? (wButtons as any) : undefined,
          });
        } catch (e) { console.warn('webinar support confirm DM failed', e); }
      }
      return;
      }


    }
  }

  // ===== Auto-detect support-activation message anywhere (e.g. support group where bot is a member) =====

  if (text) {
    const tokenMatch = text.match(/(?:کد\s*فعال[‌\s]*سازی|activation[_\s-]*token|activation[_\s-]*code)\s*[:：]\s*([A-Za-z0-9]{10,64})/i);
    if (tokenMatch) {
      const rawToken = tokenMatch[1];
      // Short base62 tokens are case-sensitive; legacy hex tokens are stored lowercase.
      const candidates = Array.from(new Set([rawToken, rawToken.toLowerCase()]));
      const { data: actRows } = await supabase
        .from('support_activations')
        .select('id, user_id, course_id, status, telegram_id, clicked_support_button_at')
        .in('activation_token', candidates)
        .limit(1);
      const act = actRows?.[0] ?? null;
      if (act) {
        if (act.status !== 'activated') {
          await supabase.from('support_activations').update({
            status: 'activated',
            activated_at: new Date().toISOString(),
            clicked_support_button_at: (act as any).clicked_support_button_at ?? new Date().toISOString(),
          }).eq('id', act.id);
          await supabase.from('support_activation_events').insert({
            support_activation_id: act.id,
            user_id: act.user_id,
            course_id: act.course_id,
            event_type: 'auto_activated_in_support_chat',
            payload_json: { detected_in_chat: chat_id, chat_type: msg?.chat?.type ?? null },
          });
        } else {
          await supabase.from('support_activation_events').insert({
            support_activation_id: act.id,
            user_id: act.user_id,
            course_id: act.course_id,
            event_type: 'reactivated_in_support_chat',
            payload_json: { detected_in_chat: chat_id, chat_type: msg?.chat?.type ?? null },
          });
        }

        const targetChat = (act as any).telegram_id;
        if (targetChat) {
          const [{ data: course }, { data: cu }] = await Promise.all([
            supabase.from('courses').select('title, telegram_bot_activated_enabled, telegram_bot_activated_message, telegram_bot_activated_media_url, telegram_bot_activated_media_type, telegram_bot_activated_media_items, telegram_bot_activated_delay_minutes, activation_extra_messages, telegram_bot_activation_buttons, telegram_channel_link, redirect_url, support_link, slug').eq('id', act.course_id).maybeSingle(),
            supabase.from('chat_users').select('name, first_name, email').eq('id', act.user_id).maybeSingle(),
          ]);
          const displayName = (cu as any)?.first_name || (cu as any)?.name || 'دوست عزیز';
          const courseTitle = (course as any)?.title || 'دوره';
          const userEmail: string | null = (cu as any)?.email ?? null;
          const defaultTpl = [
            'درود بر شما {{name}} 🌱',
            'پشتیبانی اختصاصی شما با موفقیت فعال شد ✅',
            '',
            'دسترسی به دوره «{{course_title}}» از دکمه‌های زیر برای شما فعال است.',
            '',
            'با آرزوی موفقیت',
            'تیم پشتیبانی آکادمی رفیعی',
          ].join('\n');
          const tpl = ((course as any)?.telegram_bot_activated_message as string | null) || defaultTpl;
          const welcome = tpl
            .replace(/\{\{name\}\}/g, escapeHtml(displayName))
            .replace(/\{\{course_title\}\}/g, escapeHtml(courseTitle));

          const buttons: { text: string; url: string }[][] = [];
          const slug = (course as any)?.slug;
          const ssoOpts = { courseSlug: slug ?? null };
          const accessUrl = (course as any)?.redirect_url || (slug ? `https://academy.rafiei.co/access?course=${slug}` : null);
          if (accessUrl) buttons.push([{ text: '🚀 شروع و دسترسی به دوره', url: await wrapWithSso(accessUrl, userEmail, ssoOpts) }]);
          const channel = (course as any)?.telegram_channel_link;
          if (channel) buttons.push([{ text: '📢 کانال دوره', url: await wrapWithSso(channel, userEmail, ssoOpts) }]);
          const support = (course as any)?.support_link;
          if (support) buttons.push([{ text: '💬 ارتباط با پشتیبان', url: await wrapWithSso(support, userEmail, ssoOpts) }]);
          const customButtons = Array.isArray((course as any)?.telegram_bot_activation_buttons)
            ? ((course as any).telegram_bot_activation_buttons as any[])
            : [];
          for (const b of customButtons) {
            if (b?.text && b?.url) buttons.push([{ text: String(b.text), url: await wrapWithSso(String(b.url), userEmail, ssoOpts) }]);
          }

          const activatedMsgEnabled = (course as any)?.telegram_bot_activated_enabled !== false;

          // Send welcome DM to the user's private chat with bot (if known)
          if (targetChat) {
            if (activatedMsgEnabled) {
              try {
                await actSendOrQueue({
                  chatId: targetChat,
                  text: welcome,
                  mediaItems: (course as any)?.telegram_bot_activated_media_items,
                  mediaUrl: (course as any)?.telegram_bot_activated_media_url,
                  mediaType: (course as any)?.telegram_bot_activated_media_type,
                  keyboard: buttons.length ? (buttons as any) : undefined,
                  delayMinutes: (course as any)?.telegram_bot_activated_delay_minutes,
                  source: 'course_activated_main',
                });
              } catch (e) { console.warn('activated welcome DM failed', e); }
            }

            // Follow up with the /start menu so the user can access bot features
            try {
              const linkedUser = await resolveUser(targetChat);
              await sendMessage(targetChat, await renderWelcome(targetChat, linkedUser), { keyboard: await buildStartKeyboard(linkedUser) });
            } catch (e) { console.warn('post-activation start menu failed', e); }
          }

          // Reply in the chat where the activation message was sent (business/support group)
          if (activatedMsgEnabled && (business_connection_id || (msg?.chat?.type && msg.chat.type !== 'private'))) {
            try {
              const delayMin = Number((course as any)?.telegram_bot_activated_delay_minutes) || 0;
              await actSendOrQueue({
                chatId: chat_id,
                text: welcome,
                mediaItems: (course as any)?.telegram_bot_activated_media_items,
                mediaUrl: (course as any)?.telegram_bot_activated_media_url,
                mediaType: (course as any)?.telegram_bot_activated_media_type,
                replyTo: delayMin > 0 ? undefined : msg.message_id,
                keyboard: buttons.length ? (buttons as any) : undefined,
                businessConnectionId: business_connection_id,
                delayMinutes: delayMin,
                source: 'course_activated_main_business',
              });

            } catch (e) { console.warn('activated welcome reply failed', e); }
          }

          await actSendExtras(course, 'activated', {
            userChatId: targetChat,
            name: displayName,
            courseTitle,
            bcid: business_connection_id ?? null,
          });

          // Gamification welcome goes AFTER the activation welcome messages
          await gamificationWelcomeAfterActivation(act.user_id, act.course_id);
        }

        return;
      }
    }
  }






  // ===== Contact share =====
  if (msg?.contact?.phone_number) {
    const rawPhone = String(msg.contact.phone_number).replace(/\s|-/g, '');
    // 1) Prefer a pending web-login token if one exists (login deep-link flow)
    const { data: tokRow } = await supabase
      .from('telegram_login_tokens')
      .select('token, expires_at')
      .eq('telegram_chat_id', chat_id)
      .eq('channel', currentChannel())
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (tokRow && new Date(tokRow.expires_at) > new Date()) {
      const normalized = rawPhone.startsWith('+') ? rawPhone : `+${rawPhone}`;
      const countryCode = normalized.startsWith('+98') ? '+98'
        : normalized.startsWith('+1') ? '+1'
        : normalized.startsWith('+44') ? '+44'
        : normalized.startsWith('+49') ? '+49'
        : `+${normalized.slice(1, 3)}`;
      await supabase.from('telegram_login_tokens').update({
        pending_phone: normalized,
        pending_country_code: countryCode,
        phone_verified: true,
        updated_at: new Date().toISOString(),
      }).eq('token', tokRow.token);
      await tgCall('sendMessage', {
        chat_id,
        text: '✅ Phone shared. You can finish on the website now.',
        reply_markup: { remove_keyboard: true },
      });
      return;
    }
    // 2) Otherwise treat as direct bot-login via shared phone
    await handleContactLogin(chat_id, rawPhone);
    return;
  }


  // Unlinked user flow
  if (!user) {
    const session = await getSession(chat_id);
    if (text === '/cancel' || startMatch) {
      await clearSession(chat_id);
      // Save pending enrollment so it survives login/signup
      if (startPayload?.startsWith('enroll_')) {
        const enrollment_id = startPayload.slice('enroll_'.length);
        await setSession(chat_id, null, null, { pending_enroll: enrollment_id });
        await sendMessage(chat_id,
          `🎓 برای فعال‌سازی پیگیری دوره، ابتدا با شماره موبایلی که با آن ثبت‌نام کرده‌اید وارد شوید.`,
          { keyboard: [[{ text: '🔐 ورود با شماره موبایل', callback_data: 'login:start' }]] });
        return;
      }
      const kbd = await buildStartKeyboard(null, chat_id);
      await sendMessage(chat_id, await renderWelcome(chat_id, null), { keyboard: kbd });
      return;
    }
    if (session?.state === 'awaiting_phone' && text) { await handlePhoneInput(chat_id, text); return; }
    if (session?.state === 'awaiting_otp' && text) { await handleOtpInput(chat_id, text); return; }
    if (session?.state === 'awaiting_signup_otp' && text) { await handleSignupOtpInput(chat_id, text); return; }
    if (session?.state === 'awaiting_signup_first_name' && text) { await handleSignupFirstName(chat_id, text); return; }
    if (session?.state === 'awaiting_signup_last_name' && text) { await handleSignupLastName(chat_id, text); return; }
    if (session?.state === 'awaiting_signup_email' && text) { await handleSignupEmail(chat_id, text); return; }
    if (session?.state === 'awaiting_form_field') { await handleFormMessage(chat_id, null, msg, session); return; }
    if (session?.state === 'ai_chat') { await handleAiChat(chat_id, null, msg, session); return; }
    if (session?.state === 'sales_chat') { await handleSalesChat(chat_id, msg, session); return; }
    const kbd = await buildStartKeyboard(null, chat_id);
    await sendMessage(chat_id, 'برای ورود /start را بزنید.', { keyboard: kbd });
    return;
  }

  if (startMatch) {
    await clearSession(chat_id);
    if (startPayload?.startsWith('enroll_')) {
      const enrollment_id = startPayload.slice('enroll_'.length);
      await tryLinkEnrollment(chat_id, enrollment_id, user);
      return;
    }
    const kbd = await buildStartKeyboard(user);
    await sendMessage(chat_id, await renderWelcome(chat_id, user), { keyboard: kbd });
    return;
  }

  if (text === '/cancel') {
    await clearSession(chat_id);
    await sendMessage(chat_id, '✅ لغو شد.', { keyboard: await buildStartKeyboard(user, chat_id) });
    return;
  }
  if (text === '/help') {
    await sendMessage(chat_id, `<b>دستورات:</b>\n/start — منوی اصلی\n/cancel — لغو\n/myid — Chat ID\n/help — راهنما`);
    return;
  }

  const session = await getSession(chat_id);
  if (session?.state === 'awaiting_challenge_reject' && text) {
    const pid = String(session.context?.participant_id ?? '');
    const coach = await chalCoachCheck(chat_id, pid);
    await clearSession(chat_id);
    if (!coach) { await sendMessage(chat_id, '⛔ دسترسی ندارید.'); return; }
    const r = await chalReview(pid, 'reject', text, coach);
    await sendMessage(chat_id, r.ok ? '❌ درخواست رد شد و دلیل برای دانشجو ارسال شد.' : `⚠️ ${(r as any).error}`);
    return;
  }
  if (session?.state === 'awaiting_form_field') {
    await handleFormMessage(chat_id, user.id, msg, session);
    return;
  }
  if (session?.state === 'ai_chat') {
    await handleAiChat(chat_id, user, msg, session);
    return;
  }
  if (session?.state === 'sales_chat') {
    await handleSalesChat(chat_id, msg, session);
    return;
  }

  if (session?.state === 'awaiting_followup_time' && text) {
    await handleFollowupTimeInput(chat_id, text, user);
    return;
  }

  if (session?.state === 'awaiting_report_field' && text) {
    await handleReportFieldInput(chat_id, user, text, session);
    return;
  }


  if (session?.state === 'awaiting_note' && text) {
    const enrollment_id = session.context.enrollment_id;
    const { data: enr } = await supabase.from('enrollments').select('phone, course_id').eq('id', enrollment_id).maybeSingle();
    if (enr) {
      const { data: chatUser } = await supabase.from('chat_users').select('id').eq('phone', enr.phone).maybeSingle();
      if (chatUser) {
        await supabase.from('crm_notes').insert({
          user_id: chatUser.id, type: 'note', content: text,
          course_id: enr.course_id, created_by: String(user.id),
        });
        await clearSession(chat_id);
        await sendMessage(chat_id, '✅ یادداشت ثبت شد.',
          { keyboard: [[{ text: '⬅️ بازگشت به لید', callback_data: `lead:view:${enrollment_id}` }]] });
        return;
      }
    }
    await clearSession(chat_id);
    await sendMessage(chat_id, '❌ خطا در ثبت یادداشت.');
    return;
  }

  if (session?.state === 'awaiting_link_phone' && text && user.role === 'admin') {
    const parts = text.trim().split(/\s+/);
    if (parts.length !== 2 || !/^\d+$/.test(parts[1])) {
      await sendMessage(chat_id, '❌ فرمت اشتباه. مثال: <code>09120000000 123456789</code>');
      return;
    }
    const phoneInput = parts[0].replace(/^0/, '');
    const linkChatId = parseInt(parts[1]);
    const { data: u } = await supabase.from('chat_users').select('id, name').eq('phone', phoneInput).maybeSingle();
    if (!u) { await sendMessage(chat_id, '❌ کاربری با این شماره یافت نشد.'); return; }
    const { error } = await supabase.from('chat_users')
      .update(chatIdPatch(linkChatId))
      .eq('id', u.id);
    await clearSession(chat_id);
    if (error) await sendMessage(chat_id, `❌ خطا: ${error.message}`);
    else await sendMessage(chat_id, `✅ <b>${escapeHtml(u.name)}</b> به Chat ID <code>${linkChatId}</code> لینک شد.`,
      { keyboard: await mainMenu(user) });
    return;
  }

  if (session?.state === 'awaiting_broadcast' && text && user.role === 'admin') {
    await setSession(chat_id, user.id, 'broadcast_confirm', { ...(session.context ?? {}), broadcast_text: text, broadcast_buttons: [] });
    await showBroadcastPreview(chat_id, user, text, []);
    return;
  }

  if (session?.state === 'broadcast_confirm' && text && user.role === 'admin') {
    const bText = session.context?.broadcast_text ?? '';
    const parsed = parseBroadcastButtons(text);
    if (!parsed.length) {
      await sendMessage(chat_id, '❌ فرمت دکمه نامعتبر است.\nهر خط باید به این شکل باشد:\n<code>عنوان دکمه | https://example.com</code>');
      return;
    }
    await setSession(chat_id, user.id, 'broadcast_confirm', { ...(session.context ?? {}), broadcast_buttons: parsed });
    await showBroadcastPreview(chat_id, user, bText, parsed);
    return;
  }


  // Only send the fallback hint in private 1:1 chats with actual text input,
  // and skip edited messages / business messages / group or channel chats.
  const isPrivate = msg?.chat?.type === 'private';
  const isEdited = !!(update.edited_message || update.edited_business_message);
  const isBusiness = !!business_connection_id;
  if (session?.state?.startsWith('social:') && (user.role === 'admin' || user.role === 'social_admin')) {
    await handleSocialMessage(chat_id, user, msg, session, text);
    return;
  }

  if (isPrivate && !isEdited && !isBusiness && text && text.trim().length > 0) {
    await sendMessage(chat_id, 'برای مشاهده منو /start را ارسال کنید.');
  }

}

// ============ Social Admin: post creation via Telegram ============

async function uploadSocialMediaFile(user_id: number, file_id: string, kind: 'photo' | 'video' | 'document'): Promise<{ url: string; mime: string } | null> {
  const f = await downloadFile(file_id);
  if (!f) return null;
  const mimeExt: Record<string, string> = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp',
    'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm',
  };
  const fallbackExt = kind === 'video' ? 'mp4' : 'jpg';
  const ext = (f.ext && ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'webm', 'm4v'].includes(f.ext))
    ? f.ext
    : (mimeExt[f.mime.split(';')[0]] || fallbackExt);
  const path = `telegram/${user_id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('social-media').upload(path, f.bytes, {
    contentType: f.mime, upsert: true,
  });
  if (error) { console.error('social upload error:', error); return null; }
  const { data, error: sErr } = await supabase.storage.from('social-media').createSignedUrl(path, 60 * 60 * 24 * 30);
  if (sErr || !data?.signedUrl) { console.error('signed url error:', sErr); return null; }
  return { url: data.signedUrl, mime: f.mime };
}

async function listSocialAccountsForUser(user: BotUser): Promise<Array<{ id: string; label: string }>> {
  const { data, error } = await supabase
    .from('social_accounts')
    .select('id, username, provider, novinhub_account_id')
    .eq('is_active', true)
    .limit(50);
  if (error) console.error('listSocialAccountsForUser error:', error);
  return (data ?? []).map((a: any) => ({
    id: a.id,
    label: `${a.provider === 'instagram' ? '📷' : '🌐'} @${a.username ?? a.novinhub_account_id ?? a.id.slice(0, 6)}`,
  }));
}

async function showSocialMenu(chat_id: number, message_id: number, user: BotUser) {
  const accounts = await listSocialAccountsForUser(user);
  const rows: InlineKeyboard = [];
  if (accounts.length === 0) {
    rows.push([{ text: '⚠️ اکانتی متصل نیست', callback_data: 'social:menu' }]);
  } else {
    rows.push([{ text: '➕ پست جدید', callback_data: 'social:new' }]);
    rows.push([{ text: '📅 پست‌های زمان‌بندی‌شده', callback_data: 'social:sched' }]);
  }
  rows.push([{ text: '🏠 منوی اصلی', callback_data: 'menu:home' }]);
  const accList = accounts.length
    ? accounts.map(a => `• ${a.label}`).join('\n')
    : 'هیچ اکانت فعالی یافت نشد. ابتدا از پنل «Social CRM» یک اکانت متصل کنید.';
  await editMessage(chat_id, message_id,
    `📱 <b>مدیریت شبکه‌های اجتماعی</b>\n\nاکانت‌های شما:\n${accList}`, rows);
}

async function showSocialAccountPicker(chat_id: number, message_id: number, user: BotUser) {
  const accounts = await listSocialAccountsForUser(user);
  if (accounts.length === 0) {
    await editMessage(chat_id, message_id, '❌ اکانتی برای انتشار یافت نشد.',
      [[{ text: '⬅️ بازگشت', callback_data: 'social:menu' }]]);
    return;
  }
  const rows: InlineKeyboard = accounts.map(a => [{ text: a.label, callback_data: `social:pick:${a.id}` }]);
  rows.push([{ text: '⬅️ بازگشت', callback_data: 'social:menu' }]);
  await editMessage(chat_id, message_id, '📤 یک اکانت را برای انتشار انتخاب کنید:', rows);
}

async function startSocialPost(chat_id: number, message_id: number, user: BotUser, account_id: string) {
  await setSession(chat_id, user.id, 'social:awaiting_media', { account_id, media: [] });
  await editMessage(chat_id, message_id,
    [
      '🖼 <b>ارسال رسانه</b>',
      '',
      'یک یا چند عکس/ویدیو ارسال کنید (برای کاروسل چند فایل بفرستید — آلبوم تلگرام هم پشتیبانی می‌شود).',
      'پس از اتمام، دکمه «✅ پایان رسانه» را بزنید.',
      'برای پست فقط-متنی، مستقیم دکمه پایان را بزنید.',
      '',
      '/cancel برای انصراف',
    ].join('\n'),
    [
      [{ text: '✅ پایان رسانه — ادامه', callback_data: 'social:done_media' }],
      [{ text: '❌ انصراف', callback_data: 'social:menu' }],
    ]);
}

async function showPostTypeStep(chat_id: number, mediaCount = 0) {
  const rows: InlineKeyboard = [
    [{ text: '📸 پست عادی', callback_data: 'social:type:post' }],
  ];
  if (mediaCount > 1) {
    rows.push([{ text: '🖼 کاروسل (چند تصویری)', callback_data: 'social:type:carousel' }]);
  }
  rows.push([{ text: '🎞 ریلز', callback_data: 'social:type:reel' }]);
  rows.push([{ text: '📱 استوری', callback_data: 'social:type:story' }]);
  rows.push([{ text: '❌ انصراف', callback_data: 'social:menu' }]);
  await sendMessage(chat_id, `🎬 <b>نوع پست</b> را انتخاب کنید:\n<i>${mediaCount} فایل رسانه ذخیره شده</i>`, { keyboard: rows });
}

async function showCoverStep(chat_id: number) {
  await sendMessage(chat_id,
    '🖼 <b>کاور ویدیو/ریلز</b> (اختیاری)\n\nیک عکس به‌عنوان کاور ارسال کنید یا «-» بفرستید تا رد شود.',
    { keyboard: [
      [{ text: '⏭ رد کردن کاور', callback_data: 'social:cover:skip' }],
      [{ text: '❌ انصراف', callback_data: 'social:menu' }],
    ] });
}

async function showCollabStep(chat_id: number) {
  await sendMessage(chat_id,
    '🤝 <b>همکاری (کولب)</b> (اختیاری)\n\nنام کاربری اینستاگرام افراد را جدا با کاما بفرستید (مثلاً <code>user1, user2</code>)، یا «-» برای رد کردن.',
    { keyboard: [
      [{ text: '⏭ بدون همکاری', callback_data: 'social:collab:skip' }],
      [{ text: '❌ انصراف', callback_data: 'social:menu' }],
    ] });
}

async function showScheduleStep(chat_id: number, user: BotUser) {
  await sendMessage(chat_id,
    [
      '⏰ <b>زمان انتشار</b>',
      '',
      'یکی از موارد را انتخاب کنید یا زمان را به فرمت زیر ارسال کنید:',
      '<code>YYYY-MM-DD HH:MM</code> (به وقت تهران)',
      'یا نسبی: <code>+30m</code> ، <code>+2h</code> ، <code>+1d</code>',
    ].join('\n'),
    { keyboard: [
      [{ text: '🚀 انتشار فوری', callback_data: 'social:pub:now' }],
      [{ text: '❌ انصراف', callback_data: 'social:menu' }],
    ] });
}

function parseScheduleInput(input: string): Date | null {
  const t = input.trim();
  const rel = t.match(/^\+(\d+)\s*(m|h|d)$/i);
  if (rel) {
    const n = parseInt(rel[1]);
    const unit = rel[2].toLowerCase();
    const ms = unit === 'm' ? n * 60000 : unit === 'h' ? n * 3600000 : n * 86400000;
    return new Date(Date.now() + ms);
  }
  const abs = t.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  if (abs) {
    const [_, y, mo, d, h, mi] = abs;
    const utcMs = Date.UTC(+y, +mo - 1, +d, +h, +mi) - (3 * 60 + 30) * 60000;
    return new Date(utcMs);
  }
  return null;
}

async function publishOrSchedule(chat_id: number, user: BotUser, ctx: any, scheduledAt: Date | null) {
  const account_id: string = ctx.account_id;
  const media: Array<{ url: string; mime: string }> = ctx.media ?? [];
  const caption: string = ctx.caption ?? '';
  const post_type: string = ctx.post_type || 'post';
  const cover_url: string | null = ctx.cover_url ?? null;
  const collaborators: string[] = Array.isArray(ctx.collaborators) ? ctx.collaborators : [];
  const media_urls = media.map(m => m.url);
  const media_type = media.length === 0 ? 'text' : (media[0].mime.startsWith('video') ? 'video' : 'image');

  const payload: any = {
    account_id,
    caption,
    media_urls,
    post_type,
    status: 'scheduled',
    scheduled_at: scheduledAt ? scheduledAt.toISOString() : new Date().toISOString(),
    meta: {
      source: 'telegram_bot',
      created_by_chat_user_id: user.id,
      created_by_name: user.name,
      media_type,
      cover_url,
      collaborators,
    },
  };

  const { data, error } = await supabase.from('social_scheduled_posts').insert(payload).select('id').maybeSingle();
  await clearSession(chat_id);
  if (error) {
    await sendMessage(chat_id, `❌ خطا در ثبت پست: <code>${escapeHtml(error.message)}</code>`,
      { keyboard: [[{ text: '⬅️ بازگشت', callback_data: 'social:menu' }]] });
    return;
  }

  if (!scheduledAt) {
    try {
      await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/social-publish-cron`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        },
        body: JSON.stringify({ scheduled_post_id: data?.id, publish_now: true }),
      });
    } catch (e) { console.warn('publish trigger failed', e); }
    await sendMessage(chat_id, '✅ پست برای انتشار فوری ارسال شد.',
      { keyboard: [[{ text: '⬅️ منوی سوشال', callback_data: 'social:menu' }]] });
  } else {
    const tehran = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'short' }).format(scheduledAt);
    await sendMessage(chat_id, `✅ پست زمان‌بندی شد برای <b>${tehran}</b>`,
      { keyboard: [[{ text: '⬅️ منوی سوشال', callback_data: 'social:menu' }]] });
  }
}

async function listScheduledPosts(chat_id: number, message_id: number) {
  const { data } = await supabase
    .from('social_scheduled_posts')
    .select('id, caption, status, scheduled_at, media_type')
    .in('status', ['scheduled', 'pending_publish'])
    .order('scheduled_at', { ascending: true })
    .limit(10);
  const rows = (data ?? []).map((p: any) => {
    const t = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'short' }).format(new Date(p.scheduled_at));
    const short = (p.caption ?? '').slice(0, 40);
    return `• [${p.status}] ${t} — ${escapeHtml(short)}`;
  }).join('\n') || '— چیزی یافت نشد —';
  await editMessage(chat_id, message_id, `📅 <b>پست‌های زمان‌بندی‌شده</b>\n\n${rows}`,
    [[{ text: '⬅️ بازگشت', callback_data: 'social:menu' }]]);
}

async function handleSocialCallback(chat_id: number, message_id: number, user: BotUser, rest: string[]) {
  const sub = rest[0];
  if (!sub || sub === 'menu') { await showSocialMenu(chat_id, message_id, user); return; }
  if (sub === 'new') { await showSocialAccountPicker(chat_id, message_id, user); return; }
  if (sub === 'sched') { await listScheduledPosts(chat_id, message_id); return; }
  if (sub === 'pick') { await startSocialPost(chat_id, message_id, user, rest[1]); return; }
  if (sub === 'done_media') {
    const s = await getSession(chat_id);
    if (!s || s.state !== 'social:awaiting_media') { await showSocialMenu(chat_id, message_id, user); return; }
    const mediaCount = Array.isArray(s.context?.media) ? s.context.media.length : 0;
    await setSession(chat_id, user.id, 'social:awaiting_type', s.context);
    await showPostTypeStep(chat_id, mediaCount);
    return;
  }
  if (sub === 'type') {
    const s = await getSession(chat_id);
    if (!s || s.state !== 'social:awaiting_type') { await showSocialMenu(chat_id, message_id, user); return; }
    const post_type = rest[1] || 'post';
    await setSession(chat_id, user.id, 'social:awaiting_caption', { ...s.context, post_type });
    await sendMessage(chat_id,
      `✍️ کپشن پست را ارسال کنید.\n\nبرای پست بدون کپشن، «-» بفرستید.\n/cancel برای انصراف`,
      { keyboard: [[{ text: '❌ انصراف', callback_data: 'social:menu' }]] });
    return;
  }
  if (sub === 'cover' && rest[1] === 'skip') {
    const s = await getSession(chat_id);
    if (!s || s.state !== 'social:awaiting_cover') return;
    await setSession(chat_id, user.id, 'social:awaiting_collabs', { ...s.context, cover_url: null });
    await showCollabStep(chat_id);
    return;
  }
  if (sub === 'collab' && rest[1] === 'skip') {
    const s = await getSession(chat_id);
    if (!s || s.state !== 'social:awaiting_collabs') return;
    await setSession(chat_id, user.id, 'social:awaiting_schedule', { ...s.context, collaborators: [] });
    await showScheduleStep(chat_id, user);
    return;
  }
  if (sub === 'pub' && rest[1] === 'now') {
    const s = await getSession(chat_id);
    if (!s || s.state !== 'social:awaiting_schedule') { await showSocialMenu(chat_id, message_id, user); return; }
    await editMessage(chat_id, message_id, '🚀 در حال ارسال...', []);
    await publishOrSchedule(chat_id, user, s.context, null);
    return;
  }
}

async function handleSocialMessage(chat_id: number, user: BotUser, msg: any, session: any, text: string) {
  if (text === '/cancel') {
    await clearSession(chat_id);
    await sendMessage(chat_id, '❌ عملیات لغو شد.', { keyboard: [[{ text: '📱 منوی سوشال', callback_data: 'social:menu' }]] });
    return;
  }

  if (session.state === 'social:awaiting_media') {
    // Accept photo, video, or document
    let fileId: string | null = null;
    let kind: 'photo' | 'video' | 'document' = 'photo';
    if (msg.photo && Array.isArray(msg.photo) && msg.photo.length > 0) {
      fileId = msg.photo[msg.photo.length - 1].file_id;
      kind = 'photo';
    } else if (msg.video?.file_id) {
      fileId = msg.video.file_id;
      kind = 'video';
    } else if (msg.document?.file_id) {
      fileId = msg.document.file_id;
      kind = 'document';
    }
    if (!fileId) {
      await sendMessage(chat_id, 'لطفاً یک عکس یا ویدیو ارسال کنید، یا دکمه «پایان رسانه» را بزنید.');
      return;
    }
    const uploaded = await uploadSocialMediaFile(user.id, fileId, kind);
    if (!uploaded) {
      await sendMessage(chat_id, '❌ خطا در آپلود فایل. دوباره تلاش کنید.');
      return;
    }
    // Atomic append to session context so parallel album updates don't overwrite each other
    // (the SQL helper is keyed by chat_id only, so it is used for Telegram sessions)
    const appendErr = currentChannel() === 'telegram'
      ? (await supabase.rpc('tg_append_session_media', { p_chat_id: chat_id, p_media: [uploaded] })).error
      : { message: 'non-telegram channel' };
    if (appendErr) {
      // Fallback to non-atomic write
      const media = [...(session.context.media ?? []), uploaded];
      await setSession(chat_id, user.id, 'social:awaiting_media', { ...session.context, media });
    }
    // For album (media_group_id), only send one confirmation per group to avoid spam
    const groupId = msg.media_group_id ? String(msg.media_group_id) : null;
    const fresh = await getSession(chat_id);
    const count = Array.isArray(fresh?.context?.media) ? fresh!.context.media.length : 0;
    const lastAckedGroup = fresh?.context?.last_acked_group ?? null;
    if (!groupId || lastAckedGroup !== groupId) {
      if (groupId) {
        await setSession(chat_id, user.id, 'social:awaiting_media', { ...(fresh?.context ?? {}), last_acked_group: groupId });
      }
      await sendMessage(chat_id, `✅ رسانه ذخیره شد (${count} فایل). می‌توانید ادامه دهید یا پایان بزنید.`,
        { keyboard: [
          [{ text: '✅ پایان رسانه — ادامه', callback_data: 'social:done_media' }],
          [{ text: '❌ انصراف', callback_data: 'social:menu' }],
        ] });
    }
    return;
  }

  if (session.state === 'social:awaiting_caption' && text) {
    const caption = text === '-' ? '' : text;
    const ctx = { ...session.context, caption };
    const post_type = ctx.post_type || 'post';
    const hasVideo = Array.isArray(ctx.media) && ctx.media.some((m: any) => m.mime?.startsWith('video'));
    // Cover only meaningful for video/reel
    if (post_type === 'reel' || hasVideo) {
      await setSession(chat_id, user.id, 'social:awaiting_cover', ctx);
      await showCoverStep(chat_id);
    } else {
      await setSession(chat_id, user.id, 'social:awaiting_collabs', { ...ctx, cover_url: null });
      await showCollabStep(chat_id);
    }
    return;
  }

  if (session.state === 'social:awaiting_cover') {
    if (text === '-') {
      await setSession(chat_id, user.id, 'social:awaiting_collabs', { ...session.context, cover_url: null });
      await showCollabStep(chat_id);
      return;
    }
    let fileId: string | null = null;
    if (msg.photo && Array.isArray(msg.photo) && msg.photo.length > 0) {
      fileId = msg.photo[msg.photo.length - 1].file_id;
    } else if (msg.document?.file_id && (msg.document.mime_type || '').startsWith('image/')) {
      fileId = msg.document.file_id;
    }
    if (!fileId) {
      await sendMessage(chat_id, 'لطفاً یک عکس به‌عنوان کاور بفرستید یا «-» برای رد کردن.');
      return;
    }
    const uploaded = await uploadSocialMediaFile(user.id, fileId, 'photo');
    if (!uploaded) {
      await sendMessage(chat_id, '❌ خطا در آپلود کاور.');
      return;
    }
    await setSession(chat_id, user.id, 'social:awaiting_collabs', { ...session.context, cover_url: uploaded.url });
    await sendMessage(chat_id, '✅ کاور ذخیره شد.');
    await showCollabStep(chat_id);
    return;
  }

  if (session.state === 'social:awaiting_collabs' && text) {
    const collaborators = text === '-'
      ? []
      : text.split(/[,،\s]+/).map(s => s.trim().replace(/^@/, '')).filter(Boolean);
    await setSession(chat_id, user.id, 'social:awaiting_schedule', { ...session.context, collaborators });
    await showScheduleStep(chat_id, user);
    return;
  }

  if (session.state === 'social:awaiting_schedule' && text) {
    const when = parseScheduleInput(text);
    if (!when) {
      await sendMessage(chat_id, '❌ فرمت زمان اشتباه است. مثال: <code>2026-08-01 14:30</code> یا <code>+2h</code>');
      return;
    }
    if (when.getTime() < Date.now() - 60000) {
      await sendMessage(chat_id, '❌ زمان انتخابی در گذشته است.');
      return;
    }
    await publishOrSchedule(chat_id, user, session.context, when);
    return;
  }
}

// ============ Shared HTTP entry (Telegram + Bale) ============
export { handleUpdate, corsHeaders, WEBHOOK_SECRET };

/**
 * One bot brain, two messengers. Every webhook function calls this with its
 * own channel; the whole update is processed inside that channel context.
 */
export function serveBotWebhook(channel: Channel, opts: { secret?: string } = {}) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

    const expected = opts.secret ?? (channel === 'telegram' ? WEBHOOK_SECRET : '');
    if (expected) {
      const secretHeader = req.headers.get('x-telegram-bot-api-secret-token')
        ?? req.headers.get('x-bale-bot-api-secret-token');
      if (secretHeader !== expected) {
        return new Response('Unauthorized', { status: 401, headers: corsHeaders });
      }
    }

    try {
      const update = await req.json();
      runWithChannel(channel, () => {
        const work = handleUpdate(update, !!expected).catch(e => console.error(`[${channel}] handleUpdate error:`, e));
        // Keep reporting and the existing bot work alive after acknowledging the webhook.
        const runtime = (globalThis as typeof globalThis & { EdgeRuntime?: { waitUntil(promise: Promise<unknown>): void } }).EdgeRuntime;
        runtime?.waitUntil(work);
      });
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    } catch (e) {
      console.error(`[${channel}] webhook error:`, e);
      return new Response(JSON.stringify({ ok: false }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
  });
}
