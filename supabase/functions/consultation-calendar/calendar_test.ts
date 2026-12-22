import { assertEquals, assertThrows, assertRejects } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { consultationEvent, eventId, syncConsultationCalendar } from '../_shared/consultation-calendar.ts';

const booking = { id: 'ba07e8c9-856b-414d-b8f2-130a8bb52ace', full_name: 'کاربر آزمون', phone: '09120000000', status: 'confirmed', updated_at: '1', slot: { date: '2026-12-23', start_time: '11:20:00', end_time: '11:40:00' } };
Deno.test('11:20 Tehran is 07:50 UTC and never uses server timezone', () => {
  const event = consultationEvent(booking);
  assertEquals(event.start, { dateTime: '2026-12-23T11:20:00+03:30', timeZone: 'Asia/Tehran' });
  assertEquals(new Date(event.start.dateTime).toISOString(), '2026-12-23T07:50:00.000Z');
  assertEquals(new Date(event.end.dateTime).toISOString(), '2026-12-23T08:10:00.000Z');
});
Deno.test('same booking always has the same Google event ID', () => {
  assertEquals(eventId(booking.id), 'consultationba07e8c9856b414db8f2130a8bb52ace');
  assertThrows(() => eventId('invalid'));
});
Deno.test('invalid or reversed slot is rejected', () => {
  assertThrows(() => consultationEvent({ ...booking, slot: { ...booking.slot, end_time: '11:10' } }));
});
Deno.test('a repeated confirmed sync updates the existing event, cancellation removes it', async () => {
  Deno.env.set('GOOGLE_CALENDAR_API_KEY', 'fixture'); Deno.env.set('LOVABLE_API_KEY', 'fixture');
  let row = booking;
  const client = { from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: row }) }) }) }) };
  const methods: string[] = [];
  const request = ((_url: unknown, init: RequestInit) => {
    methods.push(init.method!);
    return Promise.resolve(new Response(init.method === 'DELETE' ? null : '{}', { status: init.method === 'DELETE' ? 204 : 200 }));
  }) as typeof fetch;
  await syncConsultationCalendar(client, booking.id, request);
  assertEquals(methods, ['GET', 'PATCH']);
  row = { ...booking, status: 'cancelled' }; methods.length = 0;
  await syncConsultationCalendar(client, booking.id, request);
  assertEquals(methods, ['GET', 'DELETE']);
});
Deno.test('new event uses fixed destination and provider failure is never reported as synced', async () => {
  Deno.env.set('GOOGLE_CALENDAR_API_KEY', 'fixture'); Deno.env.set('LOVABLE_API_KEY', 'fixture');
  const client = { from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: booking }) }) }) }) };
  const calls: RequestInit[] = [];
  const request = ((url: unknown, init: RequestInit) => {
    assertEquals(String(url).includes('rerafeie%40gmail.com'), true);
    calls.push(init);
    return Promise.resolve(new Response('{}', { status: init.method === 'GET' ? 404 : 200 }));
  }) as typeof fetch;
  await syncConsultationCalendar(client, booking.id, request);
  assertEquals(calls.map(c => c.method), ['GET', 'POST']);
  assertEquals(JSON.parse(String(calls[1].body)).id, eventId(booking.id));
  assertEquals(JSON.parse(String(calls[1].body)).status, 'confirmed');
  await assertRejects(() => syncConsultationCalendar(client, booking.id, (() => Promise.resolve(new Response('permission denied', { status: 403 }))) as typeof fetch), Error, '403');
});
Deno.test('reconfirming after deletion explicitly restores the cancelled event', async () => {
  Deno.env.set('GOOGLE_CALENDAR_API_KEY', 'fixture'); Deno.env.set('LOVABLE_API_KEY', 'fixture');
  const client = { from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: booking }) }) }) }) };
  const request = ((_url: unknown, init: RequestInit) => {
    if (init.method === 'GET') return Promise.resolve(new Response('{"status":"cancelled"}', { status: 200 }));
    assertEquals(init.method, 'PATCH');
    assertEquals(JSON.parse(String(init.body)).status, 'confirmed');
    return Promise.resolve(new Response('{"status":"confirmed"}', { status: 200 }));
  }) as typeof fetch;
  const result = await syncConsultationCalendar(client, booking.id, request);
  assertEquals(result.synced, true);
});