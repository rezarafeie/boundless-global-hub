export const CALENDAR_ID = 'rerafeie@gmail.com';
export const TIME_ZONE = 'Asia/Tehran';
const BASE = `https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`;

export function eventId(id: string) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) throw new Error('شناسه رزرو نامعتبر است');
  return `consultation${id.replaceAll('-', '').toLowerCase()}`;
}

export function consultationEvent(booking: any) {
  const slot = booking.slot;
  if (!slot || !/^\d{4}-\d{2}-\d{2}$/.test(slot.date)) throw new Error('تاریخ مشاوره نامعتبر است');
  const instant = (time: string) => {
    if (!/^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(time)) throw new Error('ساعت مشاوره نامعتبر است');
    // Stored slot times are Tehran wall time, not browser/server local time.
    const value = `${slot.date}T${time.slice(0, 5)}:00+03:30`;
    if (!Number.isFinite(Date.parse(value))) throw new Error('زمان مشاوره نامعتبر است');
    return { dateTime: value, timeZone: TIME_ZONE };
  };
  const start = instant(slot.start_time), end = instant(slot.end_time);
  if (Date.parse(end.dateTime) <= Date.parse(start.dateTime)) throw new Error('پایان جلسه باید بعد از شروع باشد');
  return {
    status: 'confirmed',
    summary: `مشاوره آکادمی رفیعی — ${booking.full_name}`,
    description: [booking.description, `تلفن: ${booking.phone}`, booking.email && `ایمیل: ${booking.email}`, booking.confirmation_note, `شناسه رزرو: ${booking.id}`].filter(Boolean).join('\n'),
    ...(booking.consultation_link ? { location: booking.consultation_link } : {}),
    start, end,
    extendedProperties: { private: { academy_booking_id: booking.id } },
    // No attendees: do not send unsolicited invitations to students.
  };
}

export async function syncConsultationCalendar(client: any, bookingId: string, request = fetch) {
  const id = eventId(bookingId);
  const key = Deno.env.get('GOOGLE_CALENDAR_API_KEY');
  const gatewayKey = Deno.env.get('LOVABLE_API_KEY');
  if (!key || !gatewayKey) throw new Error('اتصال گوگل کلندر آماده نیست');
  const headers = { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': key, 'Content-Type': 'application/json' };
  const call = async (url: string, method = 'GET', body?: unknown) => {
    const response = await request(url, { method, headers, signal: AbortSignal.timeout(15000), ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!response.ok && ![404, 410, 409].includes(response.status)) {
      const details = await response.text();
      console.error(`Google Calendar [${response.status}]: ${details}`);
      throw new Error(`Google Calendar [${response.status}]: ${details}`);
    }
    return response;
  };
  // Re-read after delivery: a simultaneous cancellation must not leave a live event.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: booking, error } = await client.from('consultation_bookings').select('*, slot:consultation_slots(date,start_time,end_time)').eq('id', bookingId).single();
    if (error || !booking) throw new Error('رزرو مشاوره یافت نشد');
    if (!['confirmed', 'cancelled', 'pending'].includes(booking.status)) return { skipped: true };
    const existing = await call(`${BASE}/${id}`);
    if (booking.status !== 'confirmed') {
      if (existing.ok) {
        const removed = await call(`${BASE}/${id}?sendUpdates=none`, 'DELETE');
        if (!removed.ok && ![404, 410].includes(removed.status)) throw new Error('لغو رویداد تقویم انجام نشد');
      }
    } else {
      const body = consultationEvent(booking);
      let result = existing.ok
        ? await call(`${BASE}/${id}?sendUpdates=none`, 'PATCH', body)
        : await call(`${BASE}?sendUpdates=none`, 'POST', { id, ...body });
      if (result.status === 409) result = await call(`${BASE}/${id}?sendUpdates=none`, 'PATCH', body);
      if (!result.ok) throw new Error(`ثبت رویداد تقویم انجام نشد [${result.status}]`);
    }
    const { data: latest, error: latestError } = await client.from('consultation_bookings').select('updated_at').eq('id', bookingId).single();
    if (latestError) throw new Error('بررسی وضعیت نهایی مشاوره انجام نشد');
    if (latest?.updated_at === booking.updated_at) return { synced: true, event_id: id, calendar: CALENDAR_ID, time_zone: TIME_ZONE };
  }
  throw new Error('وضعیت مشاوره هم‌زمان تغییر کرد؛ همگام‌سازی را دوباره انجام دهید');
}