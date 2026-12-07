CREATE TABLE public.exchange_rate_refresh_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),expires_at timestamptz NOT NULL DEFAULT now()+interval '5 minutes',created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.exchange_rate_refresh_jobs TO service_role;
ALTER TABLE public.exchange_rate_refresh_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service refresh jobs" ON public.exchange_rate_refresh_jobs FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE INDEX exchange_rate_refresh_jobs_expiry_idx ON public.exchange_rate_refresh_jobs(expires_at);
CREATE TRIGGER exchange_rate_refresh_jobs_touch BEFORE UPDATE ON public.exchange_rate_refresh_jobs FOR EACH ROW EXECUTE FUNCTION public.direct_enrollment_touch();
CREATE OR REPLACE FUNCTION public.claim_exchange_rate_refresh(p_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE claimed uuid; BEGIN
 DELETE FROM public.exchange_rate_refresh_jobs WHERE id=p_id AND expires_at>now() RETURNING id INTO claimed;
 RETURN claimed IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.claim_exchange_rate_refresh(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_exchange_rate_refresh(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.enqueue_exchange_rate_refresh() RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE ticket uuid; request_id bigint; BEGIN
 DELETE FROM public.exchange_rate_refresh_jobs WHERE expires_at<=now();
 INSERT INTO public.exchange_rate_refresh_jobs DEFAULT VALUES RETURNING id INTO ticket;
 SELECT net.http_post(url:='https://ihhetvwuhqohbfgkqoxw.supabase.co/functions/v1/update-dollar-prices',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('refresh_ticket',ticket),timeout_milliseconds:=20000) INTO request_id;
 RETURN request_id;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_exchange_rate_refresh() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_exchange_rate_refresh() TO service_role;
SELECT cron.schedule('update-dollar-prices-hourly','0 * * * *','SELECT public.enqueue_exchange_rate_refresh();');