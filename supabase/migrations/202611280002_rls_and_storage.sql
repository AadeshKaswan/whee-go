-- ============================================================================
-- WHEE-GO: Migration 0002 — Row Level Security & Private Storage Policies
-- ============================================================================

-- Helper security-definer checks
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = uid
  );
$$;

CREATE OR REPLACE FUNCTION public.is_verified_active_member(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = uid
      AND verification_status = 'VERIFIED'
      AND account_status = 'ACTIVE'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_member(conv_id UUID, uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.conversation_members
    WHERE conversation_id = conv_id AND user_id = uid
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ride_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ride_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_feedback ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES RLS
-- Users can read their own full profile; admins can read all profiles.
CREATE POLICY profiles_select_own_or_admin ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));

-- Users can insert only their own profile with PENDING verification and ACTIVE status.
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT WITH CHECK (
    auth.uid() = id
    AND verification_status = 'PENDING'
    AND account_status = 'ACTIVE'
  );

-- Users can update only permitted personal fields (enforced via BEFORE UPDATE trigger below).
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = id OR public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.guard_profile_sensitive_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role') THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
      RAISE EXCEPTION 'Only administrators can change verification status';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'Only administrators can change account status';
    END IF;
    IF NEW.university_email IS DISTINCT FROM OLD.university_email THEN
      RAISE EXCEPTION 'University email cannot be modified directly';
    END IF;
    IF NEW.university_id_number IS DISTINCT FROM OLD.university_id_number THEN
      RAISE EXCEPTION 'University ID number cannot be modified directly';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_sensitive_columns();

-- 2. VERIFICATION DOCUMENTS RLS
CREATE POLICY verif_docs_select_own_or_admin ON public.verification_documents
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY verif_docs_insert_own ON public.verification_documents
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND submission_status = 'PENDING'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

-- 3. RIDE REQUESTS RLS
CREATE POLICY rides_select_authenticated ON public.ride_requests
  FOR SELECT TO authenticated
  USING (
    NOT EXISTS (
      SELECT 1 FROM public.blocked_users b
      WHERE (b.blocker_id = auth.uid() AND b.blocked_user_id = creator_id)
         OR (b.blocker_id = creator_id AND b.blocked_user_id = auth.uid())
    )
  );

CREATE POLICY rides_insert_verified_only ON public.ride_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = creator_id
    AND public.is_verified_active_member(auth.uid())
    AND status = 'ACTIVE'
    AND departure_at > timezone('utc', now())
    AND confirmation_deadline > timezone('utc', now())
  );

CREATE POLICY rides_update_creator_or_admin ON public.ride_requests
  FOR UPDATE TO authenticated
  USING (auth.uid() = creator_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = creator_id OR public.is_admin(auth.uid()));

-- 4. RIDE INTERESTS RLS
CREATE POLICY interests_select_involved ON public.ride_interests
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.ride_requests r WHERE r.id = ride_id AND r.creator_id = auth.uid())
    OR public.is_admin(auth.uid())
  );

-- Direct mutations should go through atomic RPCs; restrict direct table inserts/updates
CREATE POLICY interests_insert_own_verified ON public.ride_interests
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_verified_active_member(auth.uid())
    AND status = 'PENDING'
  );

-- 5. CONNECTIONS RLS
CREATE POLICY connections_select_involved ON public.connections
  FOR SELECT TO authenticated
  USING (
    auth.uid() = creator_id
    OR auth.uid() = member_id
    OR public.is_admin(auth.uid())
  );

-- 6. CONVERSATIONS & MEMBERS & MESSAGES RLS
CREATE POLICY conversations_select_member ON public.conversations
  FOR SELECT TO authenticated
  USING (public.is_conversation_member(id, auth.uid()) OR public.is_admin(auth.uid()));

CREATE POLICY conv_members_select_member ON public.conversation_members
  FOR SELECT TO authenticated
  USING (public.is_conversation_member(conversation_id, auth.uid()) OR public.is_admin(auth.uid()));

CREATE POLICY messages_select_member ON public.messages
  FOR SELECT TO authenticated
  USING (public.is_conversation_member(conversation_id, auth.uid()));

CREATE POLICY messages_insert_member_open_only ON public.messages
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND public.is_conversation_member(conversation_id, auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND c.status = 'OPEN'
    )
  );

CREATE POLICY messages_update_read_receipt ON public.messages
  FOR UPDATE TO authenticated
  USING (
    public.is_conversation_member(conversation_id, auth.uid())
    AND sender_id <> auth.uid()
  )
  WITH CHECK (
    public.is_conversation_member(conversation_id, auth.uid())
    AND sender_id <> auth.uid()
  );

-- 7. NOTIFICATIONS RLS
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 8. REVIEWS RLS
CREATE POLICY reviews_select_authenticated ON public.reviews
  FOR SELECT TO authenticated USING (true);

CREATE POLICY reviews_insert_participant_only ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = reviewer_id
    AND EXISTS (
      SELECT 1
      FROM public.ride_requests r
      JOIN public.connections c ON c.ride_id = r.id
      WHERE r.id = ride_id
        AND r.status = 'COMPLETED'
        AND ((c.creator_id = reviewer_id AND c.member_id = reviewed_user_id)
          OR (c.member_id = reviewer_id AND c.creator_id = reviewed_user_id))
    )
  );

-- 9. REPORTS RLS
CREATE POLICY reports_select_own_or_admin ON public.reports
  FOR SELECT TO authenticated
  USING (auth.uid() = reporter_id OR public.is_admin(auth.uid()));

CREATE POLICY reports_insert_own ON public.reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id AND status = 'OPEN');

CREATE POLICY reports_update_admin ON public.reports
  FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- 10. BLOCKED USERS RLS
CREATE POLICY blocked_select_own ON public.blocked_users
  FOR SELECT TO authenticated USING (auth.uid() = blocker_id);

CREATE POLICY blocked_insert_own ON public.blocked_users
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY blocked_delete_own ON public.blocked_users
  FOR DELETE TO authenticated USING (auth.uid() = blocker_id);

-- 11. ADMIN USERS & AUDIT LOGS RLS
CREATE POLICY admin_users_select_own_or_admin ON public.admin_users
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

-- 12. PLATFORM SETTINGS & FEEDBACK RLS
CREATE POLICY settings_select_all ON public.platform_settings
  FOR SELECT USING (true);

CREATE POLICY settings_update_admin ON public.platform_settings
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY feedback_select_own_or_admin ON public.platform_feedback
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY feedback_insert_own ON public.platform_feedback
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('verification-documents', 'verification-documents', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Private verification bucket: user can upload/read own folder; admins can read all
CREATE POLICY verif_storage_upload_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'verification-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY verif_storage_read_own_or_admin ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin(auth.uid()))
  );

-- Avatars bucket
CREATE POLICY avatars_upload_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY avatars_update_own ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
