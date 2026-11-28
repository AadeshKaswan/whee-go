# WHEE-GO — Testing & QA Report

## 1. Automated Technical Checks (After Commercial Visual Polish)

| Check | Command | Result | Details |
|---|---|---|---|
| Comic Outline & Sticker Shadow Audit | `Select-String` across `src/` | **PASS** | `0` `shadow-sticker` or comic `border-2` card/panel outlines remain (`Button.tsx` spinner stroke only) |
| TypeScript check | `npm run typecheck` | **PASS** | 0 errors |
| ESLint | `npm run lint` | **PASS** | 0 errors (2 non-blocking `react-refresh/only-export-components` warnings on `src/hooks/useAuth.tsx` and `src/hooks/useToast.tsx`) |
| Unit & Integration Tests | `npm test` (Vitest) | **PASS** | 3 test files, **9 / 9 tests passed** (`3.15s`) |
| Production Build | `npm run build` (`tsc -b && vite build`) | **PASS** | 2219 modules transformed cleanly in `7.23s` (`dist/` generated) |

### Test Suite Coverage (`src/test/`)
1. `src/test/ist.test.ts` (2 tests): IST (`Asia/Kolkata`, UTC+05:30) conversions, formatting, and countdown math.
2. `src/test/demoEngine.test.ts` (5 tests): Pending verification blocking, admin-only verification + audit logs, capacity enforcement + strict owner-only withdrawal, automatic chat locking on ride completion, and post-journey review rules.
3. `src/test/uiComponents.test.tsx` (2 tests): `RideCard` withdrawal visibility rules and `OtpInput` 6-digit paste & submit flow.

## 2. Live Browser Visual & Functional QA (`http://127.0.0.1:4173`)

Verified against the built `vite preview` server across Desktop (`1280x800`) and Mobile (`390x844`) viewports:

- **Visual Polish & Editorial Artwork (`public/assets/illustrations/`):**
  - All 4 bespoke illustrations loaded with HTTP `200`/`304`, non-zero rendered `boundingBox()` dimensions, and clean visual framing: `hero-mobility.jpg` (`574.8 x 431.1 px`), `campus-community.jpg` (`578.8 x 325.6 px`), `trust-verification.jpg` (`340 x 255 px`), and `empty-route.jpg` (`176 x 112 px`).
  - Zero comic `2px` black outlines or cartoon stick-figure SVGs remained across pages.
- **Desktop (`1280x800`):**
  - **Landing Page (`/`):** Midnight Plum Hero (`"GO YOUR WAY. GO TOGETHER."`), bespoke twilight illustration + overlapping demo route card, interactive Schematic Route Map (`JECRC`, `Airport`, `Railway Stn`, `Sindhi Camp`, `Hawa Mahal`), 4-stage infographic, Bento panels, Campus Mobility Culture story, Trust & Verification section, FAQ accordion, and Footer.
  - **Member Flows (`demo-user-aarav`):** `/login`, `/dashboard` (welcome banner, 4 metric blocks, `Journey Activity Timeline`, matching corridors, upcoming journeys, recent notifications), `/explore` (Route Cards vs Route Board schematic toggle, impossible search `zzzznoexist` triggering `empty-route.jpg`, and `Clear filters` recovery), `/rides/demo-ride-4`, `/post-ride` (3-stage Journey Builder + Live Route Preview), `/my-journeys`, `/messages` (active threads + locked completed thread displaying `Journey Completed · Locked`), `/profile`, `/verification`, `/notifications`, and interactive floating **Whee-Go Assistant** FAQ popover.
  - **Admin Console (`demo-user-tara`):** `/admin`, `/admin/verifications`, and `/admin/analytics` featuring dark Midnight Plum sidebar, refined hairline cards, `Top Destinations` Recharts bar chart (6 bars), and `Member Verification Breakdown` donut chart (3 slices).
- **Mobile (`390x844`):**
  - Verified `/`, `/explore`, and `/dashboard` with **0 horizontal overflow** (width stayed cleanly constrained to viewport with mobile drawer/bottom navigation).
- **Runtime Hygiene:**
  - **Console errors:** `0`
  - **Failed HTTP requests:** `0`
