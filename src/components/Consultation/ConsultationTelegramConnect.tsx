import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

interface LinkStatus {
  bot_linked: boolean;
  business_ready: boolean;
  ready: boolean;
  bot_url: string;
  support_url: string;
}

interface Props {
  userId: number | string;
  sessionToken: string | null;
}

const Step: React.FC<{ done: boolean; title: string; hint: string; href: string; action: string; disabled?: boolean }> = ({ done, title, hint, href, action, disabled }) => (
  <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
    <div className="min-w-0">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
    {done ? (
      <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
        <CheckCircle className="h-4 w-4" />
        فعال است
      </span>
    ) : disabled ? (
      <Button size="sm" variant="outline" className="shrink-0" disabled>{action}</Button>
    ) : (
      <Button asChild size="sm" className="shrink-0">
        <a href={href} target="_blank" rel="noopener noreferrer">{action}</a>
      </Button>
    )}
  </div>
);

/** Asks an unlinked user to activate the bot and the personal support chat before booking. */
const ConsultationTelegramConnect: React.FC<Props> = ({ userId, sessionToken }) => {
  const { data } = useQuery({
    queryKey: ['consultation-telegram-link', String(userId)],
    queryFn: async () => {
      const res = await supabase.functions.invoke('consultation-telegram-link', {
        body: {},
        headers: sessionToken ? { 'x-session-token': sessionToken } : undefined,
      });
      if (res.error || !res.data || res.data.error) throw new Error('link_status_unavailable');
      return res.data as LinkStatus;
    },
    // Keep checking while the user finishes the steps in Telegram.
    refetchInterval: (query) => (query.state.data?.ready || query.state.error ? false : 5000),
    refetchOnWindowFocus: true,
    retry: false,
  });

  // Booking never depends on this card: when the status is unknown it stays out of the way.
  if (!data || data.ready) return null;

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Send className="h-4 w-4" />
          اتصال تلگرام برای اطلاع‌رسانی مشاوره
        </CardTitle>
        <CardDescription>
          تأیید مشاوره و لینک جلسه در تلگرام برای شما ارسال می‌شود. برای دریافت آن، پیش از ثبت درخواست این دو مرحله را فعال کنید.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Step
          done={data.bot_linked}
          title="۱. ربات تلگرام آکادمی"
          hint="ربات را باز کنید و Start را بزنید."
          href={data.bot_url}
          action="فعال‌سازی ربات"
        />
        <Step
          done={data.business_ready}
          title="۲. چت شخصی پشتیبانی"
          hint="پیام آماده را در چت پشتیبانی فقط ارسال کنید."
          href={data.support_url}
          action="فعال‌سازی چت"
          disabled={!data.bot_linked}
        />
        <p className="text-xs text-muted-foreground">
          اگر تلگرام را وصل نکنید، نتیجه درخواست با پیامک به شما اطلاع داده می‌شود.
        </p>
      </CardContent>
    </Card>
  );
};

export default ConsultationTelegramConnect;
