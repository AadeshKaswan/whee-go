# WHEE-GO — System Architecture

## 1. High-Level Architecture

Whee-Go uses a modular client-server architecture backed by Supabase (PostgreSQL + Auth + Private Storage + Realtime + Edge Functions), with a clearly isolated Demo Mode fallback when Supabase environment credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are not configured.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        React 19 + TypeScript + Vite                     │
│  Tailwind CSS + Custom Design Tokens (#4a0e1e, #800020, #f3de8a, ...)   │
│  React Router v7  │  TanStack Query v5  │  React Hook Form + Zod        │
├─────────────────────────────────────────────────────────────────────────┤
│                    Service Abstraction Layer (src/services/*)           │
│     • authService   • verificationService   • rideService               │
│     • interestService • chatService         • notificationService       │
│     • profileService  • reviewReportService • adminService              │
│     • assistantService                                                  │
├──────────────────────────────┬──────────────────────────────────────────┤
│   Live Mode (Supabase SDK)   │  Demo Mode (No Credentials Configured)   │
│  • Supabase Auth + 6-OTP     │  • Explicitly bannered "DEMO MODE"       │
│  • PostgREST + Atomic RPCs   │  • LocalStorage + BroadcastChannel sync  │
│  • Private Storage + Signed  │  • Enforces identical rules (RLS parity, │
│  • Realtime Channels         │    capacity, withdrawal, chat lock, IST) │
│  • Edge Functions            │  • Fictional demo dataset (6 users, 8    │
│                              │    rides, 3 chats, pending/approved/etc) │
└──────────────────────────────┴──────────────────────────────────────────┘
```

## 2. Frontend Directory Structure

```
src/
├── components/
│   ├── ui/              # Accessible primitives (Button, Input, Card, Badge, Modal, Skeleton, Toast, Tabs, Avatar)
│   ├── brand/           # Whee-Go wordmark, route-inspired W SVG logo, Hero Illustration
│   ├── layout/          # PublicNavbar, AppShell (Desktop Sidebar + Mobile Bottom Nav), AdminShell, ErrorBoundary
│   ├── auth/            # ProtectedRoute, VerifiedGuard, AdminGuard, OtpInput (6-digit paste/auto-advance)
│   ├── rides/           # RideCard, CountdownBadge (IST), RideFilters, InterestList, ReportModal
│   ├── chat/            # ConversationList, ChatWindow, MessageBubble, LockedBanner
│   └── assistant/       # DriftAssistant (floating Whee-Go Assistant widget)
├── lib/
│   ├── ist.ts           # Strict Asia/Kolkata (UTC+05:30) formatting, parsing, countdown math
│   ├── validation.ts    # Zod schemas for auth, rides, reviews, reports, profile
│   ├── supabase.ts      # Typed Supabase client (null-safe when env vars absent)
│   └── demo/            # Seed data & stateful demo engine (strictly separated)
├── services/            # Unified API layer routing to Supabase or Demo Engine
├── hooks/               # useAuth, useCountdown, useRealtimeSync, useDebounce, useToast
├── pages/
│   ├── public/          # Landing, HowItWorks, About, Login, Register, ForgotPassword, ResetPassword, VerificationStatus
│   ├── app/             # Dashboard, ExploreRides, PostRide, RideDetail, MyJourneys, Messages, Notifications, Profile, Settings, HelpSupport, Verification
│   └── admin/           # AdminDashboard, MemberManagement, IdVerification, RideModeration, UserReports, ReviewsFeedback, PlatformAnalytics, AdminSettings
├── types/               # Strict TypeScript domain & database types (zero unnecessary `any`)
└── styles/              # tokens.css & Tailwind base configuration
```

## 3. Security & Privacy Boundaries

1. **Authentication & Role Separation:** Public registration only permits `student` or `faculty`. Administrator roles live in `admin_users`, checked via `is_admin(auth.uid())` security-definer functions and server-side RLS.
2. **Mandatory ID Verification:** New accounts start as `verification_status = 'PENDING'`. ID card images upload to a private `verification-documents` bucket. Only admins can generate short-lived signed URLs and invoke `admin_review_verification`. Unverified users are blocked at both UI guards and PostgreSQL RLS/RPC checks from posting or joining rides.
3. **Privacy by Default:** Public ride cards and member previews never expose `phone_number`, `university_email`, `university_id_number`, `private_file_path`, or exact home addresses. Phone sharing requires explicit opt-in consent (`share_phone_with_connections`).
4. **Atomic Concurrency Control:** Accepting interests locks the `ride_requests` row (`FOR UPDATE`), verifies active status & non-expiry (`confirmation_deadline > now()`), enforces `accepted_count + 1 < max_group_size` (creator included in `max_group_size`), inserts into `connections` and `conversations` + `conversation_members`, and transitions ride status to `FULL` when capacity is reached.
5. **Strict Withdrawal Rules:** `withdraw_ride_interest` enforces `auth.uid() = ride_interests.user_id` and `status IN ('PENDING', 'ACCEPTED')`. Ride creators and third parties receive a permission error.
6. **Automatic Chat Locking:** `complete_ride` and `cancel_ride` atomically update `ride_requests.status` and set `conversations.status = 'LOCKED'` with `locked_at = now()`. An RLS `INSERT` policy and trigger on `messages` reject any new messages when the parent conversation is locked.
7. **IST Timezone Discipline:** All database timestamps are stored as `TIMESTAMPTZ` in UTC. Expiration comparisons use PostgreSQL `now()`. All client displays and inputs convert explicitly via `Asia/Kolkata` (`UTC+05:30`).

## 4. Realtime & Expiration Strategy

- **Realtime:** Subscriptions on `messages`, `notifications`, `ride_interests`, `ride_requests`, and `conversations` are keyed per user/conversation and cleanly unsubscribed on unmount via `useEffect` cleanup.
- **Expiration:** Server-side `expire_overdue_rides()` RPC + `supabase/functions/expire-rides` Edge Function mark expired `ACTIVE` rides as `EXPIRED`, notify creators (idempotently preventing duplicates), and lock no-longer-active workflows. Every write RPC also checks `confirmation_deadline <= now()` before mutating state.
