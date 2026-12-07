ALTER TABLE public.direct_enrollment_requests ADD COLUMN keyword text;
CREATE INDEX direct_enrollment_keyword_report_idx ON public.direct_enrollment_requests(created_at, course_id, keyword);
COMMENT ON COLUMN public.direct_enrollment_requests.keyword IS 'First nonempty Instagram comment keyword; replay does not replace original attribution.';
CREATE OR REPLACE FUNCTION public.claim_direct_enrollment(p_course_id uuid, p_phone text, p_contact_id text, p_username text, p_owner uuid, p_keyword text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r public.direct_enrollment_requests; k text := nullif(btrim(p_keyword),'');
BEGIN
 IF p_phone !~ '^09[0-9]{9}$' OR length(p_contact_id)<1 OR length(p_contact_id)>200 OR length(k)>200 THEN RAISE EXCEPTION 'invalid_input'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('direct-enroll:'||p_course_id::text,0));
 SELECT * INTO r FROM public.direct_enrollment_requests WHERE course_id=p_course_id AND phone=p_phone FOR UPDATE;
 IF FOUND THEN
   IF r.keyword IS NULL AND k IS NOT NULL THEN
     UPDATE public.direct_enrollment_requests SET keyword=k WHERE id=r.id RETURNING * INTO r;
   END IF;
   IF r.status='completed' OR r.lease_until>now() THEN RETURN to_jsonb(r)||jsonb_build_object('claimed',false); END IF;
   UPDATE public.direct_enrollment_requests SET owner_token=p_owner,lease_until=now()+interval '180 seconds',status='processing' WHERE id=r.id RETURNING * INTO r;
 ELSE
   INSERT INTO public.direct_enrollment_requests(course_id,phone,direct_contact_id,instagram_username,owner_token,lease_until,keyword)
   VALUES(p_course_id,p_phone,p_contact_id,p_username,p_owner,now()+interval '180 seconds',k) RETURNING * INTO r;
 END IF;
 RETURN to_jsonb(r)||jsonb_build_object('claimed',true);
END; $$;
DROP FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid);
REVOKE ALL ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid,text) TO service_role;
CREATE OR REPLACE FUNCTION public.direct_keyword_report(p_start timestamptz,p_end timestamptz)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE result jsonb;
BEGIN
 IF p_start IS NULL OR p_end IS NULL OR p_end<=p_start THEN RAISE EXCEPTION 'invalid_range'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY g.requests DESC,g.course_title,g.keyword),'[]'::jsonb) INTO result
 FROM (SELECT r.course_id,c.title AS course_title,r.keyword,count(*) AS requests,
 count(*) FILTER (WHERE r.status='completed' AND e.payment_status IN ('completed','success')) AS completed
 FROM public.direct_enrollment_requests r JOIN public.courses c ON c.id=r.course_id
 LEFT JOIN public.enrollments e ON e.id=r.enrollment_id
 WHERE r.created_at>=p_start AND r.created_at<p_end
 GROUP BY r.course_id,c.title,r.keyword) g;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.direct_keyword_report(timestamptz,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.direct_keyword_report(timestamptz,timestamptz) TO service_role;