import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { recoveryMessage, recoveryStage, withinSendingHours } from './policy.ts';

Deno.env.set('SUPABASE_URL', 'http://localhost'); Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
const { handlePaymentRecovery, previewRecovery, runRecovery } = await import('./index.ts');

const now = Date.parse('2026-12-23T10:00:00Z'); // 13:30 in Tehran
const ago = (hours: number) => new Date(now - hours * 3600_000).toISOString();
const row = (changes = {}) => ({ enrollment_id: 'e1', recipient_key: '7', course_id: 'c1', course_title: 'بدون مرز', course_slug: 'boundless',
  full_name: 'سارا احمدی', last_attempt_at: ago(2), claimed_stages: [] as string[], telegram_chat_id: 55, bale_chat_id: null, ...changes });

function client(enabled: boolean | boolean[], rows: any[], claimError: any = null) {
  const flags = Array.isArray(enabled) ? [...enabled] : null;
  const writes: any[] = [];
  return { writes, rpc: async () => ({ data: rows, error: null }), from: (table: string) => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { enabled: flags ? flags.shift() : enabled }, error: null }) }) }),
    insert: async (value: any) => { writes.push([table, 'insert', value]); return { error: claimError }; },
    update: (value: any) => ({ match: async () => { writes.push([table, 'update', value]); return { error: null }; } }),
  }) } as any;
}
function deps(payment: () => any = () => ({ success: false, pending: true })) {
  const sent: any[] = [];
  return { sent, send: (async (...args: any[]) => { sent.push(args); }) as any, reconcile: (async () => payment()) as any };
}

Deno.test('stages follow the last attempt and never repeat', () => {
  assertEquals(recoveryStage(row({ last_attempt_at: ago(0.5) }), now), null);
  assertEquals(recoveryStage(row(), now), 'first');
  assertEquals(recoveryStage(row({ claimed_stages: ['first'] }), now), null);
  assertEquals(recoveryStage(row({ last_attempt_at: ago(30), claimed_stages: ['first'] }), now), 'second');
  assertEquals(recoveryStage(row({ last_attempt_at: ago(80) }), now), 'handoff');
  assertEquals(recoveryStage(row({ last_attempt_at: 'invalid' }), now), null);
});
Deno.test('no messages at night in Tehran', () => {
  assertEquals(withinSendingHours(new Date(now)), true);
  assertEquals(withinSendingHours(new Date('2026-12-23T18:00:00Z')), false);
});
Deno.test('names and titles are escaped', () => assertStringIncludes(recoveryMessage('first', row({ full_name: '<b>x' })).text, '&lt;b&gt;x'));
Deno.test('support is a button when the course has a link, otherwise a phone number', () => {
  const linked = recoveryMessage('first', row({ support_link: 'https://t.me/support' }));
  assertEquals(linked.keyboard.length, 2);
  assertStringIncludes(recoveryMessage('first', row()).text, '021-28427131');
});
Deno.test('switched off: nobody is contacted and nothing is written', async () => {
  const c = client(false, [row()]), d = deps(() => { throw new Error('must not check payments'); });
  assertEquals((await runRecovery(c, d, now)).sent, 0);
  assertEquals([d.sent.length, c.writes.length], [0, 0]);
});
Deno.test('preview shows the text without sending or claiming', async () => {
  const c = client(true, [row(), row({ last_attempt_at: ago(80) })]);
  const list = await previewRecovery(c, now);
  assertEquals(list.map(item => item.stage), ['first', 'handoff']);
  assertEquals(c.writes.length, 0);
});
Deno.test('switched on: one claimed message goes out', async () => {
  const c = client(true, [row()]), d = deps();
  assertEquals((await runRecovery(c, d, now)).sent, 1);
  assertEquals(c.writes.map((w: any) => w[1]), ['insert', 'update']);
});
Deno.test('paid, unverifiable, already claimed, unreachable or late people are not messaged', async () => {
  for (const [c, d] of [
    [client(true, [row()]), deps(() => ({ success: true }))],
    [client(true, [row()]), deps(() => { throw new Error('outage'); })],
    [client(true, [row()], { code: '23505' }), deps()],
    [client(true, [row({ telegram_chat_id: null })]), deps()],
    [client(true, [row({ last_attempt_at: ago(80) })]), deps()],
  ] as const) { await runRecovery(c, d, now); assertEquals(d.sent.length, 0); }
});
Deno.test('switching off mid-run stops before the next message', async () => {
  const c = client([true, true, false], [row(), row({ recipient_key: '8' })]), d = deps();
  await runRecovery(c, d, now);
  assertEquals(d.sent.length, 1);
});
Deno.test('the worker rejects callers without the service key', async () => {
  const response = await handlePaymentRecovery(new Request('http://localhost', { method: 'POST', headers: { authorization: 'Bearer wrong' }, body: '{"action":"worker"}' }));
  assertEquals(response.status, 403); await response.body?.cancel();
});
