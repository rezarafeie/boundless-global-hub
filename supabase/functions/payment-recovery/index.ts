import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { db, requireSocialAdmin } from '../_shared/social-enrollment.ts';
import { constantTimeEqual } from '../_shared/hub-policy.ts';
import { resolveBotTarget, runWithChannel } from '../_shared/channel.ts';
import { sendMessage } from '../_shared/telegram.ts';
import { reconcileRafieipayEnrollment } from '../_shared/rafieipay-reconcile.ts';
import { recoveryMessage, recoveryStage, withinSendingHours, type Candidate } from './policy.ts';

type Client = ReturnType<typeof db>;
type Row = Candidate & { telegram_chat_id: number | null; bale_chat_id: number | null };
const schema = z.object({ action: z.enum(['preview', 'worker']) }).strict();

async function candidates(client: Client): Promise<Row[]> {
  const { data, error } = await client.rpc('payment_recovery_candidates');
  if (error) throw error;
  return data ?? [];
}

/** Read-only: who would hear from us, on which messenger, and the exact text. Never sends or claims. */
export async function previewRecovery(client: Client, now = Date.now()) {
  return (await candidates(client)).flatMap(row => {
    const stage = recoveryStage(row, now);
    if (!stage) return [];
    return [{
      enrollment_id: row.enrollment_id, full_name: row.full_name, course: row.course_title,
      last_attempt_at: row.last_attempt_at, stage, channel: resolveBotTarget(row)?.channel ?? null,
      message: stage === 'handoff' ? null : recoveryMessage(stage, row).text,
    }];
  });
}

export async function runRecovery(client: Client, deps = { send: sendMessage, reconcile: reconcileRafieipayEnrollment }, now = Date.now()) {
  const summary = { enabled: false, sent: 0, failed: 0, skipped: 0 };
  const isEnabled = async () => {
    const { data, error } = await client.from('payment_recovery_settings').select('enabled').eq('id', 1).maybeSingle();
    if (error) throw error;
    return data?.enabled === true;
  };
  if (!(await isEnabled())) return summary;
  summary.enabled = true;
  if (!withinSendingHours(new Date(now))) return summary;

  for (const row of await candidates(client)) {
    const stage = recoveryStage(row, now);
    const target = resolveBotTarget(row);
    if (!stage || stage === 'handoff' || !target) continue;
    // Ask the provider first: someone who paid but lost the callback gets access, not a reminder.
    // An outage or mismatch is not proof of non-payment, so nothing is sent then either.
    try {
      const payment = await deps.reconcile(client as any, row.enrollment_id, 'course');
      if (payment.success) { summary.skipped++; continue; }
    } catch (e) {
      console.error('payment recovery check failed', row.enrollment_id, e);
      summary.skipped++;
      continue;
    }
    // Switching it off stops the current run too.
    if (!(await isEnabled())) { summary.enabled = false; return summary; }
    const key = { recipient_key: row.recipient_key, course_id: row.course_id, stage };
    const { error: claimError } = await client.from('payment_recovery_deliveries')
      .insert({ ...key, enrollment_id: row.enrollment_id, channel: target.channel });
    if (claimError?.code === '23505') { summary.skipped++; continue; }
    if (claimError) throw claimError;
    const message = recoveryMessage(stage, row);
    let status = 'sent', errorText: string | null = null;
    try {
      await runWithChannel(target.channel, () => deps.send(target.chatId, message.text, { keyboard: message.keyboard }));
      summary.sent++;
    } catch (e) {
      status = 'failed'; errorText = String(e instanceof Error ? e.message : e).slice(0, 200);
      summary.failed++;
    }
    const { error } = await client.from('payment_recovery_deliveries').update({ status, error_text: errorText }).match(key);
    if (error) throw error;
  }
  return summary;
}

export async function handlePaymentRecovery(req: Request) {
  const headers = { ...corsHeaders, 'Access-Control-Allow-Headers': `${corsHeaders['Access-Control-Allow-Headers']}, x-session-token`,
    'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'روش درخواست معتبر نیست' }, 405);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'اطلاعات درخواست معتبر نیست' }, 400);
  try {
    const client = db();
    if (parsed.data.action === 'worker') {
      const supplied = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
      if (!(await constantTimeEqual(supplied, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!))) return json({ error: 'دسترسی ارسال معتبر نیست' }, 403);
      return json({ data: await runRecovery(client) });
    }
    try { await requireSocialAdmin(req, client); } catch { return json({ error: 'دسترسی مدیریت معتبر نیست' }, 403); }
    return json({ data: await previewRecovery(client) });
  } catch (e) {
    console.error('payment recovery failed', e);
    return json({ error: 'بررسی پرداخت‌های ناتمام انجام نشد' }, 500);
  }
}
if (import.meta.main) Deno.serve(handlePaymentRecovery);
