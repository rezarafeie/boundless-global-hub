CREATE TABLE public.consultation_telegram_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id integer NOT NULL UNIQUE,
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending',
  telegram_chat_id bigint,
  opened_bot_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.consultation_telegram_links TO service_role;
ALTER TABLE public.consultation_telegram_links ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.consultation_settings
  ADD COLUMN IF NOT EXISTS sms_fallback_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS sms_approve_template text NOT NULL DEFAULT 'rafieiconsultationconfirmed',
  ADD COLUMN IF NOT EXISTS sms_reject_template text NOT NULL DEFAULT 'rafieiconsultationcancelled';

ALTER TABLE public.consultation_bookings
  ADD COLUMN IF NOT EXISTS sms_notify_action text,
  ADD COLUMN IF NOT EXISTS user_notify_status jsonb;