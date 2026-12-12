import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { supabase } from '../_shared/supabase.ts';
import { sendGmailMessage } from '../_shared/gmail.ts';
import {
  renderAdminEnrollmentEmail,
  renderUserEnrollmentEmail,
  type ActivationEmailRecord,
  type EnrollmentEmailRecord,
} from './email-template.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const ADMIN_EMAIL = 'academyrafeie@gmail.com';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

async function findEnrollment(id: string): Promise<EnrollmentEmailRecord> {
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const { data, error } = await supabase.from('enrollments').select(`
      *, courses (title, slug, redirect_url, support_link, telegram_channel_link, support_activation_required)
    `).eq('id', id).maybeSingle();
    if (data) return data as EnrollmentEmailRecord;
    if (error) {
      lastError = error;
      break;
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
  }
  throw new Error(lastError ? `Enrollment lookup failed: ${JSON.stringify(lastError)}` : 'Enrollment not found after 3 attempts');
}

async function findActivation(enrollment: any): Promise<ActivationEmailRecord> {
  const columns = 'bot_deep_link, support_prefilled_link, activated_at';
  const { data, error } = await supabase.from('support_activations').select(columns)
    .eq('enrollment_id', enrollment.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`Activation lookup failed: ${error.message}`);
  if (data) return data;
  if (!enrollment.chat_user_id) return null;
  const fallback = await supabase.from('support_activations').select(columns)
    .eq('user_id', enrollment.chat_user_id).eq('course_id', enrollment.course_id)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (fallback.error) throw new Error(`Activation lookup failed: ${fallback.error.message}`);
  return fallback.data ?? null;
}

async function logEmail(enrollment: any, recipient: string, subject: string, status: 'success' | 'failed') {
  const { error } = await supabase.from('email_logs').insert({
    user_id: enrollment.chat_user_id,
    course_id: enrollment.course_id,
    recipient,
    subject,
    status,
  });
  if (error) console.error('Email log failed:', error.message);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json().catch(() => null);
    const enrollmentId = String(body?.enrollmentId ?? '');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(enrollmentId)) {
      return json({ error: 'A valid enrollmentId is required' }, 400);
    }

    const enrollment = await findEnrollment(enrollmentId);
    const activation = await findActivation(enrollment);
    const tasks: Promise<{ kind: 'user' | 'admin'; id: string }>[] = [];

    if (enrollment.email) {
      tasks.push((async () => {
        const content = renderUserEnrollmentEmail(enrollment, activation);
        try {
          const result = await sendGmailMessage({ to: enrollment.email!, ...content });
          await logEmail(enrollment, enrollment.email!, content.subject, 'success');
          return { kind: 'user' as const, id: result.id };
        } catch (error) {
          await logEmail(enrollment, enrollment.email!, content.subject, 'failed');
          throw error;
        }
      })());
    }

    tasks.push((async () => {
      const content = renderAdminEnrollmentEmail(enrollment);
      try {
        const result = await sendGmailMessage({ to: ADMIN_EMAIL, ...content });
        await logEmail(enrollment, ADMIN_EMAIL, content.subject, 'success');
        return { kind: 'admin' as const, id: result.id };
      } catch (error) {
        await logEmail(enrollment, ADMIN_EMAIL, content.subject, 'failed');
        throw error;
      }
    })());

    const results = await Promise.allSettled(tasks);
    const response = {
      success: results.every((result) => result.status === 'fulfilled'),
      user_email: enrollment.email
        ? (results[0]?.status === 'fulfilled' ? 'sent' : 'failed')
        : 'skipped_no_email',
      admin_email: results[results.length - 1]?.status === 'fulfilled' ? 'sent' : 'failed',
      errors: results.filter((result) => result.status === 'rejected')
        .map((result) => String((result as PromiseRejectedResult).reason)),
    };
    return json(response, response.success ? 200 : 502);
  } catch (error) {
    console.error('Send enrollment email error:', error);
    return json({ error: error instanceof Error ? error.message : 'Failed to send enrollment emails' }, 500);
  }
});
