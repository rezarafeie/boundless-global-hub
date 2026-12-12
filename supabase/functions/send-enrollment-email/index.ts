import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { supabase } from "../_shared/supabase.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GMAIL_CLIENT_ID = "242349790411-gkb8upvjoo1rcmtiru50mb9tu32eqt4g.apps.googleusercontent.com";
const GMAIL_CLIENT_SECRET = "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";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('📧 Send enrollment email function called');
    
    const requestBody = await req.text();
    console.log('📝 Request body:', requestBody);
    
    let enrollmentId;
    try {
      const parsed = JSON.parse(requestBody);
      enrollmentId = parsed.enrollmentId;
    } catch (parseError) {
      console.error('❌ Failed to parse request body:', parseError);
      throw new Error('Invalid request body format');
    }
    
    console.log('📝 Processing enrollment:', enrollmentId);

    // Get enrollment details with retry logic to handle race conditions
    let enrollment = null;
    let enrollmentError = null;
    
    // Retry up to 3 times with delays to handle race conditions
    for (let attempt = 1; attempt <= 3; attempt++) {
      console.log(`🔄 Attempt ${attempt} to fetch enrollment:`, enrollmentId);
      
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          courses (title, description, redirect_url)
        `)
        .eq('id', enrollmentId)
        .maybeSingle();

      if (data) {
        enrollment = data;
        enrollmentError = null;
        console.log(`✅ Enrollment found on attempt ${attempt}`);
        break;
      } else if (error && error.code !== 'PGRST116') {
        // If it's a real error (not just "no rows"), fail immediately
        enrollmentError = error;
        console.error(`❌ Database error on attempt ${attempt}:`, error);
        break;
      } else {
        // No data found, wait and retry
        console.log(`⏳ No enrollment found on attempt ${attempt}, waiting...`);
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        }
      }
    }

    if (enrollmentError || !enrollment) {
      console.error('❌ Enrollment not found after retries:', enrollmentError);
      throw new Error(`Enrollment not found after ${3} attempts`);
    }
    
    console.log('✅ Enrollment found:', enrollment.email, enrollment.courses?.title);

    // Get Gmail credentials
    const { data: credentials, error: credError } = await supabase
      .from('gmail_credentials')
      .select('*')
      .limit(1)
      .single();

    if (credError || !credentials) {
      console.log('No Gmail credentials configured, skipping email');
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Gmail not configured' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if token needs refresh
    let accessToken = credentials.access_token;
    const now = new Date();
    const expiresAt = new Date(credentials.token_expires_at);

    console.log('🕐 Token check - now:', now.toISOString(), 'expires:', expiresAt.toISOString());

    if (now >= expiresAt) {
      console.log('🔄 Token expired, refreshing...');
      // Refresh token
      const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: GMAIL_CLIENT_ID,
          client_secret: GMAIL_CLIENT_SECRET,
          refresh_token: credentials.refresh_token,
          grant_type: 'refresh_token',
        }),
      });

      const refreshData = await refreshResponse.json();
      console.log('🔄 Refresh response status:', refreshResponse.status);
      
      if (!refreshResponse.ok) {
        console.error('❌ Token refresh failed:', refreshData);
        throw new Error(`Token refresh failed: ${refreshData.error_description || refreshData.error}`);
      }

      accessToken = refreshData.access_token;
      const newExpiresAt = new Date(Date.now() + (refreshData.expires_in * 1000));

      console.log('✅ Token refreshed, new expires at:', newExpiresAt.toISOString());

      // Update credentials
      await supabase
        .from('gmail_credentials')
        .update({
          access_token: accessToken,
          token_expires_at: newExpiresAt.toISOString(),
        })
        .eq('id', credentials.id);
    } else {
      console.log('✅ Token is still valid');
    }

    // Send emails
    const results = await Promise.allSettled([
      sendUserEmail(enrollment, accessToken),
      sendAdminEmail(enrollment, credentials.email_address, accessToken)
    ]);

    const userEmailResult = results[0];
    const adminEmailResult = results[1];

    return new Response(JSON.stringify({ 
      success: true,
      user_email: userEmailResult.status === 'fulfilled' ? 'sent' : 'failed',
      admin_email: adminEmailResult.status === 'fulfilled' ? 'sent' : 'failed',
      errors: [
        userEmailResult.status === 'rejected' ? userEmailResult.reason : null,
        adminEmailResult.status === 'rejected' ? adminEmailResult.reason : null,
      ].filter(Boolean)
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Send enrollment email error:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to send enrollment emails' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

const SENDER_NAME = 'آکادمی رفیعی';
const SENDER_EMAIL = 'academyrafeie@gmail.com';
const BOUNDLESS_TASTE_ID = 'b97c19b7-98d3-4891-b00f-93bfb7711487';
const LOGO_URL = 'https://rafieiacademy.lovable.app/lovable-uploads/e743fe4f-8642-41ec-a4bf-7d749942d8b6.png';

function b64utf8(v: string): string {
  const bytes = new TextEncoder().encode(String(v ?? ''));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function mimeHeader(v: string): string { return `=?UTF-8?B?${b64utf8(v)}?=`; }
function wrap76(s: string) { return s.replace(/.{1,76}/g, '$&\r\n').trimEnd(); }
const esc = (v: unknown) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function gmailSend(accessToken: string, to: string, subject: string, html: string, text: string) {
  if (/[\r\n]/.test(to) || /[\r\n]/.test(subject)) throw new Error('invalid header');
  const boundary = `b_${crypto.randomUUID()}`;
  const raw = [
    `From: ${mimeHeader(SENDER_NAME)} <${SENDER_EMAIL}>`,
    `To: ${to}`,
    `Reply-To: ${SENDER_EMAIL}`,
    `Subject: ${mimeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@rafiei.co>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64utf8(text)),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64utf8(html)),
    `--${boundary}--`,
    '',
  ].join('\r\n');
  const rawB64 = b64utf8(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: rawB64 }),
  });
  if (!res.ok) throw new Error(`Gmail send failed [${res.status}]: ${await res.text()}`);
  return await res.json();
}

