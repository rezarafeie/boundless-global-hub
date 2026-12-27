/** One attempt only. Proxy failures never fall through to a second paid send. */
export async function kavenegarFetch(
  target: string, init: RequestInit = {}, send: typeof fetch = fetch,
  env: (name: string) => string | undefined = (name) => Deno.env.get(name),
): Promise<Response> {
  const url = new URL(target);
  const match = url.pathname.match(/^\/v1\/([A-Za-z0-9_-]+)\/(verify\/lookup|sms\/send)\.json$/);
  if (url.protocol !== 'https:' || url.hostname !== 'api.kavenegar.com' || url.port || url.username || url.password || !match) {
    throw new Error('kavenegar_target_not_allowed');
  }
  const key = env('KAVENEGAR_API_KEY');
  if (!key) throw new Error('kavenegar_not_configured');
  const params = new URLSearchParams(url.search);
  if (init.body) {
    if (!(typeof init.body === 'string' || init.body instanceof URLSearchParams)) throw new Error('kavenegar_invalid_body');
    new URLSearchParams(init.body as string).forEach((value, name) => params.set(name, value));
  }
  const proxy = env('KAVENEGAR_PROXY_URL')?.trim();
  const secret = env('KAVENEGAR_PROXY_SECRET');
  if (proxy && !secret) throw new Error('kavenegar_proxy_not_configured');
  if (proxy) {
    const p = new URL(proxy);
    if (p.protocol !== 'https:' || p.username || p.password || p.search || p.hash) throw new Error('kavenegar_proxy_invalid_url');
  }
  const timeout = AbortSignal.timeout(12000);
  const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  try {
    const res = await send(proxy || `https://api.kavenegar.com/v1/${key}/${match[2]}.json`, {
      method: 'POST', signal,
      headers: proxy ? { 'Content-Type': 'application/json', 'X-Proxy-Secret': secret! } : { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: proxy ? JSON.stringify({ route: match[2], api_key: key, params: Object.fromEntries(params) }) : params,
      redirect: 'error',
    });
    const data = await res.json().catch(() => null);
    // Never propagate provider messages, receptor, OTP text, or a key-bearing URL.
    const safe = {
      return: { status: Number(data?.return?.status) || 0 },
      entries: Array.isArray(data?.entries) ? data.entries.map((entry: any) => ({ messageid: entry.messageid, status: entry.status })) : [],
    };
    console.info('kavenegar_result', JSON.stringify({ via: proxy ? 'iran_proxy' : 'direct', route: match[2], http_status: res.status, provider_status: safe.return.status }));
    return new Response(JSON.stringify(safe), { status: res.status, headers: { 'Content-Type': 'application/json' } });
  } catch {
    console.error('kavenegar_transport_failed', JSON.stringify({ via: proxy ? 'iran_proxy' : 'direct', route: match[2], code: 'provider_outcome_unknown_no_auto_retry' }));
    throw new Error('provider_outcome_unknown_no_auto_retry');
  }
}
