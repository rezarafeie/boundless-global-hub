export const CONSULT_SHEET_ID = '1RUnb_cEQLJVzT0XPVSglNfJ7wKpnLTOF1GoHth6XMiw';
export const CONSULT_SHEET_TAB = 'صف مشاوره';
const BASE = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${CONSULT_SHEET_ID}`;
const TAB = `'${CONSULT_SHEET_TAB}'`;
export function sheetStatus(status: string): string {
  const mapped: Record<string, string> = { confirmed: 'approve', pending: 'pending', completed: 'done', cancelled: 'canceled', no_show: 'canceled' };
  if (!(status in mapped)) throw new Error('وضعیت مشاوره نامعتبر است');
  return mapped[status];
}
const digits = (value: unknown) => String(value ?? '').replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
const phone = (value: unknown) => digits(value).replace(/\D/g, '').replace(/^(0098|98)(?=9\d{9}$)/, '').replace(/^0(?=9\d{9}$)/, '');
export function matchingRows(rows: unknown[][], booking: any): number[] {
  const exact = rows.flatMap((r, i) => String(r[14] ?? '') === booking.id ? [i + 1] : []);
  if (exact.length) return exact;
  return rows.flatMap((r, i) => {
    if (i === 0 || r[14]) return [];
    const identity = phone(booking.phone) && phone(r[1]) === phone(booking.phone)
      && (!r[2] || String(r[2]) === String(booking.user_id))
      && (!r[3] || !booking.email || String(r[3]).trim().toLowerCase() === String(booking.email).trim().toLowerCase());
    return identity && digits(r[5]) === booking.slot.date && digits(r[6]).slice(0, 5) === booking.slot.start_time.slice(0, 5) ? [i + 1] : [];
  });
}
export function sheetPlan(rows: unknown[][], booking: any) {
  if (!booking.slot?.date || !booking.slot?.start_time) throw new Error('زمان رزرو مشخص نیست');
  const matches = matchingRows(rows, booking);
  const timing = [booking.slot.date, booking.slot.start_time.slice(0, 5), sheetStatus(booking.status)];
  if (matches.length) {
    const data = matches.flatMap(n => [
      ...(timing.some((v, i) => String(rows[n - 1][5 + i] ?? '') !== v) ? [{ range: `${TAB}!F${n}:H${n}`, values: [timing] }] : []),
      ...(rows[n - 1][14] !== booking.id ? [{ range: `${TAB}!O${n}`, values: [[booking.id]] }] : []),
    ]);
    return { data, values: [], matched: matches.length };
  }
  // J:N belong to staff; never overwrite their notes, products or codes.
  return { data: [], values: [[booking.full_name ?? '', booking.phone ?? '', booking.user_id ?? '', booking.email ?? '', '', ...timing, booking.description ?? '', '', '', '', '', '', booking.id]], matched: 0 };
}
export async function syncConsultationSheet(client: any, bookingId: string, request = fetch) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(bookingId)) throw new Error('شناسه مشاوره نامعتبر است');
  const key = Deno.env.get('GOOGLE_SHEETS_API_KEY'), gatewayKey = Deno.env.get('LOVABLE_API_KEY');
  if (!key || !gatewayKey) throw new Error('اتصال شیت آماده نیست');
  const call = async (path: string, method = 'GET', body?: unknown) => {
    const res = await request(`${BASE}${path}`, { method, headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!res.ok) { const details = await res.text(); console.error(`Google Sheets [${res.status}]: ${details}`); throw new Error(`Google Sheets [${res.status}]: ${details}`); }
    return res.json();
  };
  const sheet = await call(`/values/${TAB}!A:O`);
  // Re-read the saved booking after the sheet read, rather than using a client status.
  const { data: booking, error } = await client.from('consultation_bookings').select('id,full_name,phone,user_id,email,status,description,slot:consultation_slots(date,start_time)').eq('id', bookingId).single();
  if (error || !booking) throw new Error('رزرو مشاوره یافت نشد');
  const plan = sheetPlan(sheet.values ?? [], booking);
  if (plan.data.length) await call('/values:batchUpdate', 'POST', { valueInputOption: 'RAW', data: plan.data });
  if (plan.values.length) await call(`/values/${TAB}!A:O:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', { values: plan.values });
  return { synced: true, added: plan.values.length, updated: plan.data.length ? plan.matched : 0 };
}