function layout(title: string, inner: string) {
  return `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Tahoma,Vazirmatn,Arial,sans-serif;direction:rtl;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;">
<tr><td style="background:#0a0a0a;padding:28px 24px;text-align:center;">
<img src="${LOGO_URL}" alt="آکادمی رفیعی" height="40" style="display:inline-block;height:40px;width:auto;">
<div style="color:#ffffff;font-size:15px;margin-top:10px;letter-spacing:.3px;">آکادمی رفیعی</div>
</td></tr>
<tr><td style="padding:28px 24px;color:#18181b;font-size:15px;line-height:1.9;text-align:right;">${inner}</td></tr>
<tr><td style="padding:18px 24px;border-top:1px solid #f0f0f0;color:#71717a;font-size:12px;line-height:1.8;text-align:center;">
پشتیبانی: <a href="https://t.me/AcademyRafiei" style="color:#0a0a0a;">@AcademyRafiei</a> · <a href="https://academy.rafiei.co" style="color:#0a0a0a;">academy.rafiei.co</a>
</td></tr></table></td></tr></table></body></html>`;
}

function row(label: string, value: string) {
  return `<tr><td style="padding:8px 0;color:#71717a;font-size:13px;width:38%;">${esc(label)}</td><td style="padding:8px 0;color:#18181b;font-size:14px;font-weight:bold;">${esc(value)}</td></tr>`;
}

function amountText(e: any) {
  const n = Number(e.payment_amount ?? 0);
  return n > 0 ? `${n.toLocaleString('fa-IR')} تومان` : 'رایگان';
}

