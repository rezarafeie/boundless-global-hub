import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { getExchangeQuote } from '../_shared/exchange-rate.ts';
import { dollarCoursePrice } from '../_shared/exchange-rate-policy.ts';
import { constantTimeEqual } from '../_shared/hub-policy.ts';

Deno.serve(async req => {
  const headers = { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!['GET', 'POST'].includes(req.method)) return json({ success: false, error: 'method_not_allowed' }, 405);
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const url = Deno.env.get('SUPABASE_URL');
  if (!key || !url) return json({ success: false, error: 'not_configured' }, 503);
  // GET exposes only the public quote. Only the existing trusted scheduler may update course rows.
  if (req.method === 'POST') {
    const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
    if (!token || !(await constantTimeEqual(token, key))) return json({ success: false, error: 'unauthorized' }, 401);
    const parsed = z.object({ scheduled: z.boolean().optional() }).strict().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ success: false, error: 'invalid_input' }, 400);
  }
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const quote = await getExchangeQuote(db, req.method === 'POST');
    if (req.method === 'GET') return json({ success: true, quote });
    const { data: courses, error } = await db.from('courses').select('id,usd_price').eq('use_dollar_price', true).eq('is_active', true).not('usd_price', 'is', null);
    if (error) throw error;
    let updated = 0, failed = 0;
    for (const course of courses || []) {
      const price = dollarCoursePrice(Number(course.usd_price), quote.rate_toman);
      const result = await db.from('courses').update({ price }).eq('id', course.id).eq('use_dollar_price', true).eq('usd_price', course.usd_price).select('id');
      if (result.error || !result.data?.length) failed++; else updated++;
    }
    console.log('Dollar prices refreshed', { source: quote.source, rateToman: quote.rate_toman, updated, failed });
    return json({ success: failed === 0, exchangeRate: quote.rate_toman, quote, updatedCourses: updated, failedCourses: failed }, failed ? 503 : 200);
  } catch {
    console.warn('Dollar price refresh unavailable; existing prices retained');
    return json({ success: false, error: 'exchange_rate_unavailable' }, 503);
  }
});
