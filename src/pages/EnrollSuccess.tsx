import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle, XCircle, ExternalLink, RefreshCw, MessageSquare, Send, Phone, Zap, Brain, User, CreditCard, Clock, Lock, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { paymentCallbackGateway } from '@/lib/paymentCallbackGateway';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { enrollmentAuthService, EnrollmentAuthData } from '@/lib/enrollmentAuthService';
import { esanjService } from '@/lib/esanjService';
import { openInNewTab } from '@/lib/utils';
import { toast } from 'sonner';
import MainLayout from '@/components/Layout/MainLayout';
import StartCourseSection from '@/components/StartCourseSection';
import { TelegramCoachWizard } from '@/components/TelegramCoachWizard';
import { Bot } from 'lucide-react';

interface VerificationResult {
  success: boolean;
  refId?: string;
  course?: any;
  enrollment?: any;
  woocommerceOrderId?: number;
  error?: string;
  code?: string;
}

interface TestEnrollment {
  id: string
  test_id: string
  phone: string
  full_name: string
  email: string
  payment_status: string
  payment_amount: number
  enrollment_status: string
  esanj_employee_id?: number
  esanj_uuid?: string
  birth_year?: number
  sex?: string
  tests: {
    title: string
    test_id: number
    price: number
  }
}

interface TestEnrollmentSuccessViewProps {
  testSlug: string | null
  phone: string | null
  enrollmentId: string | null
  status: string | null
  authority: string | null
}

