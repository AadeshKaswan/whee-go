# Whee-Go

### Same Direction. Shared Journey.

### https://whee-go.vercel.app/

**Find Your People. Share Your Journey.**

Whee-Go is a university-exclusive ride discovery and coordination platform built for **JECRC University students, authorized teaching faculty, and platform administrators.**

It connects verified members of the university community who are travelling in the same direction. Members can publish planned departures, discover overlapping routes, express interest in joining rides, coordinate connections, and communicate privately once a connection is accepted.

Whee-Go makes everyday campus commuting more collaborative, accessible, and community-driven.

> **Platform Philosophy**
>
> Whee-Go is not a taxi booking service or a ride-hailing application. It does not provide vehicles, assign professional drivers, calculate mandatory fares, process payments, or track users through live GPS. It is a platform for discovering and coordinating shared journeys within a trusted university community.

---

## Table of Contents

- [Core Capabilities](#core-capabilities)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Supabase Setup](#supabase-setup)
- [Administrator Access](#administrator-access)
- [Demo Mode](#demo-mode)
- [Testing and Code Quality](#testing-and-code-quality)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)

---

## Core Capabilities

| Feature | Description |
|---|---|
| University-exclusive access | Designed for JECRC University students and authorized teaching faculty. |
| Account verification | Six-digit OTP-based authentication and member verification workflows. |
| Ride discovery | Browse planned departures and discover journeys heading in similar directions. |
| Ride coordination | Express interest in joining rides, manage available capacity, and establish connections. |
| Private messaging | Communicate with accepted ride connections through private conversations. |
| Journey management | Track ride requests, participation, statuses, and journey history. |
| Notifications | Receive updates regarding ride activity and relevant platform events. |
| Member profiles | View university member profiles and relevant verification information. |
| Trust and safety | Includes reporting, blocking, reviews, and account moderation capabilities. |
| Administration | Dedicated administrative console for verification reviews, account management, and platform oversight. |
| AI Assistant | Whee-Go Assistant provides contextual help and FAQs, with optional AI-powered responses. |

---

## Technology Stack

Whee-Go uses a modern TypeScript-based architecture with Supabase providing the backend infrastructure.

### Frontend

- **React 19** – Component-based user interface.
- **TypeScript** – Static typing and improved maintainability.
- **Vite 7** – Development server and production build tooling.
- **Tailwind CSS** – Utility-first styling.
- **Lucide React** – Icon library.
- **React Router v7** – Client-side routing.
- **TanStack Query v5** – Server-state management and data fetching.
- **React Hook Form** – Form state management.
- **Zod** – Schema validation.
- **Recharts** – Data visualization.

### Backend and Infrastructure

- **Supabase PostgreSQL** – Relational database.
- **Supabase Auth** – Authentication and six-digit OTP verification.
- **Row Level Security (RLS)** – Database-level access control.
- **Supabase Storage** – Private verification-document storage and avatar management.
- **Supabase Realtime** – Real-time application updates.
- **Deno Edge Functions** – Server-side functions and integrations.

### Testing and Code Quality

- **Vitest** – Unit and integration testing.
- **Testing Library** – Component testing.
- **ESLint** – Code quality and linting.
- **TypeScript Compiler** – Static type checking.

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Git
- A Supabase project (optional when running in Demo Mode)

### Installation

Clone the repository and navigate to the project directory:

```bash
git clone https://github.com/AadeshKaswan/whee-go.git
cd whee-go
```

Install dependencies:

```bash
npm install
```

Create your local environment file:

```bash
cp .env.example .env
```

Configure your environment variables as described in the [Environment Configuration](#environment-configuration) section.

Start the development server:

```bash
npm run dev
```

Vite will start the application locally. Open the URL displayed in your terminal, typically:

```text
http://localhost:5173/
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Type-checks and generates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally for preview. |
| `npm run typecheck` | Runs TypeScript checking using `tsc --noEmit`. |
| `npm run lint` | Runs ESLint across the TypeScript and TSX source files. |
| `npm test` | Executes the Vitest unit and integration test suite. |

---

## Environment Configuration

Whee-Go uses environment variables to configure its Supabase connection and runtime behavior.

Copy `.env.example` into `.env` and configure the following:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_DEMO_MODE=false
```

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL. |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anonymous client key. |
| `VITE_DEMO_MODE` | Controls Demo Mode behavior. |

**Important security considerations:**

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
- Never expose `GEMINI_API_KEY` or `OPENAI_API_KEY` through `VITE_` environment variables.
- Server-side secrets must be configured through Supabase Edge Function secrets.
- The frontend's publishable/anonymous key is intended for client-side use, but database security must be enforced through properly configured RLS policies.

### Demo Mode Fallback

When Supabase credentials are unavailable, Whee-Go can operate in Demo Mode.

Demo Mode uses an isolated fictional dataset and enables the application to be explored without connecting to a production backend.

See [Demo Mode](#demo-mode) for details.

---

## Supabase Setup

Whee-Go uses Supabase for authentication, data persistence, storage, real-time updates, and server-side functions.

The repository includes database migrations and Edge Functions under the `supabase/` directory.

### 1. Install and Authenticate the Supabase CLI

Install the [Supabase CLI](https://supabase.com/docs/guides/cli), then authenticate:

```bash
supabase login
```

### 2. Link Your Supabase Project

```bash
supabase link --project-ref <your-project-ref>
```

Replace `<your-project-ref>` with your actual Supabase project reference.

### 3. Apply Database Migrations

Push the migrations located in `supabase/migrations/`:

```bash
supabase db push
```

The migrations establish the application's database schema, security policies, storage configuration, and transactional database functions.

**Database schema — 16 tables**

| Category | Tables |
|---|---|
| Identity and verification | `profiles`, `verification_documents` |
| Rides and connections | `ride_requests`, `ride_interests`, `connections` |
| Communication | `conversations`, `conversation_members`, `messages`, `notifications` |
| Community and safety | `reviews`, `reports`, `blocked_users` |
| Administration | `admin_users`, `audit_logs`, `platform_settings`, `platform_feedback` |

**Storage buckets**

- `verification-documents` – Private storage for member verification documents.
- `avatars` – User profile avatar storage.

**Atomic database operations**

The migrations also define `SECURITY DEFINER` RPCs to handle important state transitions and administrative operations:

| RPC | Purpose |
|---|---|
| `create_ride_interest` | Creates a ride interest. |
| `accept_ride_interest` | Accepts a ride interest and establishes the relevant connection. |
| `decline_ride_interest` | Declines a ride interest. |
| `withdraw_ride_interest` | Withdraws a previously submitted interest. |
| `complete_ride` | Marks a journey as completed. |
| `cancel_ride` | Cancels a ride. |
| `expire_overdue_rides` | Expires overdue active rides. |
| `admin_review_verification` | Processes member verification reviews. |
| `admin_set_account_status` | Changes account status through administrative controls. |

### 4. Deploy Supabase Edge Functions

Deploy the included Edge Functions:

```bash
supabase functions deploy expire-rides
supabase functions deploy drift-assistant
```

The functions provide:

- **`expire-rides`** – Handles the expiration of overdue active rides.
- **`drift-assistant`** – Provides backend functionality for the Whee-Go Assistant.

### 5. Configure AI Assistant Secrets (Optional)

The AI-powered Whee-Go Assistant supports an optional Gemini API integration.

Configure the API key as a server-side Supabase secret:

```bash
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

Without the API key, the assistant falls back to its built-in FAQ guidance.

### 6. Schedule Automatic Ride Expiration

Configure Supabase Cron to invoke the `expire-rides` Edge Function periodically, for example, once every minute.

This allows overdue `ACTIVE` rides to transition automatically to `EXPIRED` and notifies their respective creators.

Refer to the [Supabase Cron documentation](https://supabase.com/docs/guides/cron) for scheduling configuration.

---

## Administrator Access

Whee-Go does not allow users to create administrator accounts through public registration.

Administrator privileges must be granted manually through the Supabase SQL Editor.

### Granting Administrator Access

1. Register a normal user account.
2. Complete the account verification process.
3. Locate the user's UUID in the `public.profiles` table or Supabase Auth dashboard.
4. Execute the following SQL using an appropriately privileged database account:

```sql
INSERT INTO public.admin_users (user_id, role)
VALUES ('<USER_UUID>', 'SUPER_ADMIN');
```

Replace `<USER_UUID>` with the actual UUID of the intended administrator.

Administrator roles and permissions are managed independently of public registration.

---

## Demo Mode

Demo Mode allows the platform to be explored without connecting to a live Supabase backend.

It provides a persistent **DEMO MODE** banner to distinguish simulated activity from production functionality.

### Included Demo Dataset

| Resource | Sample Data |
|---|---|
| Member profiles | 6 fictional university members |
| Ride requests | 8 fictional rides covering active, full, expired, completed, and cancelled states |
| Conversations | 3 fictional conversations, including a locked completed conversation |
| Notifications | Sample notification records |
| Verification | Sample pending and approved verification records |

### Demo Mode Characteristics

- Demo accounts are explicitly labelled `(Demo)`.
- Fictional users are never represented as genuinely verified production members.
- All demo activity operates on an isolated fictional dataset.
- Core business rules are represented, including IST countdowns, ride capacity limits, owner-only withdrawal, conversation locking, and administrator-only verification.

Demo Mode is intended for application exploration and demonstration, not production authentication or real-world ride coordination.

---

## Testing and Code Quality

Before deploying changes, run the project's quality checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

These checks cover:

- TypeScript compilation and static type validation.
- Code quality and linting.
- Unit and integration tests.
- Production build generation.

The production-ready frontend bundle is generated in:

```text
dist/
```

---

## Deployment

Whee-Go separates frontend hosting from backend infrastructure.

### Frontend Deployment

The Vite production build can be deployed to static hosting platforms such as:

- [Vercel](https://vercel.com/)
- [Netlify](https://www.netlify.com/)
- [Cloudflare Pages](https://pages.cloudflare.com/)

For Vercel, the recommended configuration is:

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Configure the required `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables in the hosting provider's project settings.

For client-side React Router navigation, configure an SPA rewrite so direct navigation and page refreshes work on nested routes.

### Backend Deployment

The Supabase backend must be configured independently.

Ensure that:

- Database migrations have been applied.
- Row Level Security policies are enabled and correctly configured.
- Storage buckets and their access policies are configured.
- Edge Functions have been deployed.
- Required server-side secrets have been configured.
- Ride expiration scheduling has been enabled.

A successful frontend deployment alone does not indicate that the backend is production-ready.

---

## Security Considerations

Whee-Go is designed around a university-exclusive membership model and controlled access to user information.

Important security principles include:

- Database access is governed by Row Level Security.
- Administrator privileges are not available through public registration.
- Verification documents are stored in private storage.
- Server-side API keys and privileged credentials must never be exposed to the browser.
- Administrative operations use dedicated database functions and access controls.
- User reports, blocking, account moderation, and audit logging support platform safety and oversight.

Security policies should be reviewed and tested before the platform is made available to real university members.

---

<p align="center">

**Whee-Go**

*Same Direction. Shared Journey.*

Built for the JECRC University community.

</p>
