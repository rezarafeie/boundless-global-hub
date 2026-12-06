CREATE TABLE public.direct_enrollment_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 course_id uuid NOT NULL REFERENCES public.courses(id),
 phone text NOT NULL,
 direct_contact_id text NOT NULL,
 instagram_username text NOT NULL DEFAULT '',
 enrollment_id uuid REFERENCES public.enrollments(id),
 response_json jsonb,
 status text NOT NULL DEFAULT 'processing',
 owner_token uuid NOT NULL,
 lease_until timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(course_id,phone), UNIQUE(course_id,direct_contact_id)
);
REVOKE ALL ON public.direct_enrollment_requests FROM anon, authenticated;
GRANT ALL ON public.direct_enrollment_requests TO service_role;
ALTER TABLE public.direct_enrollment_requests ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.direct_enrollment_touch() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.direct_enrollment_touch() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER direct_enrollment_touch BEFORE UPDATE ON public.direct_enrollment_requests FOR EACH ROW EXECUTE FUNCTION public.direct_enrollment_touch();
CREATE OR REPLACE FUNCTION public.claim_direct_enrollment(p_course_id uuid,p_phone text,p_contact_id text,p_username text,p_owner uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.direct_enrollment_requests; count_rows integer;
BEGIN
 IF p_phone !~ '^09[0-9]{9}$' OR length(p_contact_id)<1 OR length(p_contact_id)>200 THEN RAISE EXCEPTION 'invalid_input'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('direct-enroll:'||p_course_id::text,0));
 SELECT count(*) INTO count_rows FROM public.direct_enrollment_requests WHERE course_id=p_course_id AND (phone=p_phone OR direct_contact_id=p_contact_id);
 IF count_rows>1 THEN RETURN jsonb_build_object('conflict',true); END IF;
 SELECT * INTO r FROM public.direct_enrollment_requests WHERE course_id=p_course_id AND (phone=p_phone OR direct_contact_id=p_contact_id) FOR UPDATE;
 IF FOUND THEN
   IF r.phone<>p_phone THEN RETURN jsonb_build_object('conflict',true); END IF;
   IF r.status='completed' THEN RETURN to_jsonb(r)||jsonb_build_object('claimed',false); END IF;
   IF r.lease_until>now() THEN RETURN to_jsonb(r)||jsonb_build_object('claimed',false); END IF;
   UPDATE public.direct_enrollment_requests SET owner_token=p_owner,lease_until=now()+interval '180 seconds',status='processing' WHERE id=r.id RETURNING * INTO r;
 ELSE
   INSERT INTO public.direct_enrollment_requests(course_id,phone,direct_contact_id,instagram_username,owner_token,lease_until)
   VALUES(p_course_id,p_phone,p_contact_id,p_username,p_owner,now()+interval '180 seconds') RETURNING * INTO r;
 END IF;
 RETURN to_jsonb(r)||jsonb_build_object('claimed',true);
END; $$;
REVOKE ALL ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_direct_enrollment(uuid,text,text,text,uuid) TO service_role;