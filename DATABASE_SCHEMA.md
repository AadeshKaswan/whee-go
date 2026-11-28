# WHEE-GO — PostgreSQL Database Schema

All timestamps are stored as `TIMESTAMPTZ` (UTC) and rendered in `Asia/Kolkata` (IST, `UTC+05:30`).

## Entity Relationship Summary

1. **`profiles`** (1:1 with `auth.users`)
   - `id` (UUID PK, FK `auth.users.id`), `full_name`, `university_email` (unique), `university_id_number`, `phone_number`, `avatar_url`, `account_type` (`student` | `faculty`), `department`, `semester`, `designation`, `verification_status` (`PENDING` | `VERIFIED` | `REJECTED`), `account_status` (`ACTIVE` | `SUSPENDED`), `share_phone_with_connections` (boolean default false), `is_demo` (boolean default false), `created_at`, `updated_at`.
   - Public-safe view/projection `public_member_profiles` exposes only `id`, `full_name`, `avatar_url`, `account_type`, `department`, `semester`, `designation`, `verification_status`, `created_at`.

2. **`verification_documents`**
   - `id` (UUID PK), `user_id` (UUID FK `profiles.id` ON DELETE RESTRICT), `private_file_path`, `submission_status` (`PENDING` | `VERIFIED` | `REJECTED`), `reviewed_by` (UUID FK `profiles.id`), `reviewed_at`, `rejection_reason`, `created_at`.
   - Indexed on `(user_id, created_at DESC)` and `(submission_status)`.

3. **`ride_requests`**
   - `id` (UUID PK), `creator_id` (UUID FK `profiles.id`), `starting_location`, `destination`, `departure_at` (TIMESTAMPTZ), `max_group_size` (INT CHECK `>= 2 AND <= 12`, creator included), `confirmation_deadline` (TIMESTAMPTZ), `transport_preference` (`Taxi` | `Auto` | `Personal Vehicle` | `Other`), `additional_message`, `status` (`ACTIVE` | `FULL` | `EXPIRED` | `CANCELLED` | `COMPLETED`), `completed_at`, `created_at`, `updated_at`.
   - Indexed on `(status, confirmation_deadline)`, `(departure_at)`, `(creator_id)`.

4. **`ride_interests`**
   - `id` (UUID PK), `ride_id` (UUID FK `ride_requests.id`), `user_id` (UUID FK `profiles.id`), `status` (`PENDING` | `ACCEPTED` | `DECLINED` | `WITHDRAWN`), `created_at`, `updated_at`.
   - `UNIQUE (ride_id, user_id)`.

5. **`connections`**
   - `id` (UUID PK), `ride_id` (UUID FK `ride_requests.id`), `creator_id` (UUID FK `profiles.id`), `member_id` (UUID FK `profiles.id`), `status` (`ACTIVE` | `CANCELLED` | `COMPLETED`), `created_at`.
   - `UNIQUE (ride_id, member_id)`.

6. **`conversations`**
   - `id` (UUID PK), `ride_id` (UUID FK `ride_requests.id`), `status` (`OPEN` | `LOCKED`), `locked_at`, `created_at`.
   - Supports 1:1 private conversations per accepted creator–member pair on a ride via `conversation_members`.

7. **`conversation_members`**
   - `conversation_id` (UUID FK `conversations.id`), `user_id` (UUID FK `profiles.id`), `joined_at`.
   - `PRIMARY KEY (conversation_id, user_id)`.

8. **`messages`**
   - `id` (UUID PK), `conversation_id` (UUID FK `conversations.id` ON DELETE RESTRICT), `sender_id` (UUID FK `profiles.id`), `message_content`, `read_at`, `created_at`.
   - Indexed on `(conversation_id, created_at ASC)`.

9. **`notifications`**
   - `id` (UUID PK), `user_id` (UUID FK `profiles.id`), `notification_type`, `title`, `message`, `related_entity_id`, `dedupe_key` (TEXT UNIQUE nullable), `is_read` (BOOLEAN DEFAULT false), `created_at`.

10. **`reviews`**
    - `id` (UUID PK), `ride_id` (UUID FK `ride_requests.id`), `reviewer_id` (UUID FK `profiles.id`), `reviewed_user_id` (UUID FK `profiles.id`), `rating` (INT CHECK `1..5`), `review_content`, `created_at`.
    - `UNIQUE (ride_id, reviewer_id, reviewed_user_id)`.

11. **`reports`**
    - `id` (UUID PK), `reporter_id` (UUID FK `profiles.id`), `reported_user_id` (UUID FK `profiles.id`), `ride_id` (UUID FK `ride_requests.id`), `message_id` (UUID FK `messages.id`), `category`, `description`, `status` (`OPEN` | `UNDER_REVIEW` | `RESOLVED` | `DISMISSED`), `moderator_notes`, `reviewed_by` (UUID FK `profiles.id`), `created_at`, `resolved_at`.

12. **`blocked_users`**
    - `id` (UUID PK), `blocker_id` (UUID FK `profiles.id`), `blocked_user_id` (UUID FK `profiles.id`), `created_at`.
    - `UNIQUE (blocker_id, blocked_user_id)`.

13. **`admin_users`**
    - `user_id` (UUID PK FK `profiles.id`), `role` (`SUPER_ADMIN` | `MODERATOR` | `VERIFIER`), `permissions` (JSONB), `created_at`.

14. **`audit_logs`**
    - `id` (UUID PK), `actor_id` (UUID FK `profiles.id`), `action`, `entity_type`, `entity_id`, `metadata` (JSONB), `created_at`.

15. **Supporting Configuration & Feedback Tables**
    - `platform_settings` (`key` TEXT PK, `value` JSONB, `updated_at`, `updated_by`) — stores configurable permitted university email domains and platform policy settings.
    - `platform_feedback` (`id` UUID PK, `user_id` UUID FK `profiles.id`, `category`, `subject`, `message`, `status`, `created_at`) — stores bug reports, feature requests, and UX feedback for admin review.

## Cascading & Preservation Policy

Conversations, messages, audit logs, and verification records use `ON DELETE RESTRICT` or soft-suspension (`account_status = 'SUSPENDED'`) rather than destructive cascade deletes so safety, moderation, and compliance history are preserved.
