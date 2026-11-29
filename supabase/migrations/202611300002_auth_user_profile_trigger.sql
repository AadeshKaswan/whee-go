-- Migration 0005: Automatic profile creation via auth.users AFTER INSERT trigger
--
-- Why this is needed:
-- With email confirmation enabled, `supabase.auth.signUp()` returns no session (`anon` role)
-- until the user verifies their 6-digit OTP. Because `anon` rightly has no INSERT grant on
-- `public.profiles`, a client-side INSERT immediately after `signUp()` fails with SQLSTATE 42501
-- ("permission denied for table profiles").
--
-- Moving profile creation into a SECURITY DEFINER trigger on `auth.users` creates the
-- `public.profiles` row atomically inside the `signUp()` transaction using validated signup
-- metadata, rolling back `auth.users` if validation or constraints fail (preventing orphans),
-- and hardcoding privileged fields server-side (`PENDING`, `ACTIVE`, non-admin).

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_meta JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_full_name TEXT;
  v_email TEXT;
  v_university_id TEXT;
  v_phone_number TEXT;
  v_account_type_raw TEXT;
  v_account_type public.account_type_enum;
  v_department TEXT;
  v_semester TEXT;
  v_designation TEXT;
  v_email_domain_verified BOOLEAN := false;
BEGIN
  v_full_name := trim(COALESCE(v_meta->>'full_name', ''));
  IF char_length(v_full_name) < 2 THEN
    RAISE EXCEPTION 'Full name must be at least 2 characters' USING ERRCODE = '22023';
  END IF;

  v_email := lower(trim(COALESCE(NEW.email, v_meta->>'university_email', '')));
  IF v_email = '' THEN
    RAISE EXCEPTION 'University email is required' USING ERRCODE = '22023';
  END IF;

  v_university_id := trim(COALESCE(v_meta->>'university_id_number', ''));
  IF char_length(v_university_id) < 3 THEN
    RAISE EXCEPTION 'University ID number must be at least 3 characters' USING ERRCODE = '22023';
  END IF;

  v_phone_number := trim(COALESCE(v_meta->>'phone_number', ''));
  IF v_phone_number = '' THEN
    RAISE EXCEPTION 'Phone number is required' USING ERRCODE = '22023';
  END IF;

  v_account_type_raw := lower(trim(COALESCE(v_meta->>'account_type', '')));
  IF v_account_type_raw NOT IN ('student', 'faculty') THEN
    RAISE EXCEPTION 'Account type must be student or faculty' USING ERRCODE = '22023';
  END IF;
  v_account_type := v_account_type_raw::public.account_type_enum;

  v_department := trim(COALESCE(v_meta->>'department', ''));
  IF char_length(v_department) < 2 THEN
    RAISE EXCEPTION 'Department must be at least 2 characters' USING ERRCODE = '22023';
  END IF;

  IF v_account_type = 'student' THEN
    v_semester := NULLIF(trim(COALESCE(v_meta->>'semester', '')), '');
    v_designation := NULL;
    IF v_semester IS NULL THEN
      RAISE EXCEPTION 'Semester is required for student accounts' USING ERRCODE = '22023';
    END IF;
  ELSE
    v_designation := NULLIF(trim(COALESCE(v_meta->>'designation', '')), '');
    v_semester := NULL;
    IF v_designation IS NULL THEN
      RAISE EXCEPTION 'Designation is required for faculty accounts' USING ERRCODE = '22023';
    END IF;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.platform_settings ps,
         jsonb_array_elements_text(COALESCE(ps.value->'domains', '[]'::jsonb)) AS d(domain)
    WHERE ps.key = 'allowed_university_domains'
      AND lower(trim(d.domain)) = split_part(v_email, '@', 2)
  ) INTO v_email_domain_verified;

  INSERT INTO public.profiles (
    id,
    full_name,
    university_email,
    university_id_number,
    phone_number,
    avatar_url,
    account_type,
    department,
    semester,
    designation,
    verification_status,
    account_status,
    share_phone_with_connections,
    email_domain_verified,
    is_demo
  ) VALUES (
    NEW.id,
    v_full_name,
    v_email,
    v_university_id,
    v_phone_number,
    NULL,
    v_account_type,
    v_department,
    v_semester,
    v_designation,
    'PENDING'::public.verification_status_enum,
    'ACTIVE'::public.account_status_enum,
    false,
    v_email_domain_verified,
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_auth_users_create_profile ON auth.users;
CREATE TRIGGER trg_auth_users_create_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
