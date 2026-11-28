# WHEE-GO — Project Plan

**Application:** Whee-Go (JECRC University Student & Faculty Ride Connect Platform)  
**Taglines:** "Same Direction. Shared Journey." | "Find Your People. Share Your Journey."  
**Timezone:** Asia/Kolkata (IST, UTC+05:30)

## 1. Objectives & Scope

Whee-Go is a university-exclusive ride discovery and coordination platform for JECRC University students, authorized faculty, and administrators. It enables members heading in the same direction to publish planned journeys, discover matching routes, send/manage connection interests, coordinate in private post-acceptance chats, and submit post-journey feedback.

**Non-Goals (Explicitly Excluded):**
- No taxi booking, driver assignment, or fare calculation/payments.
- No live GPS tracking or public disclosure of exact home addresses, phone numbers, emails, or full university IDs.
- No self-registration for administrators.

## 2. Implementation Phases

| Phase | Scope | Key Deliverables |
|---|---|---|
| **A — Foundation** | Workspace setup, Vite + React + TS + Tailwind + shadcn-style UI primitives, brand tokens, typography, wordmark & favicon, responsive AppShell & Mobile Bottom Nav | `package.json`, `tailwind.config.ts`, `src/styles/tokens.css`, `src/components/ui/*`, `src/components/layout/*` |
| **B — Public Website** | Landing page (hero illustration in burgundy/champagne palette, 4-step How It Works, Why Whee-Go, Verified Community, Benefits, FAQs, Footer), How It Works, About, Login, Registration, Forgot Password, Reset Password, Verification Status | `src/pages/public/*` |
| **C — Backend Foundation** | PostgreSQL schema (14 tables), RLS policies, atomic RPC functions, storage buckets/policies, Edge Functions (`expire-rides`, `drift-assistant`), typed Supabase client, clearly labelled Demo Mode engine | `supabase/migrations/*`, `supabase/functions/*`, `src/lib/supabase.ts`, `src/lib/demo/*` |
| **D — Core Platform** | Mandatory ID Card Verification upload/status/resubmission, personalized IST Dashboard, Post a Ride (IST validation, capacity, deadline, custom suggestions), Explore Rides (debounced search, filters, sorting, pagination) | `src/pages/app/VerificationPage.tsx`, `DashboardPage.tsx`, `PostRidePage.tsx`, `ExploreRidesPage.tsx` |
| **E — Connections** | Atomic interest creation, acceptance, decline, strict owner-only withdrawal, group capacity enforcement, My Journeys (4 tabs), IST live countdown & auto-expiration | `src/pages/app/MyJourneysPage.tsx`, `RideDetailPage.tsx`, `src/components/rides/*` |
| **F — Communication** | Realtime 1:1 private messaging post-acceptance, read receipts, unread counts, automatic chat locking on ride completion/cancellation, persistent Notifications center | `src/pages/app/MessagesPage.tsx`, `NotificationsPage.tsx` |
| **G — Profiles, Reviews & Assistant** | User Profile (consent-based phone sharing, privacy controls, password change), Post-journey Reviews & General Feedback, Safety/Report/Block workflows, Whee-Go Assistant (Drift Assistant) | `src/pages/app/ProfilePage.tsx`, `SettingsPage.tsx`, `HelpSupportPage.tsx`, `src/components/assistant/*` |
| **H — Administration** | Protected Admin area: Overview metrics, Member Management, Secure ID Verification Review (signed URLs + audit log), Ride Moderation, User Reports, Reviews & Feedback, Analytics charts (Recharts), Admin Settings (domain allowlist) | `src/pages/admin/*` |
| **I — QA & Verification** | TypeScript check, ESLint, Vitest unit & integration tests, production build, live browser verification (desktop & mobile viewports, console/network audit) | `TESTING_REPORT.md`, `README.md`, `dist/` |

## 3. Acceptance Criteria Mapping

Every requirement from Section 31 (Items 1–30) will be verified via automated Vitest tests (IST math, validation schemas, interest/withdrawal/capacity/chat-lock/expiry state transitions, RLS/permission checks) and interactive browser testing across desktop and mobile viewports.
