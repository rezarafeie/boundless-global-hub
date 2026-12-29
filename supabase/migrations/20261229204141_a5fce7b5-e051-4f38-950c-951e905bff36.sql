CREATE TABLE public.consultation_sms_claims (
  booking_id uuid NOT NULL,
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (booking_id, action)
);
GRANT ALL ON public.consultation_sms_claims TO service_role;
ALTER TABLE public.consultation_sms_claims ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.consultation_bookings DROP COLUMN IF EXISTS sms_notify_action;