async function sendUserEmail(enrollment: any, accessToken: string) {
  const course = enrollment.courses;
  const title = course?.title || 'دوره';
  const cta = course?.redirect_url || 'https://academy.rafiei.co/dashboard';
  const license = enrollment.spotplayer_license_key
    ? `<div style="margin:18px 0;padding:14px;border-radius:10px;background:#f4f4f5;font-size:13px;">کلید لایسنس: <code style="direction:ltr;display:inline-block;">${esc(enrollment.spotplayer_license_key)}</code></div>` : '';
  const inner = `<h1 style="margin:0 0 12px;font-size:20px;">${esc(enrollment.full_name || 'دوست')} عزیز، ثبت‌نام شما تایید شد</h1>
<p style="margin:0 0 18px;color:#3f3f46;">به دوره <strong>${esc(title)}</strong> خوش آمدید. از همین حالا می‌توانید آموزش را شروع کنید.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #f0f0f0;border-bottom:1px solid #f0f0f0;margin:0 0 20px;">
${row('دوره', title)}${row('شماره تماس', enrollment.phone || '-')}${row('مبلغ', amountText(enrollment))}${row('تاریخ', new Date(enrollment.created_at).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' }))}
</table>${license}
<div style="text-align:center;margin:24px 0 6px;"><a href="${esc(cta)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;padding:13px 32px;border-radius:10px;font-weight:bold;">شروع آموزش</a></div>`;
  const text = `${enrollment.full_name || ''} عزیز، ثبت‌نام شما در «${title}» تایید شد.\nمبلغ: ${amountText(enrollment)}\nشروع آموزش: ${cta}\n\nآکادمی رفیعی - academy.rafiei.co`;
  const subject = `ثبت‌نام شما در ${title} تایید شد`;
  const out = await gmailSend(accessToken, enrollment.email, subject, layout(subject, inner), text);
  await supabase.from('email_logs').insert({ user_id: enrollment.chat_user_id, course_id: enrollment.course_id, recipient: enrollment.email, subject, status: 'success' });
  return out;
}

async function sendAdminEmail(enrollment: any, adminEmail: string, accessToken: string) {
  const course = enrollment.courses;
  const title = course?.title || 'نامشخص';
  const subject = enrollment.course_id === BOUNDLESS_TASTE_ID
    ? `${enrollment.full_name ?? ''} بدون مرز را شروع کرد : Start`
    : `ثبت‌نام جدید: ${enrollment.full_name ?? ''} - ${title}`;
  const inner = `<h1 style="margin:0 0 16px;font-size:18px;">ثبت‌نام جدید</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row('نام', enrollment.full_name || '-')}${row('ایمیل', enrollment.email || '-')}${row('تلفن', enrollment.phone || '-')}${row('دوره', title)}${row('مبلغ', amountText(enrollment))}${row('وضعیت پرداخت', getPaymentStatusText(enrollment.payment_status))}${row('تاریخ', new Date(enrollment.created_at).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran' }))}
</table>`;
  const text = `ثبت‌نام جدید\nنام: ${enrollment.full_name}\nایمیل: ${enrollment.email}\nتلفن: ${enrollment.phone}\nدوره: ${title}\nمبلغ: ${amountText(enrollment)}`;
  const out = await gmailSend(accessToken, adminEmail, subject, layout(subject, inner), text);
  await supabase.from('email_logs').insert({ user_id: enrollment.chat_user_id, course_id: enrollment.course_id, recipient: adminEmail, subject, status: 'success' });
  return out;
}

function getPaymentStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    'pending': 'در انتظار پرداخت',
    'completed': 'پرداخت شده',
    'success': 'موفق',
    'failed': 'ناموفق',
    'cancelled': 'لغو شده'
  };
  return statusMap[status] || status;
}

function processConditionalBlocks(content: string, templateData: Record<string, any>): string {
  // Handle {{#if variable}}...{{/if}} blocks
  const ifBlockRegex = /{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g;
  
  return content.replace(ifBlockRegex, (match, variable, blockContent) => {
    const value = templateData[variable];
    // Show block if value exists and is not empty
    if (value && value !== '' && value !== '0') {
      return blockContent;
    }
    return '';
  });
}