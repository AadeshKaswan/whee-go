-- ============================================================================
-- WHEE-GO: Migration 0003 — Atomic Security-Definer RPC Functions
-- Prevents race conditions, enforces capacity, ownership, and chat locking.
-- ============================================================================

-- 1. Create an interest request atomically
CREATE OR REPLACE FUNCTION public.create_ride_interest(p_ride_id UUID)
RETURNS public.ride_interests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_ride public.ride_requests%ROWTYPE;
  v_accepted_count INTEGER;
  v_existing public.ride_interests%ROWTYPE;
  v_result public.ride_interests%ROWTYPE;
  v_member_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT public.is_verified_active_member(v_uid) THEN
    RAISE EXCEPTION 'Your university ID verification must be VERIFIED before joining rides';
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = p_ride_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ride request not found';
  END IF;

  IF v_ride.creator_id = v_uid THEN
    RAISE EXCEPTION 'You cannot join your own ride request';
  END IF;

  IF v_ride.confirmation_deadline <= timezone('utc', now()) AND v_ride.status = 'ACTIVE' THEN
    UPDATE public.ride_requests SET status = 'EXPIRED' WHERE id = p_ride_id;
    RAISE EXCEPTION 'This ride request has expired';
  END IF;

  IF v_ride.status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'This ride is no longer accepting interests (status: %)', v_ride.status;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.blocked_users
    WHERE (blocker_id = v_uid AND blocked_user_id = v_ride.creator_id)
       OR (blocker_id = v_ride.creator_id AND blocked_user_id = v_uid)
  ) THEN
    RAISE EXCEPTION 'Unable to interact with this ride request';
  END IF;

  SELECT count(*) INTO v_accepted_count
  FROM public.connections
  WHERE ride_id = p_ride_id AND status = 'ACTIVE';

  -- max_group_size includes creator
  IF (v_accepted_count + 1) >= v_ride.max_group_size THEN
    UPDATE public.ride_requests SET status = 'FULL' WHERE id = p_ride_id;
    RAISE EXCEPTION 'This ride group is already full';
  END IF;

  SELECT * INTO v_existing FROM public.ride_interests
  WHERE ride_id = p_ride_id AND user_id = v_uid;

  IF FOUND THEN
    IF v_existing.status IN ('PENDING', 'ACCEPTED') THEN
      RAISE EXCEPTION 'You have already expressed interest in this ride';
    ELSIF v_existing.status = 'DECLINED' THEN
      RAISE EXCEPTION 'Your previous request for this ride was declined';
    ELSE
      -- Re-activate a withdrawn interest
      UPDATE public.ride_interests
      SET status = 'PENDING', updated_at = timezone('utc', now())
      WHERE id = v_existing.id
      RETURNING * INTO v_result;
    END IF;
  ELSE
    INSERT INTO public.ride_interests (ride_id, user_id, status)
    VALUES (p_ride_id, v_uid, 'PENDING')
    RETURNING * INTO v_result;
  END IF;

  SELECT full_name INTO v_member_name FROM public.profiles WHERE id = v_uid;

  INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
  VALUES (
    v_ride.creator_id,
    'NEW_INTEREST',
    'New Interest Request',
    coalesce(v_member_name, 'A university member') || ' is interested in your ride to ' || v_ride.destination,
    p_ride_id,
    'interest:' || v_result.id::text || ':' || extract(epoch from v_result.updated_at)::text
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  RETURN v_result;
END;
$$;

-- 2. Accept an interest request atomically (capacity-safe + creates connection + private 1:1 conversation)
CREATE OR REPLACE FUNCTION public.accept_ride_interest(p_interest_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_interest public.ride_interests%ROWTYPE;
  v_ride public.ride_requests%ROWTYPE;
  v_accepted_count INTEGER;
  v_conv_id UUID;
  v_creator_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_interest FROM public.ride_interests WHERE id = p_interest_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Interest request not found';
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = v_interest.ride_id FOR UPDATE;
  IF v_ride.creator_id <> v_uid THEN
    RAISE EXCEPTION 'Only the ride creator can accept interest requests';
  END IF;

  IF v_ride.confirmation_deadline <= timezone('utc', now()) AND v_ride.status = 'ACTIVE' THEN
    UPDATE public.ride_requests SET status = 'EXPIRED' WHERE id = v_ride.id;
    RAISE EXCEPTION 'Cannot accept interest: ride confirmation deadline has expired';
  END IF;

  IF v_ride.status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'Cannot accept interest when ride status is %', v_ride.status;
  END IF;

  IF v_interest.status <> 'PENDING' THEN
    RAISE EXCEPTION 'Only PENDING interest requests can be accepted';
  END IF;

  SELECT count(*) INTO v_accepted_count
  FROM public.connections
  WHERE ride_id = v_ride.id AND status = 'ACTIVE';

  IF (v_accepted_count + 1) >= v_ride.max_group_size THEN
    UPDATE public.ride_requests SET status = 'FULL' WHERE id = v_ride.id;
    RAISE EXCEPTION 'Group size limit reached';
  END IF;

  UPDATE public.ride_interests
  SET status = 'ACCEPTED', updated_at = timezone('utc', now())
  WHERE id = v_interest.id;

  INSERT INTO public.connections (ride_id, creator_id, member_id, status)
  VALUES (v_ride.id, v_ride.creator_id, v_interest.user_id, 'ACTIVE')
  ON CONFLICT (ride_id, member_id) DO UPDATE SET status = 'ACTIVE';

  -- Create private 1:1 conversation between creator and accepted member for this ride
  SELECT c.id INTO v_conv_id
  FROM public.conversations c
  JOIN public.conversation_members cm1 ON cm1.conversation_id = c.id AND cm1.user_id = v_ride.creator_id
  JOIN public.conversation_members cm2 ON cm2.conversation_id = c.id AND cm2.user_id = v_interest.user_id
  WHERE c.ride_id = v_ride.id
  LIMIT 1;

  IF v_conv_id IS NULL THEN
    INSERT INTO public.conversations (ride_id, status)
    VALUES (v_ride.id, 'OPEN')
    RETURNING id INTO v_conv_id;

    INSERT INTO public.conversation_members (conversation_id, user_id)
    VALUES (v_conv_id, v_ride.creator_id), (v_conv_id, v_interest.user_id);
  END IF;

  -- Mark ride FULL if maximum group size (including creator) is now reached
  IF (v_accepted_count + 2) >= v_ride.max_group_size THEN
    UPDATE public.ride_requests SET status = 'FULL' WHERE id = v_ride.id;
  END IF;

  SELECT full_name INTO v_creator_name FROM public.profiles WHERE id = v_uid;

  INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
  VALUES (
    v_interest.user_id,
    'INTEREST_ACCEPTED',
    'Connection Accepted!',
    coalesce(v_creator_name, 'Ride creator') || ' accepted your request for ' || v_ride.destination || '. You can now coordinate in Messages.',
    v_conv_id,
    'accepted:' || v_interest.id::text
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  RETURN v_conv_id;
END;
$$;

-- 3. Decline an interest request (creator only)
CREATE OR REPLACE FUNCTION public.decline_ride_interest(p_interest_id UUID)
RETURNS public.ride_interests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_interest public.ride_interests%ROWTYPE;
  v_ride public.ride_requests%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_interest FROM public.ride_interests WHERE id = p_interest_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Interest request not found';
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = v_interest.ride_id;
  IF v_ride.creator_id <> v_uid THEN
    RAISE EXCEPTION 'Only the ride creator can decline interest requests';
  END IF;

  IF v_interest.status <> 'PENDING' THEN
    RAISE EXCEPTION 'Only PENDING interest requests can be declined';
  END IF;

  UPDATE public.ride_interests
  SET status = 'DECLINED', updated_at = timezone('utc', now())
  WHERE id = p_interest_id
  RETURNING * INTO v_interest;

  INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
  VALUES (
    v_interest.user_id,
    'INTEREST_DECLINED',
    'Request Declined',
    'Your request for the ride to ' || v_ride.destination || ' was declined.',
    v_ride.id,
    'declined:' || v_interest.id::text
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  RETURN v_interest;
END;
$$;

-- 4. Withdraw own interest strictly (never by ride creator or third party)
CREATE OR REPLACE FUNCTION public.withdraw_ride_interest(p_interest_id UUID)
RETURNS public.ride_interests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_interest public.ride_interests%ROWTYPE;
  v_ride public.ride_requests%ROWTYPE;
  v_was_accepted BOOLEAN;
  v_member_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_interest FROM public.ride_interests WHERE id = p_interest_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Interest request not found';
  END IF;

  -- STRICT OWNERSHIP ENFORCEMENT
  IF v_interest.user_id <> v_uid THEN
    RAISE EXCEPTION 'Forbidden: only the member who submitted this interest may withdraw it';
  END IF;

  IF v_interest.status NOT IN ('PENDING', 'ACCEPTED') THEN
    RAISE EXCEPTION 'This interest request cannot be withdrawn (status: %)', v_interest.status;
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = v_interest.ride_id FOR UPDATE;
  IF v_ride.status IN ('COMPLETED', 'CANCELLED') THEN
    RAISE EXCEPTION 'Cannot withdraw from a % ride', v_ride.status;
  END IF;

  v_was_accepted := (v_interest.status = 'ACCEPTED');

  UPDATE public.ride_interests
  SET status = 'WITHDRAWN', updated_at = timezone('utc', now())
  WHERE id = p_interest_id
  RETURNING * INTO v_interest;

  IF v_was_accepted THEN
    UPDATE public.connections
    SET status = 'CANCELLED'
    WHERE ride_id = v_ride.id AND member_id = v_uid;

    -- Lock any 1:1 conversation involving this withdrawn member on this ride
    UPDATE public.conversations c
    SET status = 'LOCKED', locked_at = timezone('utc', now())
    WHERE c.ride_id = v_ride.id
      AND EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = c.id AND cm.user_id = v_uid
      );

    -- Re-open ride if it was FULL and still before deadline
    IF v_ride.status = 'FULL' AND v_ride.confirmation_deadline > timezone('utc', now()) THEN
      UPDATE public.ride_requests SET status = 'ACTIVE' WHERE id = v_ride.id;
    END IF;
  END IF;

  SELECT full_name INTO v_member_name FROM public.profiles WHERE id = v_uid;
  INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
  VALUES (
    v_ride.creator_id,
    'INTEREST_WITHDRAWN',
    'Member Withdrew Interest',
    coalesce(v_member_name, 'A member') || ' withdrew their interest from your ride to ' || v_ride.destination,
    v_ride.id,
    'withdrawn:' || v_interest.id::text || ':' || extract(epoch from v_interest.updated_at)::text
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  RETURN v_interest;
END;
$$;

-- 5. Complete a ride atomically and lock all associated conversations
CREATE OR REPLACE FUNCTION public.complete_ride(p_ride_id UUID)
RETURNS public.ride_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_ride public.ride_requests%ROWTYPE;
  v_member RECORD;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = p_ride_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ride not found';
  END IF;

  IF v_ride.creator_id <> v_uid THEN
    RAISE EXCEPTION 'Only the ride creator can mark a journey as completed';
  END IF;

  IF v_ride.status IN ('CANCELLED', 'COMPLETED') THEN
    RAISE EXCEPTION 'Ride is already %', v_ride.status;
  END IF;

  UPDATE public.ride_requests
  SET status = 'COMPLETED', completed_at = timezone('utc', now())
  WHERE id = p_ride_id
  RETURNING * INTO v_ride;

  UPDATE public.connections
  SET status = 'COMPLETED'
  WHERE ride_id = p_ride_id AND status = 'ACTIVE';

  UPDATE public.conversations
  SET status = 'LOCKED', locked_at = timezone('utc', now())
  WHERE ride_id = p_ride_id AND status = 'OPEN';

  FOR v_member IN
    SELECT member_id FROM public.connections WHERE ride_id = p_ride_id AND status = 'COMPLETED'
  LOOP
    INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
    VALUES (
      v_member.member_id,
      'JOURNEY_COMPLETED',
      'Journey Completed',
      'Your journey to ' || v_ride.destination || ' has been marked completed. Conversation is now locked, and you may leave feedback.',
      p_ride_id,
      'completed:' || p_ride_id::text || ':' || v_member.member_id::text
    )
    ON CONFLICT (dedupe_key) DO NOTHING;
  END LOOP;

  RETURN v_ride;
END;
$$;

-- 6. Cancel a ride atomically and lock associated conversations
CREATE OR REPLACE FUNCTION public.cancel_ride(p_ride_id UUID)
RETURNS public.ride_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_ride public.ride_requests%ROWTYPE;
  v_participant RECORD;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_ride FROM public.ride_requests WHERE id = p_ride_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ride not found';
  END IF;

  IF v_ride.creator_id <> v_uid AND NOT public.is_admin(v_uid) THEN
    RAISE EXCEPTION 'Only the ride creator or an administrator can cancel this ride';
  END IF;

  IF v_ride.status IN ('CANCELLED', 'COMPLETED') THEN
    RAISE EXCEPTION 'Ride is already %', v_ride.status;
  END IF;

  UPDATE public.ride_requests
  SET status = 'CANCELLED'
  WHERE id = p_ride_id
  RETURNING * INTO v_ride;

  UPDATE public.connections
  SET status = 'CANCELLED'
  WHERE ride_id = p_ride_id AND status = 'ACTIVE';

  UPDATE public.conversations
  SET status = 'LOCKED', locked_at = timezone('utc', now())
  WHERE ride_id = p_ride_id AND status = 'OPEN';

  FOR v_participant IN
    SELECT DISTINCT user_id FROM public.ride_interests
    WHERE ride_id = p_ride_id AND status IN ('PENDING', 'ACCEPTED')
  LOOP
    INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
    VALUES (
      v_participant.user_id,
      'RIDE_CANCELLED',
      'Ride Cancelled',
      'The ride to ' || v_ride.destination || ' has been cancelled.',
      p_ride_id,
      'cancelled:' || p_ride_id::text || ':' || v_participant.user_id::text
    )
    ON CONFLICT (dedupe_key) DO NOTHING;
  END LOOP;

  RETURN v_ride;
END;
$$;

-- 7. Server-side ride expiration sweep
CREATE OR REPLACE FUNCTION public.expire_overdue_rides()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ride RECORD;
  v_count INTEGER := 0;
BEGIN
  FOR v_ride IN
    SELECT id, creator_id, destination
    FROM public.ride_requests
    WHERE status = 'ACTIVE' AND confirmation_deadline <= timezone('utc', now())
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.ride_requests SET status = 'EXPIRED' WHERE id = v_ride.id;

    INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
    VALUES (
      v_ride.creator_id,
      'RIDE_EXPIRED',
      'Ride Request Expired',
      'Your ride request to ' || v_ride.destination || ' reached its confirmation deadline.',
      v_ride.id,
      'expired:' || v_ride.id::text
    )
    ON CONFLICT (dedupe_key) DO NOTHING;

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

-- 8. Admin review verification document atomically + audit log
CREATE OR REPLACE FUNCTION public.admin_review_verification(
  p_doc_id UUID,
  p_decision public.verification_status_enum,
  p_reason TEXT DEFAULT NULL
)
RETURNS public.verification_documents
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_doc public.verification_documents%ROWTYPE;
BEGIN
  IF NOT public.is_admin(v_uid) THEN
    RAISE EXCEPTION 'Forbidden: administrator permission required';
  END IF;

  IF p_decision NOT IN ('VERIFIED', 'REJECTED') THEN
    RAISE EXCEPTION 'Decision must be VERIFIED or REJECTED';
  END IF;

  IF p_decision = 'REJECTED' AND (p_reason IS NULL OR char_length(trim(p_reason)) < 5) THEN
    RAISE EXCEPTION 'A rejection reason (at least 5 characters) is required';
  END IF;

  SELECT * INTO v_doc FROM public.verification_documents WHERE id = p_doc_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Verification document not found';
  END IF;

  UPDATE public.verification_documents
  SET submission_status = p_decision,
      reviewed_by = v_uid,
      reviewed_at = timezone('utc', now()),
      rejection_reason = CASE WHEN p_decision = 'REJECTED' THEN p_reason ELSE NULL END
  WHERE id = p_doc_id
  RETURNING * INTO v_doc;

  UPDATE public.profiles
  SET verification_status = p_decision
  WHERE id = v_doc.user_id;

  INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id, dedupe_key)
  VALUES (
    v_doc.user_id,
    CASE WHEN p_decision = 'VERIFIED' THEN 'VERIFICATION_APPROVED' ELSE 'VERIFICATION_REJECTED' END,
    CASE WHEN p_decision = 'VERIFIED' THEN 'University ID Verified' ELSE 'ID Verification Rejected' END,
    CASE
      WHEN p_decision = 'VERIFIED' THEN 'Your university ID card has been verified. You can now post and join rides on Whee-Go.'
      ELSE 'Your ID submission was rejected: ' || p_reason || '. Please re-upload a clear ID photograph.'
    END,
    v_doc.id,
    'verif:' || v_doc.id::text || ':' || p_decision::text
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    v_uid,
    'VERIFICATION_' || p_decision::text,
    'verification_documents',
    v_doc.id::text,
    jsonb_build_object('target_user_id', v_doc.user_id, 'reason', p_reason)
  );

  RETURN v_doc;
END;
$$;

-- 9. Admin account status / report moderation audit helper
CREATE OR REPLACE FUNCTION public.admin_set_account_status(
  p_target_user_id UUID,
  p_status public.account_status_enum,
  p_notes TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF NOT public.is_admin(v_uid) THEN
    RAISE EXCEPTION 'Forbidden: administrator permission required';
  END IF;

  UPDATE public.profiles SET account_status = p_status WHERE id = p_target_user_id;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    v_uid,
    'ACCOUNT_STATUS_' || p_status::text,
    'profiles',
    p_target_user_id::text,
    jsonb_build_object('notes', p_notes)
  );
END;
$$;
