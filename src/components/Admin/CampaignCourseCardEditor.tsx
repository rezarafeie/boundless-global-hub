import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Pencil } from 'lucide-react';
import { resolveLivePrice } from '@/lib/liveCoursePrice';
import { campaignPrice, percentageForPrice } from '@/lib/campaignCardPrice';

export default function CampaignCourseCardEditor({ discount }: { discount: any }) {
  const { token } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [base, setBase] = useState(0);
  const [form, setForm] = useState({ title: '', description: '', code: '', percentage: '0', price: '0' });
  const course = discount.courses;
  const edit = async () => {
    setLoading(true);
    try {
      const price = await resolveLivePrice(course);
      setBase(price);
      setForm({ title: discount.card_title ?? course.title, description: discount.card_description ?? course.description ?? '', code: discount.card_code ?? '', percentage: String(discount.discount_percentage), price: String(campaignPrice(price, discount.discount_percentage)) });
      setOpen(true);
    } catch { toast({ title: 'دریافت قیمت دوره انجام نشد', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  const save = useMutation({
    mutationFn: async () => {
      const percentage = Number(form.percentage);
      if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) throw new Error('درصد تخفیف باید بیشتر از صفر و حداکثر ۱۰۰ باشد');
      const { data, error } = await supabase.functions.invoke('bf-services-admin', {
        headers: token ? { 'x-session-token': token } : undefined,
        body: { action: 'course_update', id: discount.id, data: {
          card_title: form.title.trim() || null, card_description: form.description.trim() || null,
          card_code: form.code.trim() || null, discount_percentage: percentage,
        } },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
    },
    onSuccess: () => {
      for (const key of ['black-friday-discounts', 'campaign-courses', 'bf-landing-courses']) qc.invalidateQueries({ queryKey: [key] });
      setOpen(false); toast({ title: 'کارت دوره ذخیره شد' });
    },
    onError: (e: Error) => toast({ title: 'ذخیره انجام نشد', description: e.message, variant: 'destructive' }),
  });
  return <>
    <Button size="sm" variant="outline" disabled={loading || !course || !token} onClick={edit}><Pencil className="ml-1 h-4 w-4" />ویرایش کارت {course?.title}</Button>
    <Dialog open={open} onOpenChange={(value) => { if (!save.isPending) setOpen(value); }}>
      <DialogContent dir="rtl" className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>ویرایش کارت دوره</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">عنوان و توضیح فقط برای کارت کمپین هستند؛ قیمت اصلی دوره تغییر نمی‌کند.</p>
        <div className="space-y-3">
          <div><Label htmlFor="campaign-course-title">عنوان کارت دوره</Label><Input id="campaign-course-title" maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><Label htmlFor="campaign-course-description">توضیح کارت دوره</Label><Textarea id="campaign-course-description" maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <p className="text-sm">قیمت اصلی: {new Intl.NumberFormat('fa-IR').format(base)} تومان</p>
          <div><Label htmlFor="campaign-course-percentage">درصد تخفیف دوره</Label><Input id="campaign-course-percentage" type="number" min={0.000001} max={100} step="any" value={form.percentage} onChange={(e) => setForm({ ...form, percentage: e.target.value, price: String(campaignPrice(base, Number(e.target.value))) })} /></div>
          <div><Label htmlFor="campaign-course-price">قیمت نهایی کمپین (تومان)</Label><Input id="campaign-course-price" disabled={base <= 0} type="number" min={0} max={base - 1} value={form.price} onChange={(e) => {
            let percentage = form.percentage;
            try { percentage = String(percentageForPrice(base, e.target.value === '' ? NaN : Number(e.target.value))); } catch { percentage = '0'; }
            setForm({ ...form, price: e.target.value, percentage });
          }} /></div>
          <p className="text-xs text-muted-foreground">قیمت نهایی با درصد تخفیف ذخیره می‌شود و هنگام فعال بودن کمپین در پرداخت اعمال می‌شود. برای دوره دلاری، با تغییر نرخ ارز قیمت هم تغییر می‌کند.</p>
          <div><Label htmlFor="campaign-course-code">کد نمایشی کارت (اختیاری)</Label><Input id="campaign-course-code" dir="ltr" maxLength={100} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /><p className="mt-1 text-xs text-muted-foreground">تخفیف دوره خودکار است؛ این کد یک کوپن جدید ایجاد نمی‌کند.</p></div>
        </div>
        <div className="flex gap-2"><Button disabled={save.isPending} onClick={() => save.mutate()}>ذخیره کارت دوره</Button><Button variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>انصراف</Button></div>
      </DialogContent>
    </Dialog>
  </>;
}