// Test Enrollment Success Component 
const TestEnrollmentSuccessView: React.FC<TestEnrollmentSuccessViewProps> = ({ 
  testSlug, phone, enrollmentId, status, authority 
}) => {
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState<TestEnrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [processingMessage, setProcessingMessage] = useState('آزمون شما در حال آماده‌سازی است...');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (enrollmentId) {
      fetchEnrollment();
    } else {
      setLoading(false);
    }
  }, [enrollmentId]);

  // Auto-retry logic to check enrollment status and start processing if ready
  useEffect(() => {
    if (enrollment && enrollment.enrollment_status !== 'ready' && !isProcessing) {
      const interval = setInterval(() => {
        fetchEnrollment();
      }, 3000); // Check every 3 seconds

      return () => clearInterval(interval);
    }
  }, [enrollment, isProcessing]);

  // Check for auto-processing when enrollment loads
  useEffect(() => {
    console.log('Auto-processing useEffect triggered', { 
      enrollmentId: enrollment?.id, 
      enrollmentStatus: enrollment?.enrollment_status,
      birthYear: enrollment?.birth_year,
      sex: enrollment?.sex,
      isProcessing 
    });
    if (enrollment && enrollment.enrollment_status !== 'ready' && !isProcessing) {
      console.log('Calling checkAndAutoStartProcessing...');
      checkAndAutoStartProcessing();
    }
  }, [enrollment?.id]); // Only run when enrollment ID changes

  const checkAndAutoStartProcessing = async () => {
    console.log('checkAndAutoStartProcessing called');
    if (!enrollment || isProcessing) {
      console.log('Skipping auto-processing:', { 
        hasEnrollment: !!enrollment, 
        isProcessing
      });
      return;
    }

    // Skip if enrollment is ready AND has required data
    if (enrollment.enrollment_status === 'ready' && enrollment.birth_year && enrollment.sex) {
      console.log('Enrollment is ready with complete data, skipping auto-processing');
      return;
    }

    console.log('Checking auto-start processing for enrollment:', enrollment.id);
    
    try {
      // First check if enrollment already has birth_year and sex
      if (enrollment.birth_year && enrollment.sex) {
        console.log('Enrollment already has birth_year and sex, processing...');
        await processEsanjTest(enrollment.birth_year.toString(), enrollment.sex);
        return;
      }

      // Check if user has birth_year and sex in chat_users table
      const { data: chatUser, error: userError } = await supabase
        .from('chat_users')
        .select('birth_year, sex')
        .eq('phone', enrollment.phone)
        .single();

      console.log('Chat user data:', chatUser);

      // If user has complete data, start processing automatically
      if (chatUser && chatUser.birth_year && chatUser.sex) {
        console.log('Auto-starting processing with existing user data');
        setAge(chatUser.birth_year.toString());
        setSex(chatUser.sex);
        // Start processing with the user's existing data
        await processEsanjTest(chatUser.birth_year.toString(), chatUser.sex);
        return;
      }

      // If no data found locally, check Test Center database
      console.log('No local data found, checking Test Center database...');
      console.log('About to call check-esanj-employee with:', { phone: enrollment.phone, enrollmentId: enrollment.id });
      setProcessingMessage('جستجو در پایگاه داده مرکز سنجش...');
      
      const { data: esanjResult, error: esanjError } = await supabase.functions.invoke('check-esanj-employee', {
        body: { 
          phone: enrollment.phone,
          enrollmentId: enrollment.id
        }
      });

      console.log('check-esanj-employee response:', { esanjResult, esanjError });

      if (esanjError) {
        console.error('Error checking Esanj employee:', esanjError);
        setProcessingMessage('خطا در جستجوی اطلاعات');
        return;
      }

      if (esanjResult?.found) {
        console.log('Employee found in Test Center, data saved automatically');
        setProcessingMessage('اطلاعات از پایگاه داده مرکز سنجش بازیابی شد');
        // Refresh enrollment data to get the updated birth_year and sex
        await fetchEnrollment();
        // The updated data will trigger another call to this function
        return;
      } else {
        console.log('Employee not found in Test Center, manual input required');
        setProcessingMessage('نیاز به تکمیل اطلاعات');
      }
    } catch (error) {
      console.error('Error checking user data:', error);
      setProcessingMessage('خطا در بررسی اطلاعات');
    }
  };

  // Update UI when enrollment becomes ready AND has required data
  useEffect(() => {
    if (enrollment?.enrollment_status === 'ready' && enrollment.birth_year && enrollment.sex && !isReady) {
      setIsReady(true);
      setProcessingMessage('✅ آزمون شما آماده است!');
      toast.success('آزمون با موفقیت آماده شد');
    }
  }, [enrollment?.enrollment_status, enrollment?.birth_year, enrollment?.sex, isReady]);

  const fetchEnrollment = async () => {
    try {
      const { data, error } = await supabase
        .from('test_enrollments')
        .select(`
          *,
          tests!inner(
            id,
            title,
            test_id,
            price
          )
        `)
        .eq('id', enrollmentId)
        .single();

      if (error) {
        console.error('Error fetching enrollment:', error);
        return;
      }

      setEnrollment(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const processEsanjTest = async (userAge: string, userSex: string) => {
    console.log('Starting processEsanjTest with:', { userAge, userSex, enrollmentId: enrollment?.id });
    
    if (!enrollment) {
      console.error('No enrollment found');
      toast.error('اطلاعات ثبت‌نام یافت نشد');
      return;
    }

    setIsProcessing(true);
    setProcessingMessage('در حال ایجاد حساب کاربری...');
    
    try {
      // Convert age to birth year for storage
      const currentYear = new Date().getFullYear();
      const birthYear = currentYear - parseInt(userAge);
      
      console.log('Birth year conversion:', {
        userAge: userAge,
        currentYear: currentYear,
        gregorianBirthYear: birthYear,
        persianBirthYear: birthYear - 621
      });
      
      // Update chat_users table with birth_year and sex
      const { error: updateUserError } = await supabase
        .from('chat_users')
        .update({
          birth_year: birthYear, // Keep Gregorian year in database
          sex: userSex
        })
        .eq('phone', enrollment.phone);

      if (updateUserError) {
        console.error('Error updating user data:', updateUserError);
        // Continue anyway - not critical
      }

      // Find or create employee in Esanj
      // Convert Gregorian to Persian year for Esanj API (1997 -> 1376)
      const persianBirthYear = birthYear - 621;
      
      console.log('Esanj API call with Persian year:', persianBirthYear);
      
      const employee = await esanjService.findOrCreateEmployee(
        enrollment.phone,
        {
          name: enrollment.full_name,
          phone_number: enrollment.phone,
          birth_year: persianBirthYear, // Use Persian year for Esanj
          sex: userSex
        }
      );

      setProcessingMessage('در حال آماده‌سازی آزمون...');

      // Generate UUID for this test session
      const testUuid = crypto.randomUUID();

      // Update enrollment with Esanj details
      const { error: updateError } = await supabase
        .from('test_enrollments')
        .update({
          esanj_employee_id: employee.id,
          esanj_uuid: testUuid,
          birth_year: currentYear - parseInt(userAge),
          sex: userSex,
          enrollment_status: 'ready'
        })
        .eq('id', enrollment.id);

      if (updateError) {
        throw updateError;
      }

      setProcessingMessage('✅ آزمون با موفقیت آماده شد!');
      setShowEmployeeForm(false);
      setIsReady(true);
      
      // Refresh enrollment data
      await fetchEnrollment();
    } catch (error) {
      console.error('Error creating Esanj test:', error);
      toast.error('خطا در آماده‌سازی آزمون');
      setProcessingMessage('خطا در آماده‌سازی آزمون');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateEsanjTest = async () => {
    if (!enrollment) {
      toast.error('اطلاعات ثبت‌نام یافت نشد');
      return;
    }

    // If we don't have age and sex from state, ask for them
    if (!age || !sex) {
      toast.error('لطفاً تمام اطلاعات را وارد کنید');
      return;
    }

    // Validate age range
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
      toast.error('سن باید بین 1 تا 150 سال باشد');
      return;
    }

    await processEsanjTest(age, sex);
  };

  const handleStartTest = () => {
    if (enrollment?.enrollment_status === 'ready') {
      navigate(`/access?test=${enrollment.id}`);
    } else {
      setShowEmployeeForm(true);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>در حال بارگذاری...</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!enrollment) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-semibold mb-2">ثبت‌نام یافت نشد</h3>
              <p className="text-muted-foreground mb-4">
                اطلاعات ثبت‌نام شما یافت نشد.
              </p>
              <Button onClick={() => navigate('/tests')}>
                بازگشت به لیست آزمون‌ها
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-full bg-green-100 dark:bg-green-900/20">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              ثبت‌نام در آزمون موفقیت‌آمیز
            </h1>
            <p className="text-muted-foreground">
              ثبت‌نام شما در آزمون با موفقیت انجام شد
            </p>
          </div>

          {/* Birth Year and Sex Form - Show when data is missing, regardless of ready status */}
          {(!enrollment.birth_year || !enrollment.sex) && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>تکمیل اطلاعات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground mb-4">
                  برای آماده‌سازی آزمون، لطفاً اطلاعات زیر را تکمیل کنید:
                </p>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="age">سن</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="مثال: 28"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      disabled={isProcessing}
                      min="1"
                      max="150"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="sex">جنسیت</Label>
                    <Select value={sex} onValueChange={setSex} disabled={isProcessing}>
                      <SelectTrigger>
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">مرد</SelectItem>
                        <SelectItem value="female">زن</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  onClick={handleCreateEsanjTest} 
                  disabled={!age || !sex || isProcessing}
                  className="w-full"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      در حال آماده‌سازی...
                    </>
                  ) : (
                    'آماده‌سازی آزمون'
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Test Processing Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                وضعیت آزمون
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                {isReady ? (
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <CheckCircle className="h-6 w-6" />
                    <span className="font-medium text-lg">{processingMessage}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="font-medium">{processingMessage}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Start Test Section - Only show when ready AND has birth_year and sex */}
          {isReady && enrollment.birth_year && enrollment.sex && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>شروع آزمون</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <p className="text-green-600 font-medium">
                    آزمون شما آماده است! می‌توانید الان شروع کنید.
                  </p>
                  <Button onClick={handleStartTest} size="lg" className="w-full">
                    شروع آزمون
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Enrollment Details - Moved to last section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                جزئیات ثبت‌نام آزمون
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">نام:</span>
                  <span className="font-medium">{enrollment.full_name}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">تلفن:</span>
                  <span className="font-medium">{enrollment.phone}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">آزمون:</span>
                  <span className="font-medium">{enrollment.tests.title}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">مبلغ:</span>
                  <span className="font-medium">
                    {enrollment.tests.price === 0 ? 'رایگان' : `${enrollment.tests.price.toLocaleString('fa-IR')} تومان`}
                  </span>
                </div>
                
                {enrollment.birth_year && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">سال تولد:</span>
                    <span className="font-medium">{enrollment.birth_year}</span>
                  </div>
                )}
                
                {enrollment.sex && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">جنسیت:</span>
                    <span className="font-medium">{enrollment.sex === 'male' ? 'مرد' : 'زن'}</span>
                  </div>
                )}
                
                {/* Debug info - show when data is missing */}
                {(!enrollment.birth_year || !enrollment.sex) && (
                  <div className="flex items-center gap-2 text-amber-600">
                    <span className="text-sm">⚠️ اطلاعات تکمیلی ثبت نشده</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <Badge 
                  variant={enrollment.payment_status === 'completed' ? 'default' : 'secondary'}
                >
                  {enrollment.payment_status === 'completed' ? 'پرداخت موفق' : 'در انتظار پرداخت'}
                </Badge>
                <Badge 
                  variant={enrollment.enrollment_status === 'ready' ? 'default' : 'secondary'}
                >
                  {enrollment.enrollment_status === 'ready' ? 'آماده شروع' : 'در حال آماده‌سازی'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Action Section for non-ready enrollments */}
          {!isReady && enrollment.enrollment_status !== 'ready' && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>آماده‌سازی آزمون</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <p className="text-muted-foreground">
                    برای شروع آزمون، ابتدا باید اطلاعات تکمیلی را وارد کنید.
                  </p>
                  <Button onClick={handleStartTest} size="lg" className="w-full" disabled={isProcessing}>
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        در حال آماده‌سازی...
                      </>
                    ) : (
                      'آماده‌سازی آزمون'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Employee Form Modal */}
          <Dialog open={showEmployeeForm} onOpenChange={setShowEmployeeForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>تکمیل اطلاعات آزمون</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="age">سن</Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="مثال: 28"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    min="1"
                    max="150"
                  />
                </div>
                
                <div>
                  <Label htmlFor="sex">جنسیت</Label>
                  <Select value={sex} onValueChange={setSex}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب کنید" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">مرد</SelectItem>
                      <SelectItem value="female">زن</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleCreateEsanjTest}
                  disabled={isProcessing || !age || !sex}
                  className="w-full"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      در حال آماده‌سازی...
                    </>
                  ) : (
                    'آماده‌سازی آزمون'
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </MainLayout>
  );
};

const EnrollSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, login } = useAuth();
  
  const courseSlug = searchParams.get('course');
  const testSlug = searchParams.get('test');
  const email = searchParams.get('email');
  const phone = searchParams.get('phone');
  // Handle both 'Authority' (capital A from Zarinpal) and 'authority' (lowercase)
  const authority = searchParams.get('Authority') || searchParams.get('authority');
  const status = searchParams.get('Status') || searchParams.get('status');
  const enrollmentId = searchParams.get('enrollment');
  // Zibal returns trackId, success, status, orderId as query params
  const zibalTrackId = searchParams.get('trackId');
  const gateway = searchParams.get('gateway');
  const isZibal = gateway === 'zibal' || (gateway !== 'rafieipay' && !!zibalTrackId);
  const isRafieipay = gateway === 'rafieipay';
  const isSnapppay = gateway === 'snapppay';
  const isDigipay = gateway === 'digipay';
  const snapppayPaymentId = searchParams.get('payment');
  const rafieipayTrackId = searchParams.get('track_id');
  const rafieipayTransactionId = searchParams.get('transaction_id');
  // Rafiei Pay v2 returns the payment id on the callback; the server re-reads
  // the authoritative state with payments-get (query params are never trusted).
  const rafieipayPaymentId =
    searchParams.get('payment_id') || searchParams.get('id') || searchParams.get('paymentId');

  const [verifying, setVerifying] = useState(true);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [authenticating, setAuthenticating] = useState(false);
  const [smartActivated, setSmartActivated] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachFlags, setCoachFlags] = useState<{ enabled: boolean; required: boolean; supportLink?: string | null } | null>(null);
  const [courseLessons, setCourseLessons] = useState<Array<{ id: string; title: string; duration: number | null; lesson_number: number | null }>>([]);

  // FOMO countdown for the activation CTA — starts ticking once the page loads successfully
  const ACTIVATION_WINDOW_SECONDS = 15 * 60;
  const [activationSecondsLeft, setActivationSecondsLeft] = useState(ACTIVATION_WINDOW_SECONDS);
  useEffect(() => {
    if (!result?.success) return;
    const timer = setInterval(() => {
      setActivationSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [result?.success]);

  // Pull telegram coach flags from the course once we have a successful enrollment.
  // Some success paths (Zarinpal verify) don't include these columns in result.course,
  // so we fetch them defensively to drive the wizard launcher.
  useEffect(() => {
    const courseId = result?.enrollment?.course_id ?? result?.course?.id;
    if (!result?.success || !courseId) {
      setCoachFlags(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('courses')
        .select('rafiei_bot_followup_enabled, rafiei_bot_activation_required, support_link' as any)
        .eq('id', courseId)
        .maybeSingle();
      if (cancelled) return;
      const enabled = !!(data as any)?.rafiei_bot_followup_enabled;
      const required = !!(data as any)?.rafiei_bot_activation_required;
      setCoachFlags({ enabled, required, supportLink: (data as any)?.support_link });
      // Auto-open if required and not yet linked
      if (enabled && required && result.enrollment?.id) {
        const { data: e } = await supabase
          .from('enrollments')
          .select('telegram_chat_id' as any)
          .eq('id', result.enrollment.id)
          .maybeSingle();
        if (!cancelled && !(e as any)?.telegram_chat_id) {
          setCoachOpen(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [result?.success, result?.enrollment?.id, result?.enrollment?.course_id, result?.course?.id]);

  useEffect(() => {
    const courseId = result?.enrollment?.course_id ?? result?.course?.id;
    if (!result?.success || !courseId) {
      setCourseLessons([]);
      return;
    }

    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('course_lessons')
        .select('id, title, duration, lesson_number, order_index')
        .eq('course_id', courseId)
        .order('order_index', { ascending: true })
        .limit(8);

      if (!cancelled && !error) {
        setCourseLessons((data ?? []).map((lesson: any, index: number) => ({
          id: lesson.id,
          title: lesson.title,
          duration: lesson.duration,
          lesson_number: lesson.lesson_number ?? index + 1,
        })));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [result?.success, result?.enrollment?.course_id, result?.course?.id]);

  // Auto-authenticate user after successful enrollment
  useEffect(() => {
    if (result?.success && result?.enrollment && !user && !authenticating) {
      handleAutoAuthentication();
    }
  }, [result, user, authenticating]);

  // Automatic email sending removed - emails handled manually from admin panel

  // Check smart activation status
  useEffect(() => {
    if (result?.enrollment?.id) {
      const activationKey = `activations_${result.enrollment.id}`;
      const savedActivations = localStorage.getItem(activationKey);
      
      if (savedActivations) {
        try {
          const { smart } = JSON.parse(savedActivations);
          setSmartActivated(smart || false);
        } catch (error) {
          console.error('Error parsing saved activations:', error);
        }
      }
    }
  }, [result?.enrollment?.id]);

  // Function to replace user placeholders in smart activation telegram link
  const replacePlaceholders = (template: string, enrollment: any): string => {
    if (!template || !enrollment) return template;
    
    const fullName = enrollment.full_name || '';
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    return template
      .replace(/{name}/g, firstName)
      .replace(/{lastname}/g, lastName)
      .replace(/{phone}/g, enrollment.phone || '')
      .replace(/{email}/g, enrollment.email || '');
  };

  const handleAutoAuthentication = async () => {
    if (!result?.enrollment) return;
    
    try {
      setAuthenticating(true);
      console.log('🔐 Starting auto-authentication for enrollment:', result.enrollment.id);
      
      // Extract enrollment data for authentication
      const enrollmentAuthData: EnrollmentAuthData = {
        firstName: result.enrollment.full_name?.split(' ')[0] || '',
        lastName: result.enrollment.full_name?.split(' ').slice(1).join(' ') || '',
        email: result.enrollment.email || email || '',
        phone: result.enrollment.phone || '',
        countryCode: result.enrollment.country_code || '+98'
      };
      
      // Attempt automatic authentication
      const authResult = await enrollmentAuthService.createAndLoginAfterEnrollment(
        enrollmentAuthData,
        result.enrollment
      );
      
      if (authResult.success && authResult.user && authResult.token) {
        console.log('✅ Auto-authentication successful');
        
        // Store persistent session
        enrollmentAuthService.storePersistentSession(authResult.user, authResult.token);
        
        // Log in user through auth context
        login(authResult.user, authResult.token);
        
        toast({
          title: 'ورود موفق',
          description: authResult.isNewUser 
            ? 'حساب کاربری شما ایجاد و وارد شدید' 
            : 'با موفقیت وارد شدید',
          variant: 'default',
        });
        
      } else {
        console.warn('Auto-authentication failed:', authResult.error);
        // Don't show error to user, as manual login is still available
      }
    } catch (error) {
      console.error('Error during auto-authentication:', error);
      // Don't show error to user, as manual login is still available
    } finally {
      setAuthenticating(false);
    }
  };

  const updateEnrollmentWithChatUser = async () => {
    if (!user || !result?.enrollment) return;
    
    try {
      await supabase
        .from('enrollments')
        .update({ chat_user_id: parseInt(user.id) })
        .eq('id', result.enrollment.id);
    } catch (error) {
      console.error('Error updating enrollment with chat_user_id:', error);
    }
  };

  useEffect(() => {
    console.log('EnrollSuccess params:', { authority, enrollmentId, status, courseSlug, testSlug, email, phone, zibalTrackId, gateway });
    
    const routePayment = async () => {
    // Stored gateway wins over callback fields. Rafiei Pay may return a Zibal
    // trackId, which must never route its payment into the direct Zibal verifier.
    if (enrollmentId) {
      const table = testSlug ? 'test_enrollments' : 'enrollments';
      const { data: order } = await supabase.from(table).select('payment_method').eq('id', enrollmentId).maybeSingle();
      if (paymentCallbackGateway(gateway, zibalTrackId, order?.payment_method) === 'rafieipay') {
        await verifyRafieipayPayment();
        return;
      }
    }

    // Zibal callback (has trackId or gateway=zibal)
    if (isZibal && zibalTrackId && enrollmentId) {
      verifyZibalPayment();
      return;
    }

    // Rafiei Pay callback (gateway=rafieipay)
    if (isRafieipay && enrollmentId) {
      verifyRafieipayPayment();
      return;
    }

    // SnappPay installment callback (gateway=snapppay)
    if (isSnapppay && (snapppayPaymentId || enrollmentId)) {
      verifySnapppayPayment();
      return;
    }

    // DigiPay 6-installment callback (gateway=digipay)
    if (isDigipay && snapppayPaymentId) {
      verifyDigipayPayment();
      return;
    }


    if (authority && enrollmentId) {
      // Check if this is a free course
      if (authority === 'FREE_COURSE') {
        handleFreeCourseSuccess();
      } else if (authority === 'MANUAL_PAYMENT') {
        // Check if this is a manual payment that's already approved
        handleManualPaymentSuccess();
      } else if (status === 'OK' || status === 'NOK') {
        // Zarinpal payment - verify regardless of status to get proper error
        verifyPayment();
      } else {
        // Try to verify anyway for Zarinpal payments without status
        verifyPayment();
      }
    } else {
      setVerifying(false);
      setResult({
        success: false,
        error: 'پارامترهای پرداخت نامعتبر هستند'
      });
    }
    };
    void routePayment();
  }, [authority, enrollmentId, status, zibalTrackId, gateway, rafieipayPaymentId, rafieipayTransactionId, rafieipayTrackId]);

  const verifyZibalPayment = async () => {
    try {
      setVerifying(true);
      const isTestEnrollment = searchParams.get('test') !== null;
      const response = await supabase.functions.invoke('zibal-verify', {
        body: {
          trackId: zibalTrackId,
          enrollmentId,
          enrollmentType: isTestEnrollment ? 'test' : 'course'
        }
      });
      if (response.error) throw response.error;
      const { data } = response;
      setResult(data);
      if (data.success) {
        toast({
          title: 'پرداخت موفق',
          description: `ثبت‌نام شما با موفقیت انجام شد. کد رهگیری: ${data.refId}`,
        });
      } else {
        toast({
          title: 'خطا در تایید پرداخت',
          description: data.error || 'پرداخت تایید نشد',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Zibal verification error:', error);
      setResult({ success: false, error: 'خطا در تایید پرداخت' });
      toast({
        title: 'خطا',
        description: 'خطا در تایید پرداخت. لطفا با پشتیبانی تماس بگیرید.',
        variant: 'destructive',
      });
    } finally {
      setVerifying(false);
    }
  };

  const verifyDigipayPayment = async () => {
    try {
      setVerifying(true);
      const response = await supabase.functions.invoke('digipay-callback', {
        body: {
          paymentId: snapppayPaymentId,
          result: searchParams.get('result') || '',
          trackingCode: searchParams.get('trackingCode') || '',
          type: searchParams.get('type') || '0',
          amount: searchParams.get('amount') || '',
        },
      });
      const data = response.data ?? (await (response.error as any)?.context?.json?.().catch(() => null));
      if (!data) throw response.error;
      setResult(data);
      toast(data.success
        ? { title: 'پرداخت اقساطی موفق', description: `ثبت‌نام شما با موفقیت انجام شد. کد رهگیری: ${data.refId}` }
        : { title: 'خطا در تایید پرداخت', description: data.error || 'پرداخت تایید نشد', variant: 'destructive' });
    } catch (error) {
      console.error('DigiPay verification error:', error);
      setResult({ success: false, error: 'خطا در تایید پرداخت دیجی‌پی' });
    } finally {
      setVerifying(false);
    }
  };

  const verifySnapppayPayment = async () => {
    try {
      setVerifying(true);
      const response = await supabase.functions.invoke('snapppay-callback', {
        body: {
          paymentId: snapppayPaymentId,
          enrollmentId,
          state: searchParams.get('state') || 'OK',
        },
      });
      if (response.error) throw response.error;
      const { data } = response;
      setResult(data);
      if (data.success) {
        toast({
          title: 'پرداخت اقساطی موفق',
          description: `ثبت‌نام شما با موفقیت انجام شد. کد رهگیری: ${data.refId}`,
        });
      } else {
        toast({
          title: 'خطا در تایید پرداخت',
          description: data.error || 'پرداخت تایید نشد',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('SnappPay verification error:', error);
      setResult({ success: false, error: 'خطا در تایید پرداخت اسنپ‌پی' });
      toast({
        title: 'خطا',
        description: 'خطا در تایید پرداخت. لطفا با پشتیبانی تماس بگیرید.',
        variant: 'destructive',
      });
    } finally {
      setVerifying(false);
    }
  };

  const verifyRafieipayPayment = async () => {
    try {
      setVerifying(true);
      const isTestEnrollment = searchParams.get('test') !== null;
      const response = await supabase.functions.invoke('rafieipay-verify', {
        body: {
          enrollmentId,
          enrollmentType: isTestEnrollment ? 'test' : 'course',
          trackId: rafieipayTrackId,
          transactionId: rafieipayTransactionId,
          paymentId: rafieipayPaymentId,
        }
      });
      if (response.error) {
        if (response.error instanceof FunctionsHttpError) {
          const failure = await response.error.context.json().catch(() => null);
          throw new Error(failure?.error || 'استعلام رفیعی‌پی انجام نشد');
        }
        throw response.error;
      }
      const { data } = response;
      setResult(data);
      if (data.success) {
        toast({
          title: 'پرداخت موفق',
          description: `ثبت‌نام شما با موفقیت انجام شد. کد رهگیری: ${data.refId}`,
        });
      } else {
        toast({
          title: 'خطا در تایید پرداخت',
          description: data.error || 'پرداخت تایید نشد',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Rafiei Pay verification error:', error);
      const message = error instanceof Error ? error.message : 'خطا در تایید پرداخت';
      setResult({ success: false, error: message });
      toast({
        title: 'خطا',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleFreeCourseSuccess = async () => {
    try {
      setVerifying(true);
      
      // Fetch enrollment and course data
      const { data: enrollment, error: enrollmentError } = await supabase
        .from('enrollments')
        .select(`
          *,
          courses (
            id,
            title,
            slug,
            redirect_url,
            is_spotplayer_enabled,
            spotplayer_course_id,
            woocommerce_create_access,
            support_link,
            telegram_channel_link,
            gifts_link,
            enable_course_access,
            support_activation_required,
            telegram_activation_required,
            smart_activation_enabled,
            smart_activation_telegram_link,
            telegram_only_access,
            rafiei_bot_followup_enabled,
            rafiei_bot_activation_required,
            telegram_support_activation_enabled,
            bale_support_activation_enabled,
            telegram_course_access_via_bot_enabled
          )
        `)
        .eq('id', enrollmentId)
        .single();

      if (enrollmentError) throw enrollmentError;

      // Set result for free course
      setResult({
        success: true,
        refId: 'FREE_COURSE',
        course: enrollment.courses,
        enrollment: enrollment
      });
      
      toast({
        title: "✅ ثبت‌نام رایگان موفق",
        description: "ثبت‌نام شما در دوره رایگان با موفقیت انجام شد",
      });
    } catch (error) {
      console.error('Free course verification error:', error);
      setResult({
        success: false,
        error: 'خطا در تایید ثبت‌نام رایگان'
      });
      toast({
        title: "خطا",
        description: "خطا در تایید ثبت‌نام رایگان",
        variant: "destructive"
      });
    } finally {
      setVerifying(false);
    }
  };

  // Remove handleFreeTestSuccess since we're redirecting test enrollments

  const handleManualPaymentSuccess = async () => {
    try {
      setVerifying(true);
      
      // Fetch enrollment and course data
      const { data: enrollment, error: enrollmentError } = await supabase
        .from('enrollments')
        .select(`
          *,
          courses (
            id,
            title,
            slug,
            redirect_url,
            is_spotplayer_enabled,
            spotplayer_course_id,
            woocommerce_create_access,
            support_link,
            telegram_channel_link,
            gifts_link,
            enable_course_access,
            support_activation_required,
            telegram_activation_required,
            smart_activation_enabled,
            smart_activation_telegram_link,
            telegram_only_access,
            rafiei_bot_followup_enabled,
            rafiei_bot_activation_required,
            telegram_support_activation_enabled,
            bale_support_activation_enabled,
            telegram_course_access_via_bot_enabled
          )
        `)
        .eq('id', enrollmentId)
        .single();

      if (enrollmentError) throw enrollmentError;

      // Check if enrollment is actually approved
      if (enrollment.manual_payment_status === 'approved' && enrollment.payment_status === 'completed') {
        setResult({
          success: true,
          refId: 'MANUAL_PAYMENT_APPROVED',
          course: enrollment.courses,
          enrollment: enrollment,
          woocommerceOrderId: enrollment.woocommerce_order_id
        });
        
        toast({
          title: "✅ پرداخت تایید شد",
          description: "ثبت‌نام شما با موفقیت انجام شد و توسط ادمین تایید شده است",
        });
      } else {
        throw new Error('Manual payment not approved yet');
      }
    } catch (error) {
      console.error('Manual payment verification error:', error);
      setResult({
        success: false,
        error: 'پرداخت هنوز تایید نشده است'
      });
      toast({
        title: "انتظار تایید",
        description: "پرداخت شما هنوز توسط ادمین تایید نشده است",
        variant: "destructive"
      });
    } finally {
      setVerifying(false);
    }
  };

  const verifyPayment = async () => {
    try {
      setVerifying(true);
      
      // Detect if this is a test enrollment based on URL parameters
      const isTestEnrollment = searchParams.get('test') !== null;
      
      const response = await supabase.functions.invoke('zarinpal-verify', {
        body: {
          authority,
          enrollmentId,
          enrollmentType: isTestEnrollment ? 'test' : 'course'
        }
      });

      if (response.error) throw response.error;

      const { data } = response;
      setResult(data);
      
      if (data.success) {
        toast({
          title: "پرداخت موفق",
          description: `ثبت‌نام شما با موفقیت انجام شد. کد رهگیری: ${data.refId}`,
        });
      } else {
        toast({
          title: "خطا در تایید پرداخت",
          description: data.error || "پرداخت تایید نشد",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setResult({
        success: false,
        error: 'خطا در تایید پرداخت'
      });
      toast({
        title: "خطا",
        description: "خطا در تایید پرداخت. لطفا با پشتیبانی تماس بگیرید.",
        variant: "destructive"
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleEnterCourse = () => {
    if (result?.course?.redirect_url) {
      window.open(result.course.redirect_url, '_blank');
    }
  };

  // Route to Telegram bot deep link when bot activation is enabled for this course.
  const resolveTelegramUrl = async (originalUrl: string, kind: 'support' | 'telegram'): Promise<string | null> => {
    const c: any = result?.course;
    const enrollment: any = result?.enrollment;
    if (!c || !enrollment) return originalUrl;
    const useBot = kind === 'support'
      ? !!c.telegram_support_activation_enabled
      : !!c.telegram_course_access_via_bot_enabled;
    if (!useBot) return originalUrl;
    const uid = user?.id ? Number(user.id) : (enrollment.chat_user_id ?? null);
    if (!uid || !c.id) {
      toast({
        title: 'خطا در ساخت لینک ربات',
        description: 'شناسه کاربر یا دوره پیدا نشد. لطفاً صفحه را رفرش کنید و دوباره بزنید.',
        variant: 'destructive'
      });
      return null;
    }
    try {
      const { data, error } = await supabase.functions.invoke('support-activation-create', {
        body: { user_id: uid, course_id: c.id, enrollment_id: enrollment.id },
      });
      if (error) throw error;
      const link = (data as any)?.activation?.bot_deep_link as string | undefined;
      if (link) return link;
    } catch (e) {
      console.error('bot deep link fetch failed', e);
    }
    toast({
      title: 'خطا در ساخت لینک ربات',
      description: 'لینک مستقیم پشتیبانی باز نشد؛ لطفاً چند لحظه دیگر دوباره تلاش کنید.',
      variant: 'destructive'
    });
    return null;
  };

  // Bale messenger activation (opt-in per course)
  const openBaleActivation = async () => {
    const c: any = result?.course;
    const enrollment: any = result?.enrollment;
    const uid = user?.id ? Number(user.id) : (enrollment?.chat_user_id ?? null);
    if (!c?.id || !uid) {
      toast({
        title: 'خطا در ساخت لینک بله',
        description: 'شناسه کاربر یا دوره پیدا نشد. لطفاً صفحه را رفرش کنید.',
        variant: 'destructive'
      });
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke('support-activation-create', {
        body: { user_id: uid, course_id: c.id, enrollment_id: enrollment?.id ?? null },
      });
      if (error) throw error;
      const link = (data as any)?.bale_link as string | undefined;
      if (link) {
        openInNewTab(link);
        return;
      }
    } catch (e) {
      console.error('bale activation link failed', e);
    }
    toast({
      title: 'خطا در ساخت لینک بله',
      description: 'لطفاً چند لحظه دیگر دوباره تلاش کنید.',
      variant: 'destructive'
    });
  };



  const handleRetry = () => {
    setVerifying(true);
    verifyPayment();
  };

  if (verifying) {
    // For free courses, show a skeleton of the success page (snappier UX)
    if (authority === 'FREE_COURSE') {
      return (
        <MainLayout>
          <div className="container mx-auto px-4 py-8 min-w-0">
            <div className="max-w-2xl mx-auto min-w-0">
              <Card className="bg-card/80 backdrop-blur-sm border shadow-xl">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-2xl text-green-700 dark:text-green-400 mb-2">
                    🎉 ثبت‌نام موفقیت‌آمیز!
                  </CardTitle>
                  <p className="text-muted-foreground">
                    در حال آماده‌سازی اطلاعات دوره...
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <div className="h-24 w-full rounded-xl bg-muted animate-pulse" />
                    <div className="h-40 w-full rounded-xl bg-muted animate-pulse" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="h-14 rounded-lg bg-muted animate-pulse" />
                      <div className="h-14 rounded-lg bg-muted animate-pulse" />
                    </div>
                    <div className="h-32 w-full rounded-xl bg-muted animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </MainLayout>
      );
    }
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
                <h2 className="text-xl font-semibold mb-2">در حال تایید پرداخت</h2>
                <p className="text-muted-foreground">
                  لطفا صبر کنید، پرداخت شما در حال تایید است...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // If this is a test enrollment, show test enrollment success components
  if (testSlug) {
    return <TestEnrollmentSuccessView 
      testSlug={testSlug} 
      phone={phone} 
      enrollmentId={enrollmentId} 
      status={status} 
      authority={authority} 
    />
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8 min-w-0">
        <div className="max-w-2xl mx-auto min-w-0">
          {result?.success ? (
            // Success State
            <Card className="overflow-hidden border-border bg-card shadow-sm">
              <CardHeader className="px-6 pb-5 pt-9 text-center sm:px-8">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-soft">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <CardTitle className="mb-2 text-2xl text-foreground">
                  ثبت‌نام شما با موفقیت انجام شد
                </CardTitle>
                <p className="text-muted-foreground">
                  {result.course?.title ? `ثبت‌نام شما در «${result.course.title}» تأیید شد.` : 'پرداخت شما تأیید شد و ثبت‌نام تکمیل گردید.'}
                </p>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Final activation */}
                {result.course && ((result.course.support_activation_required && !result.course.smart_activation_enabled) || result.course.smart_activation_enabled || result.course.telegram_activation_required || result.course.telegram_support_activation_enabled) && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-5 sm:p-6">
                    <div className="mb-6 flex items-start gap-3 sm:gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-card shadow-sm">
                        <Lock className="h-6 w-6 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1 text-right">
                        <Badge variant="outline" className="mb-2 border-primary/25 bg-card text-primary">مرحله نهایی</Badge>
                        <h3 className="text-lg font-bold text-foreground sm:text-xl">فعال‌سازی دسترسی به دوره</h3>
                        <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
                          برای دسترسی به دوره، پشتیبانی تلگرام را فعال کنید. بلافاصله پس از فعال‌سازی، همه جلسات برای شما باز می‌شوند.
                        </p>
                      </div>
                    </div>

                    {(() => {
                      const smartReady = !!result.course.smart_activation_enabled && !!result.course.smart_activation_telegram_link;
                      const smartPending = smartReady && !smartActivated;
                      const botSupport = !result.course.smart_activation_enabled && !!result.course.telegram_support_activation_enabled;

                      if (smartReady && smartActivated) {
                        return (
                          <div className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-success/30 bg-success-soft p-4 font-bold text-success">
                            <CheckCircle className="h-5 w-5" />
                            فعال‌سازی با موفقیت انجام شد
                          </div>
                        );
                      }

                      if (!smartPending && !botSupport) return null;

                      const timerMM = String(Math.floor(activationSecondsLeft / 60)).padStart(2, '0');
                      const timerSS = String(activationSecondsLeft % 60).padStart(2, '0');
                      const faDigits = (s: string) => s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

                      return (
                        <>
                          <Button
                            type="button"
                            onClick={smartPending
                              ? async () => {
                                  if (!result.enrollment?.id) return;
                                  const activationKey = `activations_${result.enrollment.id}`;
                                  const savedActivations = localStorage.getItem(activationKey);
                                  let activations = { support: false, telegram: false, smart: false };
                                  if (savedActivations) {
                                    try {
                                      activations = JSON.parse(savedActivations);
                                    } catch (error) {
                                      console.error('Error parsing saved activations:', error);
                                    }
                                  }
                                  activations.smart = true;
                                  localStorage.setItem(activationKey, JSON.stringify(activations));
                                  setSmartActivated(true);
                                  const rawUrl = replacePlaceholders(result.course.smart_activation_telegram_link, result.enrollment);
                                  const finalUrl = await resolveTelegramUrl(rawUrl, 'support');
                                  if (finalUrl) window.location.href = finalUrl;
                                }
                              : async () => {
                                  const finalUrl = await resolveTelegramUrl('', 'support');
                                  // Same-tab navigation: in-app browsers (Instagram) block new tabs opened after an await
                                  if (finalUrl) window.location.href = finalUrl;
                                }}
                            size="lg"
                            className="mt-6 h-16 w-full gap-2 rounded-lg bg-primary text-base font-bold text-primary-foreground shadow-sm hover:bg-primary/90 sm:gap-3 sm:text-lg"
                          >
                            <Send className="h-5 w-5 shrink-0 sm:h-5 sm:w-5" />
                            فعال‌سازی پشتیبانی و ورود به دوره
                          </Button>
                          <p className="mt-2 text-center text-xs text-muted-foreground">
                            این مرحله کمتر از یک دقیقه زمان می‌برد
                          </p>

                          {result.course.bale_support_activation_enabled && (
                            <Button
                              type="button"
                              variant="outline"
                              size="lg"
                              onClick={openBaleActivation}
                              className="mt-3 h-12 w-full gap-2 rounded-lg font-bold"
                            >
                              <Send className="h-4 w-4 shrink-0" />
                              فعال‌سازی در پیام‌رسان بله (بدون فیلترشکن)
                            </Button>
                          )}

                          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4 flex-shrink-0 text-primary" />
                            {activationSecondsLeft > 0 ? (
                              <span>
                                فرصت فعال‌سازی رایگان:{' '}
                                <span dir="ltr" className="inline-block font-vazir tabular-nums font-bold text-foreground">
                                  {faDigits(`${timerMM}:${timerSS}`)}
                                </span>
                              </span>
                            ) : (
                              <span>برای بررسی وضعیت فعال‌سازی، دکمه بالا را انتخاب کنید.</span>
                            )}
                          </div>
                        </>
                      );
                    })()}

                    {/* Secondary requirements */}
                    {result.course.support_activation_required && !result.course.smart_activation_enabled && !result.course.telegram_support_activation_enabled && (
                        <div className="mt-4 flex items-center gap-2 rounded-lg bg-card p-3 text-sm text-muted-foreground">
                          <div className="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                        <span>فعال‌سازی پشتیبانی (اجباری)</span>
                      </div>
                    )}

                    {result.course.telegram_activation_required && result.course.telegram_channel_link && (
                      <button
                        type="button"
                        onClick={async () => {
                          const finalUrl = await resolveTelegramUrl(result.course.telegram_channel_link!, 'telegram');
                          if (finalUrl) openInNewTab(finalUrl);
                        }}
                        className="mt-3 flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-right transition-colors hover:bg-accent"
                      >
                          <Send className="h-4 w-4 flex-shrink-0 text-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-foreground">عضویت در کانال تلگرام (اجباری)</p>
                          <p className="text-xs text-muted-foreground">برای اطلاع‌رسانی‌های دوره حتماً عضو شوید</p>
                        </div>
                        <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      </button>
                    )}

                    {result.course.telegram_activation_required && !result.course.telegram_channel_link && (
                        <div className="mt-4 flex items-center gap-2 rounded-lg bg-card p-3 text-sm text-muted-foreground">
                          <div className="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                        <span>عضویت در کانال تلگرام (اجباری)</span>
                      </div>
                    )}
                  </div>
                )}

                {result.course?.telegram_only_access && (
                  <div className="border-t border-border pt-6">
                      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 shrink-0 text-primary" />
                          <h3 className="text-sm font-bold text-foreground sm:text-base">فهرست جلسات دوره</h3>
                        </div>
                        <Badge variant="secondary" className="w-fit whitespace-nowrap px-3 py-1 text-xs">پس از فعال‌سازی باز می‌شود</Badge>
                      </div>
                    <div className="relative max-h-48 overflow-hidden" aria-label="پیش‌نمایش قفل‌شده جلسات دوره">
                      <div className="space-y-2">
                      {courseLessons.length > 0 ? courseLessons.slice(0, 5).map((lesson, index) => (
                        <div key={lesson.id} className={`flex min-h-14 items-center gap-3 rounded-lg border border-border bg-muted/35 px-3 py-2.5 ${index > 2 ? 'opacity-50' : ''}`}>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-xs font-bold text-muted-foreground">
                            {new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(lesson.lesson_number ?? index + 1)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">{lesson.title}</p>
                            {lesson.duration ? <p className="mt-0.5 text-xs text-muted-foreground">{new Intl.NumberFormat('fa-IR').format(lesson.duration)} دقیقه</p> : null}
                          </div>
                          <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </div>
                      )) : (
                        <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 p-5 text-sm text-muted-foreground">
                          <Lock className="h-4 w-4" />
                          فهرست کامل جلسات پس از فعال‌سازی نمایش داده می‌شود
                        </div>
                      )}
                      </div>
                      {courseLessons.length > 3 && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-20 items-end justify-center bg-gradient-to-t from-card via-card/90 to-transparent pb-1">
                          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                            +{new Intl.NumberFormat('fa-IR').format(courseLessons.length - 3)} جلسه دیگر
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-4 text-center text-xs text-muted-foreground">
                      همه جلسات بلافاصله پس از تأیید تلگرام در حساب آموزشی شما فعال می‌شوند.
                    </p>
                  </div>
                )}

                {/* Course Start Section - Only show if not telegram-only */}
                {!result.course?.telegram_only_access && (
                  <StartCourseSection 
                    enrollment={result.enrollment}
                    course={result.course}
                    onEnterCourse={handleEnterCourse}
                    userEmail={email || ''}
                    key={`course-section-${result.enrollment?.id}-${smartActivated}`}
                  />
                )}

                {/* Course Action Links (if activation requires not activated) */}
                {/* This will be rendered by StartCourseSection -> CourseActionLinks */}

                {/* Payment Details */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <h3 className="font-semibold text-green-800 dark:text-green-400 mb-3">جزئیات پرداخت</h3>
                  <div className="space-y-2 text-sm">
                    {/* Show different details based on payment type */}
                    {result.refId === 'FREE_COURSE' ? (
                      // Free course details
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">نوع دوره:</span>
                          <span className="font-medium text-green-600">رایگان</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">زمان ثبت‌نام:</span>
                          <span className="font-medium">{result.enrollment?.created_at ? new Intl.DateTimeFormat('fa-IR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }).format(new Date(result.enrollment.created_at)) : 'نامشخص'}</span>
                        </div>
                      </>
                    ) : result.refId === 'MANUAL_PAYMENT_APPROVED' ? (
                      // Manual payment details
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">مبلغ پرداختی:</span>
                          <span className="font-medium">{result.enrollment?.payment_amount ? new Intl.NumberFormat('fa-IR').format(result.enrollment.payment_amount) + ' تومان' : 'نامشخص'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">زمان تایید:</span>
                          <span className="font-medium">{result.enrollment?.approved_at ? new Intl.DateTimeFormat('fa-IR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }).format(new Date(result.enrollment.approved_at)) : 'نامشخص'}</span>
                        </div>
                        {result.enrollment?.receipt_url && (
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">رسید پرداخت:</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(result.enrollment.receipt_url, '_blank')}
                              className="h-8 px-3 text-xs"
                            >
                              مشاهده رسید
                            </Button>
                          </div>
                        )}
                      </>
                    ) : (
                      // Online payment details
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">کد رهگیری:</span>
                          <span className="font-mono font-medium">{result.refId}</span>
                        </div>
                      </>
                    )}
                    {result.woocommerceOrderId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">شماره سفارش:</span>
                        <span className="font-mono font-medium">{result.woocommerceOrderId}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ایمیل:</span>
                      <span className="font-medium">{email}</span>
                    </div>
                  </div>
                </div>

                {/* Course Details */}
                {result.course && (
                  <div className="bg-muted dark:bg-card/20 rounded-lg p-4 border border-border dark:border-border">
                    <h3 className="font-semibold text-foreground dark:text-muted-foreground mb-3">دوره ثبت‌نام شده</h3>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-medium">{result.course.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {result.course.description}
                        </p>
                      </div>
                      <Badge className="shrink-0 bg-muted dark:bg-card/50 text-foreground dark:text-muted-foreground border-border dark:border-border">
                        فعال
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Support Section */}
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-4 border border-primary/20 shadow-sm overflow-hidden">
                  <h3 className="font-semibold text-primary mb-4 flex items-center gap-2 text-base md:text-lg">
                    <MessageSquare className="h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
                    پشتیبانی و ارتباط با ما
                  </h3>
                   <div className="space-y-3 md:grid md:grid-cols-3 md:gap-3 md:space-y-0">
                     {/* Telegram Support Link - Always show */}
                     <a 
                       href="https://t.me/rafieiacademy" 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 md:gap-3 p-3 bg-card/80 rounded-lg hover:bg-card transition-all duration-200 border border-border/50 hover:shadow-md hover:border-primary/30 group min-w-0"
                     >
                       <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                         <Send className="h-4 w-4 text-primary" />
                       </div>
                       <div className="flex-1 min-w-0">
                         <p className="font-medium text-sm">تلگرام</p>
                         <p className="text-xs text-muted-foreground truncate">@rafieiacademy</p>
                       </div>
                       <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                     </a>

                    {/* Rafiei Messenger */}
                    <a 
                      href="https://academy.rafiei.co/messenger" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 md:gap-3 p-3 bg-card/80 rounded-lg hover:bg-card transition-all duration-200 border border-border/50 hover:shadow-md hover:border-primary/30 group min-w-0"
                    >
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                        <MessageSquare className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">رفیعی مسنجر</p>
                        <p className="text-xs text-muted-foreground truncate">پیام رسان آکادمی</p>
                      </div>
                      <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </a>

                    {/* Phone */}
                    <a 
                      href="tel:02128427131" 
                      className="flex items-center gap-2 md:gap-3 p-3 bg-card/80 rounded-lg hover:bg-card transition-all duration-200 border border-border/50 hover:shadow-md hover:border-primary/30 group min-w-0"
                    >
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                        <Phone className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">تماس تلفنی</p>
                        <p className="text-xs text-muted-foreground" dir="ltr">021-28427131</p>
                      </div>
                      <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            // Error State
            <Card className="bg-card/80 backdrop-blur-sm border shadow-xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                  <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <CardTitle className="text-2xl text-red-700 dark:text-red-400 mb-2">
                  خطا در پرداخت
                </CardTitle>
                <p className="text-muted-foreground">
                  {result?.error || 'پرداخت شما تایید نشد'}
                </p>
              </CardHeader>
              
              <CardContent>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6 border border-red-200 dark:border-red-800">
                  <h3 className="font-semibold text-red-800 dark:text-red-400 mb-2">دلایل احتمالی:</h3>
                  <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                    <li>• لغو پرداخت توسط کاربر</li>
                    <li>• عدم موجودی کافی</li>
                    <li>• خطا در درگاه پرداخت</li>
                    <li>• مشکل در اتصال اینترنت</li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleRetry}
                    variant="outline"
                    className="flex-1"
                  >
                    <RefreshCw className="h-4 w-4 ml-2" />
                    بررسی دوباره پرداخت
                  </Button>
                  <Button
                    onClick={() => {
                      const item = courseSlug ? `course=${encodeURIComponent(courseSlug)}` : testSlug ? `test=${encodeURIComponent(testSlug)}` : '';
                      if (item) window.location.href = `/enroll?${item}`;
                      else window.history.back();
                    }}
                    className="flex-1 bg-gradient-to-r from-primary to-foreground hover:from-primary/90 hover:to-foreground/90 text-primary-foreground"
                  >
                    {courseSlug || testSlug ? 'پرداخت دوباره یا با روش دیگر' : 'بازگشت'}
                  </Button>
                </div>

                <div className="mt-4 p-3 bg-muted dark:bg-card/20 rounded-lg text-sm text-foreground dark:text-muted-foreground border border-border dark:border-border">
                  <p className="font-medium mb-1">نیاز به کمک؟</p>
                  <p>
                    در صورت برداشت وجه، لطفا با کد رهگیری با پشتیبانی تماس بگیرید.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {coachFlags?.enabled && result?.enrollment?.id && (result?.enrollment?.course_id || result?.course?.id) && (
        <TelegramCoachWizard
          open={coachOpen}
          onClose={() => setCoachOpen(false)}
          enrollmentId={result.enrollment.id}
          courseId={result.enrollment.course_id ?? result.course?.id}
          courseTitle={result.course?.title}
          supportLink={coachFlags.supportLink}
          required={coachFlags.required}
          finishPath="/app/my-courses"
        />
      )}
    </MainLayout>
  );
};

export default EnrollSuccess;