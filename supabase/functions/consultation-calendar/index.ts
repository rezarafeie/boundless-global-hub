import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { db, requireSocialAdmin } from '../_shared/social-enrollment.ts';
import { syncConsultationSheet } from '../_shared/consultation-sheet.ts';
import { syncConsultationCalendar } from '../_shared/consultation-calendar.ts';

Deno.serve(async (req) => {
  const headers = { ...corsHeaders, 'Access-Control-Allow-Headers': `${corsHeaders['Access-Control-Allow-Headers']}, x-session-token`, 'Content-Type': 'application/json' };
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { headers, status });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'روش درخواست نامعتبر است' }, 405);
  const client = db();
  try { await requireSocialAdmin(req, client); }
  catch { return json({ error: 'دسترسی مدیریت معتبر نیست' }, 403); }
  const input = z.object({ booking_id: z.string().uuid(), sheet_only: z.boolean().optional() }).strict().safeParse(await req.json().catch(() => null));
  if (!input.success) return json({ error: 'شناسه مشاوره نامعتبر است' }, 400);
  try {
    const sheet = await syncConsultationSheet(client, input.data.booking_id);
    if (input.data.sheet_only) return json({ sheet });
    return json({ ...await syncConsultationCalendar(client, input.data.booking_id), sheet });
  }
  catch (error) { return json({ error: error instanceof Error ? error.message : 'ثبت در تقویم انجام نشد' }, 502); }
});