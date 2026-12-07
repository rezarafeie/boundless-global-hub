import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Copy, Loader2 } from 'lucide-react';
import DirectKeywordReport from './DirectKeywordReport';

type DirectSettings = { template: string; default_template: string; endpoint: string; secret_configured: boolean };

export default function DirectServiceSettings() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<DirectSettings | null>(null);
  const [template, setTemplate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const call = async (body: unknown) => {
    const { data, error } = await supabase.functions.invoke('social-enrollment-admin', { body, headers: token ? { 'x-session-token': token } : undefined });
    if (error || data?.error) {
      let message = data?.error || error?.message || 'خطا';
      if (error && 'context' in error && error.context instanceof Response) {
        const details = await error.context.json().catch(() => null);
        if (details?.error) message = details.error;
      }
      throw new Error(message);
    }
    return data;
  };
  useEffect(() => {
    if (!token) return;
    call({ action: 'direct_get' }).then((d: DirectSettings) => { setData(d); setTemplate(d.template); }).catch(e => setError((e as Error).message));
  }, [token]);
  const save = async () => {
    setBusy(true);
    try { await call({ action: 'direct_save', template }); toast({ title: 'متن پیام Direct ذخیره شد' }); }
    catch (e) { toast({ title: 'ذخیره نشد', description: (e as Error).message, variant: 'destructive' }); }
    finally { setBusy(false); }
  };
  return <section className="space-y-4 border-t border-border pt-6" dir="rtl">
    <h2 className="text-xl font-semibold">ثبت‌نام از سرویس Direct</h2>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {data && <>
      <div className="space-y-2">
        <Label>آدرس اتصال Direct</Label>
        <div className="flex gap-2"><Input readOnly dir="ltr" value={data.endpoint} /><Button variant="outline" size="icon" title="کپی آدرس" aria-label="کپی آدرس Direct" onClick={async () => { await navigator.clipboard.writeText(data.endpoint); toast({ title: 'آدرس کپی شد' }); }}><Copy className="h-4 w-4" /></Button></div>
        <p className="text-sm text-muted-foreground">{data.secret_configured ? 'کلید X-Direct-Secret ذخیره شده است.' : 'کلید Direct هنوز ذخیره نشده است.'}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="direct-service-message">پیام پس از ثبت‌نام</Label>
        <Textarea id="direct-service-message" rows={5} value={template} onChange={e => setTemplate(e.target.value)} />
        <p className="text-xs text-muted-foreground" dir="ltr">{'{name} · {course_title} · {activation_link}'}</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={save} disabled={busy || !template.includes('{activation_link}')}>{busy && <Loader2 className="h-4 w-4 ml-2 animate-spin" />}ذخیره متن</Button>
        <Button variant="outline" onClick={() => setTemplate(data.default_template)}>متن پیش‌فرض</Button>
      </div>
    </>}
    <DirectKeywordReport enabled={!!token} scope={token || ''} loadReport={call} />
  </section>;
}
