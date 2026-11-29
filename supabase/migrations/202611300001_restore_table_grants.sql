-- Migration 0004: Restore PostgreSQL schema/table/sequence grants for Supabase API roles
--
-- Why this is needed:
-- Remote `postgres` default privileges in schema `public` revoked DML grants (`SELECT`,
-- `INSERT`, `UPDATE`, `DELETE`) from `anon`, `authenticated`, and `service_role`.
-- Because PostgreSQL evaluates table GRANTs before Row-Level Security (RLS) policies,
-- `authenticated` queries (such as `profiles` during login) failed immediately with
-- SQLSTATE 42501 ("permission denied for table profiles") before RLS was evaluated.
--
-- These explicit, least-privilege GRANTs restore API access strictly within the
-- boundaries enforced by the existing RLS policies and triggers.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Member profiles & non-sensitive public directory view
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT ON TABLE public.public_member_profiles TO authenticated;

-- Admin membership check (row access limited to own row / admin via RLS; writes stay SQL-only)
GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- Verification documents (admin review updates go through SECURITY DEFINER RPC)
GRANT SELECT, INSERT ON TABLE public.verification_documents TO authenticated;

-- Rides, interests, and connections (state transitions go through SECURITY DEFINER RPCs)
GRANT SELECT, INSERT, UPDATE ON TABLE public.ride_requests TO authenticated;
GRANT SELECT, INSERT ON TABLE public.ride_interests TO authenticated;
GRANT SELECT ON TABLE public.connections TO authenticated;

-- Private conversations and messages
GRANT SELECT ON TABLE public.conversations TO authenticated;
GRANT SELECT ON TABLE public.conversation_members TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.messages TO authenticated;

-- Notifications, reviews, reports, blocks, audit logs, feedback, settings
GRANT SELECT, UPDATE ON TABLE public.notifications TO authenticated;
GRANT SELECT, INSERT ON TABLE public.reviews TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.reports TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.blocked_users TO authenticated;
GRANT SELECT ON TABLE public.audit_logs TO authenticated;
GRANT SELECT, INSERT ON TABLE public.platform_feedback TO authenticated;

-- Platform settings (domain verification config is readable before OTP confirmation)
GRANT SELECT ON TABLE public.platform_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.platform_settings TO authenticated;

-- Sequences & full service_role access for Edge Functions / backend tasks
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Keep future objects created by `postgres` in `public` accessible to service_role
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON FUNCTIONS TO service_role;
