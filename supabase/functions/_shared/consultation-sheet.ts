export const CONSULT_SHEET_ID = '1RUnb_cEQLJVzT0XPVSglNfJ7wKpnLTOF1GoHth6XMiw';
export const CONSULT_SHEET_TAB = 'صف مشاوره';
const BASE = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${CONSULT_SHEET_ID}`;
const TAB = `'${CONSULT_SHEET_TAB}'`;
// AF is the only system-owned booking-ID column. O belongs to staff follow-up notes.
const ID_COLUMN = 'AF';
const ID_COLUMN_INDEX = 31;
export function sheetStatus(status: string): string {
  const mapped: Record<string, string> = { confirmed: 'approved', pending: 'pending', completed: 'done', cancelled: 'canceled', no_show: 'canceled' };
  if (!(status in mapped)) throw new Error('وضعیت مشاوره نامعتبر است');
  return mapped[status];
}
const digits = (value: unknown) => String(value ?? '').replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
const phone = (value: unknown) => digits(value).replace(/\D/g, '').replace(/^(0098|98)(?=9\d{9}$)/, '').replace(/^0(?=9\d{9}$)/, '');
export function matchingRows(rows: unknown[][], booking: any): number[] {
  const exact = rows.flatMap((r, i) => String(r[ID_COLUMN_INDEX] ?? '') === booking.id ? [i + 1] : []);
  if (exact.length) return exact;
  return rows.flatMap((r, i) => {
    if (i === 0 || r[ID_COLUMN_INDEX]) return [];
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
      ...(rows[n - 1][ID_COLUMN_INDEX] !== booking.id ? [{ range: `${TAB}!${ID_COLUMN}${n}`, values: [[booking.id]] }] : []),
    ]);
    return { data, values: [], matched: matches.length };
  }
  // J:AE belong to staff follow-up, products, codes and payments; never overwrite them.
  const values = Array(ID_COLUMN_INDEX + 1).fill('');
  values.splice(0, 9, booking.full_name ?? '', booking.phone ?? '', booking.user_id ?? '', booking.email ?? '', '', ...timing, booking.description ?? '');
  values[ID_COLUMN_INDEX] = booking.id;
  return { data: [], values: [values], matched: 0 };
}
// Sheets may return a date/time as an ISO string or as a spreadsheet serial.
function appointmentKey(row: unknown[]) {
  const rawDate = digits(row[5]), rawTime = digits(row[6]);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate
    : /^\d+(?:\.\d+)?$/.test(rawDate) && Number(rawDate) > 40000
    ? new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(rawDate)) * 86400000).toISOString().slice(0, 10) : null;
  const minute = /^\d{1,2}:\d{2}/.test(rawTime) ? Number(rawTime.split(':')[0]) * 60 + Number(rawTime.split(':')[1])
    : /^0(?:\.\d+)?$/.test(rawTime) ? Math.round(Number(rawTime) * 1440) : null;
  return day && minute !== null ? `${day}:${String(minute).padStart(4, '0')}` : null;
}
export function consultationSortRequests(rows: unknown[][], sheetId: number) {
  const first = rows.findIndex((r, i) => i > 0 && /^[a-f0-9-]{36}$/i.test(String(r[ID_COLUMN_INDEX] ?? '')));
  if (first < 0) return [];
  const sortable = (row: unknown[]) => /^\d{4}-\d{2}-\d{2}$/.test(digits(row[5])) && /^\d{2}:\d{2}$/.test(digits(row[6]));
  const requests: any[] = [];
  // Hand-entered or historical rows are fixed barriers, not global sync failures.
  let start = first;
  while (start < rows.length) {
    if (!sortable(rows[start])) { start++; continue; }
    let end = start + 1;
    while (end < rows.length && sortable(rows[end])) end++;
    const indices = Array.from({ length: end - start }, (_, i) => start + i);
    const desired = [...indices].sort((a, b) => appointmentKey(rows[a])!.localeCompare(appointmentKey(rows[b])!) || a - b);
    if (!desired.every((value, i) => value === indices[i])) {
      // Native sorting is atomic and moves every column, including staff notes.
      requests.push({ sortRange: { range: { sheetId, startRowIndex: start, endRowIndex: end }, sortSpecs: [
        { dimensionIndex: 5, sortOrder: 'ASCENDING' }, { dimensionIndex: 6, sortOrder: 'ASCENDING' },
      ] } });
    }
    start = end;
  }
  return requests;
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
  const sheet = await call(`/values/${TAB}!A:AF`);
  // Re-read the saved booking after the sheet read, rather than using a client status.
  const { data: booking, error } = await client.from('consultation_bookings').select('id,full_name,phone,user_id,email,status,description,slot:consultation_slots(date,start_time)').eq('id', bookingId).single();
  if (error || !booking) throw new Error('رزرو مشاوره یافت نشد');
  const plan = sheetPlan(sheet.values ?? [], booking);
  if (plan.data.length) await call('/values:batchUpdate', 'POST', { valueInputOption: 'RAW', data: plan.data });
  if (plan.values.length) await call(`/values/${TAB}!A:AF:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', { values: plan.values });
  const latestSheet = await call(`/values/${TAB}!A:AF`);
  const metadata = await call('?fields=sheets(properties(sheetId,title))');
  const properties = metadata.sheets?.find((s: any) => s.properties?.title === CONSULT_SHEET_TAB)?.properties;
  if (!properties) throw new Error('برگه مشاوره یافت نشد');
  const requests = consultationSortRequests(latestSheet.values ?? [], properties.sheetId);
  if (requests.length) await call(':batchUpdate', 'POST', { requests });
  return { synced: true, added: plan.values.length, updated: plan.data.length ? plan.matched : 0, sorted: requests.length };
}
