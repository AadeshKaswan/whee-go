-- ============================================================================
-- WHEE-GO: JECRC UNIVERSITY RIDE CONNECT PLATFORM
-- Migration 0001: Core Tables, Constraints, Indexes, and Triggers
-- All timestamps stored as TIMESTAMPTZ (UTC) and rendered in Asia/Kolkata (IST)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Custom enums for strong domain integrity
DO $$ BEGIN
  CREATE TYPE public.account_type_enum AS ENUM ('student', 'faculty');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.verification_status_enum AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.account_status_enum AS ENUM ('ACTIVE', 'SUSPENDED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.transport_preference_enum AS ENUM ('Taxi', 'Auto', 'Personal Vehicle', 'Other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.ride_status_enum AS ENUM ('ACTIVE', 'FULL', 'EXPIRED', 'CANCELLED', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.interest_status_enum AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'WITHDRAWN');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.connection_status_enum AS ENUM ('ACTIVE', 'CANCELLED', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.conversation_status_enum AS ENUM ('OPEN', 'LOCKED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.report_status_enum AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. profiles (linked 1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  university_email TEXT NOT NULL UNIQUE,
  university_id_number TEXT NOT NULL CHECK (char_length(trim(university_id_number)) >= 3),
  phone_number TEXT NOT NULL,
  avatar_url TEXT,
  account_type public.account_type_enum NOT NULL,
  department TEXT NOT NULL,
  semester TEXT,
  designation TEXT,
  verification_status public.verification_status_enum NOT NULL DEFAULT 'PENDING',
  account_status public.account_status_enum NOT NULL DEFAULT 'ACTIVE',
  share_phone_with_connections BOOLEAN NOT NULL DEFAULT false,
  email_domain_verified BOOLEAN NOT NULL DEFAULT false,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_student_faculty_fields CHECK (
    (account_type = 'student' AND semester IS NOT NULL AND char_length(trim(semester)) > 0)
    OR
    (account_type = 'faculty' AND designation IS NOT NULL AND char_length(trim(designation)) > 0)
  )
);

CREATE INDEX IF NOT EXISTS idx_profiles_verification_status ON public.profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_profiles_account_type ON public.profiles(account_type);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. verification_documents (private bucket paths)
CREATE TABLE IF NOT EXISTS public.verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  private_file_path TEXT NOT NULL,
  submission_status public.verification_status_enum NOT NULL DEFAULT 'PENDING',
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_verif_docs_user_created ON public.verification_documents(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_verif_docs_status ON public.verification_documents(submission_status);

-- 3. ride_requests
CREATE TABLE IF NOT EXISTS public.ride_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  starting_location TEXT NOT NULL CHECK (char_length(trim(starting_location)) >= 2),
  destination TEXT NOT NULL CHECK (char_length(trim(destination)) >= 2),
  departure_at TIMESTAMPTZ NOT NULL,
  max_group_size INTEGER NOT NULL CHECK (max_group_size >= 2 AND max_group_size <= 12),
  confirmation_deadline TIMESTAMPTZ NOT NULL,
  transport_preference public.transport_preference_enum NOT NULL DEFAULT 'Taxi',
  additional_message TEXT,
  status public.ride_status_enum NOT NULL DEFAULT 'ACTIVE',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_deadline_before_or_near_departure CHECK (confirmation_deadline > created_at)
);

CREATE INDEX IF NOT EXISTS idx_rides_status_deadline ON public.ride_requests(status, confirmation_deadline);
CREATE INDEX IF NOT EXISTS idx_rides_departure ON public.ride_requests(departure_at);
CREATE INDEX IF NOT EXISTS idx_rides_creator ON public.ride_requests(creator_id);

CREATE TRIGGER trg_rides_updated_at
  BEFORE UPDATE ON public.ride_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. ride_interests
CREATE TABLE IF NOT EXISTS public.ride_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.ride_requests(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status public.interest_status_enum NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_ride_interest_user UNIQUE (ride_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_ride_interests_ride_status ON public.ride_interests(ride_id, status);
CREATE INDEX IF NOT EXISTS idx_ride_interests_user_status ON public.ride_interests(user_id, status);

CREATE TRIGGER trg_ride_interests_updated_at
  BEFORE UPDATE ON public.ride_interests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. connections
CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.ride_requests(id) ON DELETE RESTRICT,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status public.connection_status_enum NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_connection_ride_member UNIQUE (ride_id, member_id),
  CONSTRAINT chk_connection_distinct_users CHECK (creator_id <> member_id)
);

CREATE INDEX IF NOT EXISTS idx_connections_creator ON public.connections(creator_id);
CREATE INDEX IF NOT EXISTS idx_connections_member ON public.connections(member_id);

-- 6. conversations
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.ride_requests(id) ON DELETE RESTRICT,
  status public.conversation_status_enum NOT NULL DEFAULT 'OPEN',
  locked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_conversations_ride ON public.conversations(ride_id);

-- 7. conversation_members
CREATE TABLE IF NOT EXISTS public.conversation_members (
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_conv_members_user ON public.conversation_members(user_id);

-- 8. messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE RESTRICT,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  message_content TEXT NOT NULL CHECK (char_length(trim(message_content)) > 0 AND char_length(message_content) <= 2000),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON public.messages(conversation_id, created_at ASC);

-- Trigger: strictly forbid inserting messages into a LOCKED conversation
CREATE OR REPLACE FUNCTION public.prevent_message_on_locked_conversation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_status public.conversation_status_enum;
BEGIN
  SELECT status INTO v_status FROM public.conversations WHERE id = NEW.conversation_id;
  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Conversation does not exist';
  END IF;
  IF v_status = 'LOCKED' THEN
    RAISE EXCEPTION 'Conversation is locked because the journey has ended';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_locked_messages
  BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.prevent_message_on_locked_conversation();

-- 9. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_entity_id UUID,
  dedupe_key TEXT UNIQUE,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);

-- 10. reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.ride_requests(id) ON DELETE RESTRICT,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  reviewed_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_content TEXT CHECK (review_content IS NULL OR char_length(review_content) <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_review_per_connection UNIQUE (ride_id, reviewer_id, reviewed_user_id),
  CONSTRAINT chk_no_self_review CHECK (reviewer_id <> reviewed_user_id)
);

-- 11. reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  reported_user_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  ride_id UUID REFERENCES public.ride_requests(id) ON DELETE RESTRICT,
  message_id UUID REFERENCES public.messages(id) ON DELETE RESTRICT,
  category TEXT NOT NULL,
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  status public.report_status_enum NOT NULL DEFAULT 'OPEN',
  moderator_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status, created_at DESC);

-- 12. blocked_users
CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_blocked_pair UNIQUE (blocker_id, blocked_user_id),
  CONSTRAINT chk_no_self_block CHECK (blocker_id <> blocked_user_id)
);

-- 13. admin_users (cannot be self-inserted; managed by trusted SQL/SUPER_ADMIN)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE RESTRICT,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'MODERATOR', 'VERIFIER')),
  permissions JSONB NOT NULL DEFAULT '["verify_ids", "moderate_rides", "manage_reports", "view_analytics"]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 14. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- 15. platform_settings (configurable university email domains, safety notices)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

INSERT INTO public.platform_settings (key, value)
VALUES ('allowed_university_domains', '{"domains": [], "require_manual_id_verification": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 16. platform_feedback (feedback, bug reports, feature requests)
CREATE TABLE IF NOT EXISTS public.platform_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  category TEXT NOT NULL CHECK (category IN ('general', 'bug', 'feature', 'ux')),
  subject TEXT NOT NULL CHECK (char_length(trim(subject)) >= 3),
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 10),
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'ACKNOWLEDGED', 'RESOLVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Safe public projection of member profiles (never exposes email, phone, or full ID)
CREATE OR REPLACE VIEW public.public_member_profiles AS
SELECT
  id,
  full_name,
  avatar_url,
  account_type,
  department,
  semester,
  designation,
  verification_status,
  account_status,
  is_demo,
  created_at
FROM public.profiles;
