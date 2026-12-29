// Tells the signed-in user whether consultation notices can reach them on Telegram,
// and hands out their personal bot / support-chat activation links.
import { corsHeaders } from '../_shared/cors.ts';
import { supabase } from '../_shared/supabase.ts';
import { consultationLinkPrefill, consultationLinkState } from '../_shared/consultation-telegram-link.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

async function callerId(req: Request): Promise<number | null> {
  const token = req.headers.get('x-session-token') ?? '';
  if (token) {
    const { data: session } = await supabase.from('user_sessions')
      .select('user_id, last_activity').eq('session_token', token).eq('is_active', true).maybeSingle();
    const last = session?.last_activity ? Date.parse(session.last_activity) : 0;
    if (session?.user_id && last && Date.now() - last <= 24 * 60 * 60 * 1000) return Number(session.user_id);
  }
  const bearer = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!bearer) return null;
  const { data } = await supabase.auth.getUser(bearer);
  if (!data?.user?.email_confirmed_at) return null;
  const email = data.user.email?.trim().toLowerCase();
  if (!email) return null;
  const { data: rows } = await supabase.from('chat_users').select('id').eq('email', email).limit(2);
  return rows?.length === 1 ? Number(rows[0].id) : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  try {
    const uid = await callerId(req);
    if (!uid) return json({ error: 'unauthorized' }, 401);

    let { data: link } = await supabase.from('consultation_telegram_links').select('token, status').eq('user_id', uid).maybeSingle();
    if (!link) {
      const token = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      await supabase.from('consultation_telegram_links').upsert({ user_id: uid, token }, { onConflict: 'user_id', ignoreDuplicates: true });
      ({ data: link } = await supabase.from('consultation_telegram_links').select('token, status').eq('user_id', uid).maybeSingle());
    }
    if (!link) return json({ error: 'link_unavailable' }, 500);

    const [{ data: user }, { data: settings }, { data: support }, { data: challenge }] = await Promise.all([
      supabase.from('chat_users').select('telegram_chat_id, bale_chat_id').eq('id', uid).maybeSingle(),
      supabase.from('admin_settings').select('telegram_bot_username' as any).eq('id', 1).maybeSingle(),
      // A user who already activated support in the personal chat needs no second activation.
      supabase.from('support_activations').select('id').eq('user_id', uid).eq('status', 'activated').not('telegram_id', 'is', null).limit(1),
      supabase.from('challenge_activations').select('id').eq('user_id', uid).eq('status', 'activated').not('telegram_id', 'is', null).limit(1),
    ]);
    const state = consultationLinkState({
      telegramChatId: user?.telegram_chat_id, baleChatId: user?.bale_chat_id,
      businessActivated: link.status === 'activated' || !!support?.length || !!challenge?.length,
    });
    const bot = String((settings as any)?.telegram_bot_username || 'rafiei_bot').replace(/^@/, '');
    return json({
      ...state,
      bot_url: `https://t.me/${bot}?start=cons_${link.token}`,
      support_url: `https://t.me/rafieiacademy?text=${encodeURIComponent(consultationLinkPrefill(link.token))}`,
    });
  } catch (error) {
    console.error('consultation-telegram-link error', error instanceof Error ? error.message : 'unknown');
    return json({ error: 'server_error' }, 500);
  }
});
