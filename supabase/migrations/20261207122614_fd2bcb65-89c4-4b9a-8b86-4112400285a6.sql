-- Transactional regression: all fixture changes roll back in the inner block.
DO $$
DECLARE c uuid; e uuid; first_claim jsonb; replay jsonb; report jsonb; n bigint;
BEGIN
  BEGIN
    SELECT course_id,id INTO c,e FROM public.enrollments WHERE payment_status IN ('completed','success') LIMIT 1;
    IF c IS NULL THEN RAISE EXCEPTION 'test requires an existing completed enrollment'; END IF;
    IF EXISTS (SELECT 1 FROM public.direct_enrollment_requests WHERE course_id=c AND phone LIKE '0990000%') THEN
      RAISE EXCEPTION 'fixture phone range is occupied';
    END IF;
    first_claim := public.claim_direct_enrollment(c,'09900000000','keyword-test','test',gen_random_uuid(),'لوکیشن');
    replay := public.claim_direct_enrollment(c,'09900000000','keyword-test','test',gen_random_uuid(),'پست دیگر');
    IF replay->>'keyword'<>'لوکیشن' OR replay->>'id'<>first_claim->>'id' OR (replay->>'claimed')::boolean THEN
      RAISE EXCEPTION 'first keyword or idempotency was not retained';
    END IF;
    UPDATE public.direct_enrollment_requests SET created_at='2090-01-01T00:00:00Z',status='completed',enrollment_id=e
      WHERE id=(first_claim->>'id')::uuid;
    INSERT INTO public.direct_enrollment_requests(course_id,phone,direct_contact_id,owner_token,lease_until,keyword,created_at)
      SELECT c,'099'||lpad(i::text,8,'0'),'keyword-fixture-'||i,gen_random_uuid(),now(),
        CASE WHEN i=1 THEN NULL ELSE 'بیش از هزار' END,
        CASE WHEN i=1002 THEN '2090-01-02T00:00:00Z'::timestamptz ELSE '2090-01-01T00:00:00Z'::timestamptz END
      FROM generate_series(1,1002) i;
    replay := public.claim_direct_enrollment(c,'09900000001','keyword-fixture-1','test',gen_random_uuid(),'');
    IF replay->>'keyword' IS NOT NULL THEN RAISE EXCEPTION 'blank keyword was not null'; END IF;
    report := public.direct_keyword_report('2090-01-01T00:00:00Z','2090-01-02T00:00:00Z');
    SELECT sum((r->>'requests')::bigint) INTO n FROM jsonb_array_elements(report) r;
    IF n<>1002 THEN RAISE EXCEPTION 'uncapped or exclusive-end count failed: %',n; END IF;
    SELECT sum((r->>'completed')::bigint) INTO n FROM jsonb_array_elements(report) r;
    IF n<>1 THEN RAISE EXCEPTION 'completed enrollment count failed: %',n; END IF;
    replay := public.claim_direct_enrollment(c,'09900000001','keyword-fixture-1','test',gen_random_uuid(),'جدید');
    IF replay->>'keyword'<>'جدید' THEN RAISE EXCEPTION 'missing keyword was not filled'; END IF;
    replay := public.claim_direct_enrollment(c,'09900000000','keyword-test','test',gen_random_uuid(),'');
    IF replay->>'keyword'<>'لوکیشن' OR replay->>'status'<>'completed' THEN RAISE EXCEPTION 'completed replay attribution changed'; END IF;
    RAISE EXCEPTION USING ERRCODE='P9001', MESSAGE='rollback successful fixtures';
  EXCEPTION WHEN SQLSTATE 'P9001' THEN NULL;
  END;
END $$;