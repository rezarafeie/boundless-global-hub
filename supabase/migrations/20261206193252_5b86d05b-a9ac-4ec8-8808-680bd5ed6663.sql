ALTER TABLE public.direct_enrollment_requests DROP CONSTRAINT IF EXISTS direct_enrollment_requests_course_id_direct_contact_id_key;
CREATE OR REPLACE FUNCTION public.claim_direct_enrollment(p_course_id uuid,p_phone text,p_contact_id text,p_username text,p_owner uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.direct_enrollment_requests;
BEGIN
 IF p_phone !~ '^09[0-9]{9}$' OR length(p_contact_id)<1 OR length(p_contact_id)>200 THEN RAISE EXCEPTION 'invalid_input'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('direct-enroll:'||p_course_id::text,0));
 SELECT * INTO r FROM public.direct_enrollment_requests WHERE course_id=p_course_id AND phone=p_phone FOR UPDATE;
 IF FOUND THEN
   IF r.status='completed' OR r.lease_until>now() THEN RETURN to_jsonb(r)||jsonb_build_object('claimed',false); END IF;
   UPDATE public.direct_enrollment_requests SET owner_token=p_owner,lease_until=now()+interval '180 seconds',status='processing' WHERE id=r.id RETURNING * INTO r;
 ELSE
   INSERT INTO public.direct_enrollment_requests(course_id,phone,direct_contact_id,instagram_username,owner_token,lease_until)
   VALUES(p_course_id,p_phone,p_contact_id,p_username,p_owner,now()+interval '180 seconds') RETURNING * INTO r;
 END IF;
 RETURN to_jsonb(r)||jsonb_build_object('claimed',true);
END; $$;
REVOKE ALL ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid) TO service_role;