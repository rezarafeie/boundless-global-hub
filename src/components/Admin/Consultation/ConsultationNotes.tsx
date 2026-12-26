import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { notesForConsultation } from '@/lib/consultationNotes';

interface Props { bookingId: string; userId: number; enabled: boolean }

export default function ConsultationNotes({ bookingId, userId, enabled }: Props) {
  const { data: notes, isPending, isError, refetch } = useQuery({
    queryKey: ['consultation-notes', userId, bookingId],
    enabled,
    staleTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.from('crm_notes')
        .select('id,user_id,type,content,created_by,created_at')
        .eq('user_id', userId)
        .in('type', ['consultation', 'education_consultation'])
        .like('content', `%(${bookingId.slice(0, 8)}%`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return notesForConsultation(data ?? [], bookingId, userId);
    },
  });
  const date = (value: string) => new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'short',
  }).format(new Date(value));

  return <section className="space-y-3" dir="rtl" aria-label="یادداشت‌های این مشاوره">
    <h3 className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4" />یادداشت‌های این مشاوره</h3>
    {isPending ? <p role="status" className="text-sm text-muted-foreground">در حال دریافت یادداشت‌ها…</p>
      : isError ? <div role="alert" className="space-y-2 text-sm"><p>یادداشت‌ها دریافت نشد؛ دوباره تلاش کنید.</p><Button variant="outline" size="sm" onClick={() => refetch()}>دریافت دوباره یادداشت‌ها</Button></div>
      : notes?.length ? notes.map(note => <article key={note.id} className="rounded-lg bg-muted/50 p-4 space-y-3 text-sm">
        <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{note.content}</p>
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          {note.created_by && <span>ثبت‌کننده: {note.created_by}</span>}
          <time dateTime={note.created_at}>{date(note.created_at)}</time>
        </div>
      </article>) : <p className="text-sm text-muted-foreground">برای این جلسه یادداشتی ثبت نشده است.</p>}
  </section>;
}
