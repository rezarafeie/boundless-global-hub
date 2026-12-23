-- Reminders for unfinished Rafiei Pay enrollments. Off by default, and no cron job is
-- created here: nothing is sent until enabled is set to true AND a schedule is added.
CREATE TABLE public.payment_recovery_settings (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.payment_recovery_settings (id) VALUES (1);
REVOKE ALL ON public.payment_recovery_settings FROM anon, authenticated;
GRANT ALL ON public.payment_recovery_settings TO service_role;
ALTER TABLE public.payment_recovery_settings ENABLE ROW LEVEL SECURITY;

-- The primary key is the claim: one message per person, course and stage, ever.
CREATE TABLE public.payment_recovery_deliveries (
 recipient_key text NOT NULL,
 course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
 stage text NOT NULL CHECK (stage IN ('first','second')),
 enrollment_id uuid REFERENCES public.enrollments(id) ON DELETE SET NULL,
 channel text NOT NULL CHECK (channel IN ('telegram','bale')),
 status text NOT NULL DEFAULT 'claimed' CHECK (status IN ('claimed','sent','failed')),
 error_text text,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (recipient_key, course_id, stage)
);
REVOKE ALL ON public.payment_recovery_deliveries FROM anon, authenticated;
GRANT ALL ON public.payment_recovery_deliveries TO service_role;
ALTER TABLE public.payment_recovery_deliveries ENABLE ROW LEVEL SECURITY;

-- One row per person: their latest attempt in 14 days, when nothing was paid for that
-- course and no card-to-card receipt or consultation is waiting for an answer.
CREATE FUNCTION public.payment_recovery_candidates() RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 WITH attempts AS (
  SELECT DISTINCT ON (coalesce(e.chat_user_id::text, e.phone))
   coalesce(e.chat_user_id::text, e.phone) AS recipient_key, e.*
  FROM public.enrollments e
  WHERE e.created_at > now() - interval '14 days' AND e.payment_amount > 0 AND e.payment_method LIKE 'rafieipay%'
  ORDER BY coalesce(e.chat_user_id::text, e.phone), e.created_at DESC
 )
 SELECT jsonb_build_object(
  'enrollment_id', a.id, 'recipient_key', a.recipient_key, 'course_id', a.course_id,
  'course_title', c.title, 'course_slug', c.slug, 'support_link', nullif(c.support_link, ''), 'full_name', a.full_name, 'last_attempt_at', a.created_at,
  'telegram_chat_id', coalesce(a.telegram_chat_id, u.telegram_chat_id),
  'bale_chat_id', coalesce(a.bale_chat_id, u.bale_chat_id),
  'claimed_stages', coalesce((SELECT jsonb_agg(d.stage) FROM public.payment_recovery_deliveries d
    WHERE d.recipient_key = a.recipient_key AND d.course_id = a.course_id), '[]'::jsonb))
 FROM attempts a
 JOIN public.courses c ON c.id = a.course_id AND c.is_active
 LEFT JOIN public.chat_users u ON u.id = a.chat_user_id
 WHERE a.recipient_key IS NOT NULL
 AND a.payment_status NOT IN ('completed','success')
 AND NOT EXISTS (
  SELECT 1 FROM public.enrollments x
  WHERE x.course_id = a.course_id
  AND (x.chat_user_id = a.chat_user_id OR x.phone = a.phone OR (a.email <> '' AND lower(x.email) = lower(a.email)))
  AND (x.payment_status IN ('completed','success')
   OR (x.payment_status = 'pending' AND x.payment_method IN ('manual','consultation') AND x.created_at > now() - interval '30 days')))
 ORDER BY a.created_at
$$;
REVOKE ALL ON FUNCTION public.payment_recovery_candidates() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.payment_recovery_candidates() TO service_role;
