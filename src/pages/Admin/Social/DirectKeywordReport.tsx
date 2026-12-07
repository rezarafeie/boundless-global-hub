import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type KeywordRow = { course_id: string; course_title: string; keyword: string | null; requests: number; completed: number };
type Props = { enabled: boolean; scope: string; loadReport: (body: unknown) => Promise<{ rows: KeywordRow[] }> };
const localTehran = (time: number) => new Date(time + 210 * 60000).toISOString().slice(0, 16);

export default function DirectKeywordReport({ enabled, scope, loadReport }: Props) {
  const [now] = useState(Date.now);
  const [params, setParams] = useSearchParams();
  const start = params.get('direct_start') || localTehran(now - 30 * 86400000);
  const end = params.get('direct_end') || localTehran(now);
  const startMs = Date.parse(`${start}:00+03:30`);
  const endMs = Date.parse(`${end}:00+03:30`);
  const valid = Number.isFinite(startMs) && Number.isFinite(endMs) && startMs < endMs;
  const update = (values: Record<string, string>) => setParams(previous => {
    const next = new URLSearchParams(previous);
    Object.entries(values).forEach(([key, value]) => next.set(key, value));
    return next;
  }, { replace: true });
  const report = useQuery({
    queryKey: ['direct-keyword-report', scope, start, end], enabled: enabled && valid,
    queryFn: () => loadReport({ action: 'direct_report', start: new Date(startMs).toISOString(), end: new Date(endMs).toISOString() }),
    staleTime: 60000,
  });
  const rows = report.data?.rows || [];
  const total = rows.reduce((sum, row) => sum + Number(row.requests), 0);
  const completed = rows.reduce((sum, row) => sum + Number(row.completed), 0);
  return <section className="space-y-4 border-t border-border pt-6" dir="rtl" aria-label="گزارش کلمه‌های کلیدی Direct">
    <h3 className="text-lg font-semibold">گزارش کلمه‌های کلیدی Direct</h3>
    <p className="text-sm text-muted-foreground">تعداد درخواست‌های یکتا و ثبت‌نام‌های تکمیل‌شده به تفکیک دوره و کلمهٔ کامنت. تلاش مجدد همان موبایل و دوره دوباره شمرده نمی‌شود؛ اولین کلمهٔ غیرخالی حفظ می‌شود.</p>
    <div className="flex flex-wrap gap-2">
      {[[1, 'یک ساعت'], [24, 'یک روز'], [168, 'یک هفته'], [720, 'یک ماه']].map(([hours, title]) =>
        <Button key={title} variant="outline" size="sm" onClick={() => {
          const time = Date.now();
          update({ direct_start: localTehran(time - Number(hours) * 3600000), direct_end: localTehran(time) });
        }}>{title}</Button>)}
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-2"><Label htmlFor="direct-report-start">از تاریخ و ساعت (تهران)</Label><Input id="direct-report-start" type="datetime-local" dir="ltr" value={start} onChange={e => update({ direct_start: e.target.value })} /></div>
      <div className="space-y-2"><Label htmlFor="direct-report-end">تا تاریخ و ساعت (تهران)</Label><Input id="direct-report-end" type="datetime-local" dir="ltr" value={end} onChange={e => update({ direct_end: e.target.value })} /></div>
    </div>
    {!valid && <p role="alert" className="text-destructive">بازهٔ زمانی معتبر انتخاب کنید.</p>}
    {report.isError && <p role="alert" className="text-destructive">{(report.error as Error).message}<Button variant="outline" size="sm" className="mr-2" onClick={() => report.refetch()}>تلاش دوباره</Button></p>}
    {valid && report.isFetching && <p role="status" className="text-sm text-muted-foreground">در حال دریافت گزارش…</p>}
    {valid && report.isSuccess && !report.isFetching && <>
      <p className="text-sm font-medium">{total.toLocaleString('fa-IR')} درخواست یکتا · {completed.toLocaleString('fa-IR')} ثبت‌نام تکمیل‌شده</p>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">در این بازه درخواستی ثبت نشده است.</p> :
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-right text-sm">
            <thead className="bg-muted/50"><tr>{['کلمهٔ کلیدی', 'دوره', 'درخواست یکتا', 'تکمیل‌شده'].map(title => <th key={title} className="p-3 whitespace-nowrap font-medium">{title}</th>)}</tr></thead>
            <tbody>{rows.map(row => <tr key={`${row.course_id}:${row.keyword || ''}`} className="border-t border-border">
              <td className="p-3 max-w-64 break-words [overflow-wrap:anywhere]">{row.keyword || 'بدون کلمهٔ کلیدی'}</td>
              <td className="p-3 min-w-36">{row.course_title}</td>
              <td className="p-3 tabular-nums">{Number(row.requests).toLocaleString('fa-IR')}</td>
              <td className="p-3 tabular-nums">{Number(row.completed).toLocaleString('fa-IR')}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      <Button variant="outline" size="sm" onClick={() => report.refetch()}>به‌روزرسانی گزارش</Button>
    </>}
    <p className="text-xs text-muted-foreground">برای تفکیک پست‌ها، کلمهٔ هر پست باید متفاوت باشد؛ پست‌های دارای یک کلمهٔ مشترک با هم جمع می‌شوند. درخواست‌های قدیمی بدون کلمهٔ کلیدی نمایش داده می‌شوند.</p>
  </section>;
}