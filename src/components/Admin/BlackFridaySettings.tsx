import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Percent, Trash2 } from 'lucide-react';
import BlackFridayServicesManager from './BlackFridayServicesManager';
import CampaignCourseCardEditor from './CampaignCourseCardEditor';
import { useAuth } from '@/contexts/AuthContext';
import { campaigns, campaignTheme } from '@/lib/campaign';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const BlackFridaySettings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const writeDiscount = async (body: unknown) => {
    const { data, error } = await supabase.functions.invoke('bf-services-admin', { body, headers: token ? { 'x-session-token': token } : undefined });
    if (error || data?.error) throw new Error(data?.error || error?.message || 'ذخیره انجام نشد');
  };
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [discountPercentage, setDiscountPercentage] = useState<number>(20);

  // Fetch Black Friday settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['black-friday-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('black_friday_settings')
        .select('*')
        .eq('id', 1)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch courses
  const { data: courses } = useQuery({
    queryKey: ['courses-for-bf'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('id, title, slug')
        .eq('is_active', true)
        .order('title');
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch discounts
  const { data: discounts, isLoading: discountsLoading } = useQuery({
    queryKey: ['black-friday-discounts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('black_friday_discounts')
        .select('*, courses(id, title, description, price, slug, use_dollar_price, usd_price)')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  // Update settings mutation
  const updateSettings = useMutation({
    mutationFn: async (updates: any) => {
      const { error } = await supabase
        .from('black_friday_settings')
        .update(updates)
        .eq('id', 1);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['black-friday-settings'] });
      toast({
        title: 'تنظیمات کمپین بروزرسانی شد',
        description: 'تغییرات با موفقیت ذخیره شد',
      });
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: 'خطا در بروزرسانی',
        description: 'لطفا دوباره تلاش کنید',
      });
    },
  });

  // Add discount mutation
  const addDiscount = useMutation({
    mutationFn: async () => {
      await writeDiscount({ action: 'course_create', course_id: selectedCourseId, discount_percentage: discountPercentage });
    },
    onSuccess: () => {
      for (const key of ['black-friday-discounts', 'campaign-courses', 'bf-landing-courses']) queryClient.invalidateQueries({ queryKey: [key] });
      setSelectedCourseId('');
      setDiscountPercentage(20);
      toast({
        title: 'تخفیف اضافه شد',
        description: 'تخفیف دوره با موفقیت ثبت شد',
      });
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: 'خطا در افزودن تخفیف',
        description: 'این دوره قبلا اضافه شده یا خطایی رخ داده است',
      });
    },
  });

  // Remove discount mutation
  const removeDiscount = useMutation({
    mutationFn: async (discountId: string) => {
      await writeDiscount({ action: 'course_delete', id: discountId });
    },
    onSuccess: () => {
      for (const key of ['black-friday-discounts', 'campaign-courses', 'bf-landing-courses']) queryClient.invalidateQueries({ queryKey: [key] });
      toast({
        title: 'تخفیف حذف شد',
        description: 'تخفیف دوره با موفقیت حذف شد',
      });
    },
    onError: () => toast({ title: 'حذف تخفیف انجام نشد', variant: 'destructive' }),
  });

  const campaign = campaignTheme((settings as any)?.campaign_type);

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>تنظیمات کمپین</CardTitle>
          <CardDescription>
            نوع کمپین، زمان‌بندی و تخفیف‌های ویژه
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>نوع کمپین</Label>
            <Select value={campaign.type} onValueChange={(v) => updateSettings.mutate({ campaign_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.values(campaigns).map((c) => <SelectItem key={c.type} value={c.type}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">نوار بالای سایت، نشان دوره‌ها و صفحه کمپین با طراحی همین کمپین نمایش داده می‌شوند.</p>
          </div>

          {/* Enable/Disable Switch */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>فعال‌سازی کمپین {campaign.name}</Label>
              <p className="text-sm text-muted-foreground">
                با فعال‌سازی، نوار بالای سایت، صفحه <span dir="ltr">{campaign.path}</span> و قیمت‌های تخفیفی نمایش داده می‌شوند
              </p>
            </div>
            <Switch
              checked={settings?.is_enabled || false}
              onCheckedChange={(checked) => updateSettings.mutate({ is_enabled: checked })}
            />
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label htmlFor="start_date">تاریخ شروع</Label>
            <Input
              id="start_date"
              type="datetime-local"
              value={settings?.start_date ? new Date(settings.start_date).toISOString().slice(0, 16) : ''}
              onChange={(e) => updateSettings.mutate({ start_date: new Date(e.target.value).toISOString() })}
            />
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <Label htmlFor="end_date">تاریخ پایان</Label>
            <Input
              id="end_date"
              type="datetime-local"
              value={settings?.end_date ? new Date(settings.end_date).toISOString().slice(0, 16) : ''}
              onChange={(e) => updateSettings.mutate({ end_date: new Date(e.target.value).toISOString() })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Add Course Discount */}
      <Card>
        <CardHeader>
          <CardTitle>افزودن تخفیف دوره</CardTitle>
          <CardDescription>
            انتخاب دوره و درصد تخفیف برای کمپین
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>انتخاب دوره</Label>
            <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
              <SelectTrigger>
                <SelectValue placeholder="دوره را انتخاب کنید" />
              </SelectTrigger>
              <SelectContent>
                {courses?.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="discount">درصد تخفیف (%)</Label>
            <div className="flex gap-2">
              <Input
                id="discount"
                type="number"
                min="1"
                max="100"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                className="flex-1"
              />
              <Button
                onClick={() => addDiscount.mutate()}
                disabled={!selectedCourseId || addDiscount.isPending}
              >
                {addDiscount.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Percent className="h-4 w-4 ml-2" />
                    افزودن
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Discounts */}
      <Card>
        <CardHeader>
          <CardTitle>تخفیف‌های فعال</CardTitle>
          <CardDescription>
            لیست دوره‌های دارای تخفیف کمپین
          </CardDescription>
        </CardHeader>
        <CardContent>
          {discountsLoading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : discounts && discounts.length > 0 ? (
            <div className="space-y-2">
              {discounts.map((discount: any) => (
                <div
                  key={discount.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary px-3 py-1 rounded-md font-bold">
                      {new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(discount.discount_percentage)}٪
                    </div>
                    <span className="font-medium">{discount.card_title || discount.courses?.title}</span>
                  </div>
                  <CampaignCourseCardEditor discount={discount} />
                  <Button
                    aria-label={`حذف تخفیف ${discount.courses?.title}`}
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDiscount.mutate(discount.id)}
                    disabled={removeDiscount.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              هنوز هیچ تخفیفی تعریف نشده است
            </p>
          )}
        </CardContent>
      </Card>

      <BlackFridayServicesManager campaign={campaign} />
    </div>
  );
};

export default BlackFridaySettings;