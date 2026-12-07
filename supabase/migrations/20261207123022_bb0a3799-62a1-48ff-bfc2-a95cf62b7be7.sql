CREATE TABLE public.public_exchange_rates (
 key text PRIMARY KEY,
 rate_toman numeric NOT NULL,
 currency text NOT NULL,
 source text NOT NULL,
 observed_at timestamptz NOT NULL,
 fetched_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.public_exchange_rates TO anon, authenticated;
GRANT ALL ON public.public_exchange_rates TO service_role;
ALTER TABLE public.public_exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public exchange rate read" ON public.public_exchange_rates FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY "Service exchange rate writes" ON public.public_exchange_rates FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE OR REPLACE FUNCTION public.exchange_rate_touch() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.key<>'usdt_toman' OR NEW.rate_toman<=0 OR NEW.rate_toman>100000000 OR NEW.currency NOT IN ('USDT','USD') OR NEW.observed_at>now()+interval '5 minutes' THEN RAISE EXCEPTION 'invalid_exchange_rate'; END IF;
 NEW.updated_at:=now(); RETURN NEW;
END $$;
CREATE TRIGGER exchange_rate_touch BEFORE INSERT OR UPDATE ON public.public_exchange_rates FOR EACH ROW EXECUTE FUNCTION public.exchange_rate_touch();
CREATE OR REPLACE FUNCTION public.save_public_exchange_rate(p_rate numeric,p_currency text,p_source text,p_observed_at timestamptz,p_fetched_at timestamptz) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 INSERT INTO public.public_exchange_rates(key,rate_toman,currency,source,observed_at,fetched_at)
 VALUES('usdt_toman',p_rate,p_currency,p_source,p_observed_at,p_fetched_at)
 ON CONFLICT(key) DO UPDATE SET rate_toman=excluded.rate_toman,currency=excluded.currency,source=excluded.source,observed_at=excluded.observed_at,fetched_at=excluded.fetched_at
 WHERE excluded.observed_at>=public_exchange_rates.observed_at;
$$;
REVOKE ALL ON FUNCTION public.save_public_exchange_rate(numeric,text,text,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_public_exchange_rate(numeric,text,text,timestamptz,timestamptz) TO service_role;