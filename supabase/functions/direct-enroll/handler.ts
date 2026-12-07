import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { DirectError, DIRECT_RESPONSE_MS, authorizeDirect, parseDirect, getDirectFreeCourse, directResponse, directPhone } from '../_shared/direct-enrollment-policy.ts';

const headers = { ...corsHeaders, 'Access-Control-Allow-Headers': `${corsHeaders['Access-Control-Allow-Headers']}, x-direct-secret`, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
export async function handleDirect(req: Request) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const work = async () => {
    await authorizeDirect(req.headers.get('x-direct-secret'), Deno.env.get('DIRECT_ENROLL_SECRET'));
    if (Number(req.headers.get('content-length')) > 8192) throw new DirectError(413, 'body_too_large');
    const raw = await req.text();
    if (raw.length > 8192) throw new DirectError(413, 'body_too_large');
    let body: unknown;
    try { body = JSON.parse(raw); } catch { throw new DirectError(400, 'invalid_json'); }
    const input = parseDirect(body);
    const url = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (!url || !serviceKey || !anonKey) throw new DirectError(503, 'not_configured');
    const db = createClient(url, serviceKey, { auth: { persistSession: false }, global: {
      fetch: (resource, init) => fetch(resource, { ...init, signal: controller.signal }),
    } });
    const checked = async (query: PromiseLike<any>) => {
      const { data, error } = await query;
      if (error) throw new DirectError(503, 'storage_unavailable');
      return data;
    };
    const invoke = async (name: string, body: object, extra: Record<string, string> = {}) => {
      const response = await fetch(`${url}/functions/v1/${name}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${anonKey}`, ...extra },
        body: JSON.stringify(body), signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.error || result.success === false) throw new DirectError(502, `${name}_failed`);
      return result;
    };
    const course = await getDirectFreeCourse(db, input.course_id);
    const owner = crypto.randomUUID();
    const claim = await checked(db.rpc('claim_direct_enrollment', {
      p_course_id: input.course_id, p_phone: input.phone, p_contact_id: input.direct_contact_id,
      p_username: input.instagram_username, p_owner: owner, p_keyword: input.keyword || null,
    }));
    if (claim.conflict) throw new DirectError(409, 'identity_conflict');
    const loadEnrollment = async (id: string) => checked(db.from('enrollments').select('id,chat_user_id,payment_status,course_id,phone').eq('id', id).maybeSingle());
    if (claim.status === 'completed') {
      const saved = await loadEnrollment(claim.enrollment_id);
      if (!saved || saved.course_id !== input.course_id || !['completed', 'success'].includes(saved.payment_status)) throw new DirectError(409, 'enrollment_inactive');
      directResponse(input.full_name, course.title, claim.response_json?.activation_url);
      return json(claim.response_json);
    }
    if (!claim.claimed) {
      // A concurrent request may finish within the same Direct timeout budget.
      for (let i = 0; i < 20; i++) {
        await new Promise(resolve => setTimeout(resolve, 250));
        if (controller.signal.aborted) throw new DirectError(504, 'timeout');
        const saved = await checked(db.from('direct_enrollment_requests').select('status,response_json').eq('id', claim.id).single());
        if (saved.status === 'completed') return json(saved.response_json);
      }
      throw new DirectError(409, 'registration_in_progress');
    }
    let enrollment = claim.enrollment_id ? await loadEnrollment(claim.enrollment_id) : null;
    if (!enrollment) {
      const phoneVariants = [input.phone, input.phone?.slice(1), `+98${input.phone?.slice(1)}`, `98${input.phone?.slice(1)}`, `0098${input.phone?.slice(1)}`];
      const [phoneUsers, emailUsers] = await Promise.all([
        checked(db.from('chat_users').select('id,phone,email').in('phone', phoneVariants).limit(11)),
        input.email ? checked(db.from('chat_users').select('id,phone,email').eq('email', input.email).limit(11)) : Promise.resolve([]),
      ]);
      // Legacy duplicates (0912…/912…) are common: pick one primary account instead of rejecting.
      let user: any = null;
      if (phoneUsers.length) {
        const ids = phoneUsers.map((u: any) => u.id);
        const enrolled = await checked(db.from('enrollments').select('chat_user_id').eq('course_id', course.id)
          .in('chat_user_id', ids).in('payment_status', ['completed', 'success']).order('created_at').limit(1));
        const enrolledId = enrolled?.[0]?.chat_user_id;
        const sorted = [...phoneUsers].sort((a: any, b: any) => Number(a.id) - Number(b.id));
        user = sorted.find((u: any) => u.id === enrolledId)
          || (input.email && sorted.find((u: any) => u.email?.toLowerCase() === input.email))
          || sorted.find((u: any) => u.email) || sorted[0];
      } else if (emailUsers.length === 1 && !emailUsers[0].phone) user = emailUsers[0];
      // An email owned by another phone is ignored rather than blocking enrollment.
      if (!user && input.email && emailUsers.length) input.email = '';
      // Like website free enrollment: always create a fresh enrollment so list, email, webhook, SMS and a new short activation token all run.
      {
        const created = await invoke('create-enrollment', {
          course_id: course.id, full_name: input.full_name, phone: input.phone, email: input.email || null,
          payment_amount: 0, payment_method: 'free', country_code: '+98', chat_user_id: user?.id,
          direct_request_id: claim.id, direct_owner_token: owner,
        }, { 'x-direct-enroll-secret': Deno.env.get('DIRECT_ENROLL_SECRET') || '' });
        enrollment = created.enrollment;
      }
    }
    if (!enrollment?.id || !enrollment.chat_user_id || enrollment.course_id !== course.id || !['completed', 'success'].includes(enrollment.payment_status)) {
      throw new DirectError(502, 'enrollment_incomplete');
    }
    await checked(db.from('direct_enrollment_requests').update({ enrollment_id: enrollment.id }).eq('id', claim.id).eq('owner_token', owner));
    const activation = await invoke('support-activation-create', { user_id: enrollment.chat_user_id, course_id: course.id, enrollment_id: enrollment.id });
    const row = activation.activation;
    // The saved short bot URL is reused, never generate a second activation token.
    const settings = await checked(db.from('social_settings').select('direct_enroll_message_template').order('id').limit(1).maybeSingle());
    const reply = directResponse(input.full_name, course.title, row?.bot_deep_link || row?.support_prefilled_link, settings?.direct_enroll_message_template);
    const saved = await checked(db.from('direct_enrollment_requests').update({ response_json: reply, status: 'completed' })
      .eq('id', claim.id).eq('owner_token', owner).select('id').single());
    if (!saved) throw new DirectError(503, 'save_failed');
    return json(reply);
  };
  try {
    return await Promise.race([work(), new Promise<Response>((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new DirectError(504, 'timeout')); }, DIRECT_RESPONSE_MS);
    })]);
  } catch (error) {
    const known = error instanceof DirectError;
    console.error('Direct enrollment rejected', { code: known ? error.code : 'internal_error' });
    return json({ ok: false, error: known ? error.code : 'internal_error' }, known ? error.status : 500);
  } finally { if (timer) clearTimeout(timer); }
}