import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { body } from './schema.ts';
import { db, requireSocialAdmin } from '../_shared/social-enrollment.ts';


Deno.serve(async (req) => {
  const headers = { ...corsHeaders, 'Access-Control-Allow-Headers': `${corsHeaders['Access-Control-Allow-Headers']}, x-session-token`, 'Content-Type': 'application/json' };
  const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers });
  if (req.method === 'OPTIONS') return json({});
  const client = db();
  try { await requireSocialAdmin(req, client); } catch { return json({ error: 'دسترسی مدیریت معتبر نیست' }, 403); }
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'اطلاعات نامعتبر است' }, 400);
  const b = parsed.data;
  if (b.action === 'course_update' || b.action === 'course_create' || b.action === 'course_delete') {
    const discounts = client.from('black_friday_discounts');
    const r = b.action === 'course_create' ? await discounts.insert({ course_id: b.course_id, discount_percentage: b.discount_percentage }).select().single()
      : b.action === 'course_delete' ? await discounts.delete().eq('id', b.id)
      : await discounts.update(b.data).eq('id', b.id).select().single();
    if (r.error) return json({ error: r.error.message }, 400);
    return json({ data: r.data });
  }
  const t = client.from('black_friday_services');
  const r = b.action === 'list' ? await t.select('*').order('sort_order').order('created_at')
    : b.action === 'create' ? await t.insert(b.data).select().single()
    : b.action === 'update' ? await t.update(b.data).eq('id', b.id).select().single()
    : await t.delete().eq('id', b.id);
  if (r.error) return json({ error: r.error.message }, 400);
  return json({ data: r.data });
});
