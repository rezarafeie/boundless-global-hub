-- Fixture writes roll back; scheduler tickets never reach the network in this test.
DO $$ DECLARE ticket uuid; quote record; result numeric; BEGIN
 BEGIN
  INSERT INTO public.exchange_rate_refresh_jobs DEFAULT VALUES RETURNING id INTO ticket;
  IF NOT public.claim_exchange_rate_refresh(ticket) THEN RAISE EXCEPTION 'valid scheduler ticket rejected'; END IF;
  IF public.claim_exchange_rate_refresh(ticket) THEN RAISE EXCEPTION 'scheduler replay accepted'; END IF;
  INSERT INTO public.exchange_rate_refresh_jobs(expires_at) VALUES(now()-interval '1 minute') RETURNING id INTO ticket;
  IF public.claim_exchange_rate_refresh(ticket) THEN RAISE EXCEPTION 'expired ticket accepted'; END IF;
  PERFORM public.save_public_exchange_rate(300841,'USDT','test-new',now(),now());
  PERFORM public.save_public_exchange_rate(100000,'USD','test-old',now()-interval '1 day',now());
  SELECT rate_toman INTO result FROM public.public_exchange_rates WHERE key='usdt_toman';
  IF result<>300841 THEN RAISE EXCEPTION 'older rate overwrote latest quote'; END IF;
  RAISE EXCEPTION USING ERRCODE='P9001',MESSAGE='rollback fixtures';
 EXCEPTION WHEN SQLSTATE 'P9001' THEN NULL;
 END;
END $$;
SELECT public.enqueue_exchange_rate_refresh();