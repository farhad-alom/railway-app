# Project Backlog — Railway Ticket Booking System

**Stage:** 06 — Use Cases, Acceptance Criteria & Project Delivery Planning
**Document:** docs/PROJECT_BACKLOG.md
**Scope:** MVP only. Application code: none.
**Estimate unit:** focused hours (solo developer + AI assistance).

> Estimates are planning guidance, not commitments. They assume familiarity will grow over sprints; integration items (better-auth, SSLCommerz, Resend, Vercel) carry the most uncertainty.

---

## 1. ID Scheme

| Prefix | Meaning |
|--------|---------|
| `EP-xx` | Epic |
| `US-xx` | User Story |
| `T-xx.y` | Task under a story |
| `ST-xx.y.z` | Subtask under a task |

**Priority:** `P0` = MVP-critical, `P1` = MVP-important, `P2` = MVP-optional.

**Definition of Done (DoD) — applies to every story:**
- Code is TypeScript (strict), formatted (Prettier), lint-clean (ESLint).
- Zod validation on all inputs; errors use the centralized error handler.
- Auth + role checks applied where relevant; ownership enforced.
- Unit/integration tests written and passing for the story's logic.
- No regression in existing tests; no unnecessary dependencies.
- Matches `docs/REQUIREMENTS.md`, `docs/API.md`, `docs/DATABASE.md` contracts.
- Spot-checked manually in the UI (frontend stories).

---

## 2. Epics Overview

| Epic | Title | Est. (h) | Priority | Depends on |
|------|-------|----------|----------|------------|
| EP-01 | Project Setup & Tooling | 12 | P0 | — |
| EP-02 | Backend Foundation & Data Layer | 24 | P0 | EP-01 |
| EP-03 | Authentication & Authorization (better-auth) | 24 | P0 | EP-02 |
| EP-04 | Railway Management (Admin/Operator) | 34 | P0 | EP-02, EP-03 |
| EP-05 | Train Search & Seat Availability | 20 | P0 | EP-04 |
| EP-06 | Booking (Pay-First) | 22 | P0 | EP-03, EP-05 |
| EP-07 | Payment (SSLCommerz) & Email (Resend) | 36 | P0 | EP-06 |
| EP-08 | Frontend (Public + Passenger + Operator + Admin) | 62 | P0 | EP-03, EP-05, EP-06, EP-07 |
| EP-09 | Testing, Security & Deployment | 30 | P0 | EP-08 |
| **Total** | | **264** | | |

---

## 3. Backlog Detail

### EP-01 — Project Setup & Tooling (12h, P0)

**US-01 — Initialize client and server projects**
- *As a developer, I want runnable TypeScript client and server projects so that feature work can begin.*
- Est: 12h · Priority: P0 · Depends: —
- Tasks:
  - T-01.1 Init `client/` with Next.js + TypeScript + Tailwind + shadcn/ui (4h)
  - T-01.2 Init `server/` with Express + TypeScript, tsconfig, dev script (4h)
  - T-01.3 Shared ESLint + Prettier, `.gitignore`, `.env.example` files (2h)
  - T-01.4 Verify both apps run locally; document scripts (2h)
- Completion criteria: `client` and `server` both start; lint/format commands work; no business logic yet.

---

### EP-02 — Backend Foundation & Data Layer (24h, P0)

**US-02 — Backend skeleton with DB, middleware, errors, validation**
- Est: 16h · Priority: P0 · Depends: EP-01
- Tasks:
  - T-02.1 Env validation + config module (2h)
  - T-02.2 MongoDB Atlas connection with pooling (3h)
  - T-02.3 Security middleware: helmet, CORS allowlist, rate limiting, request logging (4h)
  - T-02.4 Centralized error handling + async wrapper + standard JSON error shape (3h)
  - T-02.5 Zod validation middleware pattern (2h)
  - T-02.6 Health-check route + basic tests (2h)
- Completion criteria: server connects to Atlas; `/health` returns ok; unknown routes/errors return consistent JSON; tests pass.

**US-03 — Mongoose models & indexes**
- *As a developer, I want typed models so that data is consistent and concurrency-safe.*
- Est: 8h · Priority: P0 · Depends: US-02
- Tasks:
  - T-03.1 User model (1h)
  - T-03.2 Station, Train, Route models (2h)
  - T-03.3 Schedule, Coach, Seat models (2h)
  - T-03.4 Booking, Payment models (2h)
  - T-03.5 Unique/compound indexes + model unit tests (1h)
- Completion criteria: models enforce the constraints in `docs/DATABASE.md` (seat uniqueness per schedule, no duplicate booking, booking status enum incl. `unconfirmed`).

---

### EP-03 — Authentication & Authorization (24h, P0)

**US-04 — Auth endpoints via better-auth**
- *As a passenger/operator/admin, I want to register/log in/out and fetch my session.*
- Est: 16h · Priority: P0 · Depends: EP-02
- Tasks:
  - T-04.1 Configure better-auth with Mongoose adapter + HttpOnly cookies (5h)
  - T-04.2 Register, login, logout, session, me endpoints (5h)
  - T-04.3 Zod validation + rate limiting on auth routes (3h)
  - T-04.4 Seed initial admin/operator accounts (3h)
- Completion criteria: login sets HttpOnly session cookie; `/auth/me` returns role; logout invalidates session.

**US-05 — RBAC + ownership middleware**
- Est: 6h · Priority: P0 · Depends: US-04
- Tasks:
  - T-05.1 `requireAuth` + `requireRole` middleware (3h)
  - T-05.2 Ownership enforcement helper (bookings) (2h)
  - T-05.3 RBAC tests (403 for operator on user management) (1h)
- Completion criteria: protected routes return 401 unauthenticated, 403 on wrong role.

**US-06 — Auth test coverage**
- Est: 2h · Priority: P0 · Depends: US-05
- Completion criteria: tests for valid login, invalid credentials, unauthorized access, role boundaries.

---

### EP-04 — Railway Management (34h, P0)

**US-07 — Station CRUD** (5h, depends EP-03) — admin/operator.
**US-08 — Train CRUD + validation** (6h) — name/number, origin, destination, departure/arrival times, fixed fare BDT; origin ≠ destination.
**US-09 — Route & fixed-fare CRUD** (5h) — unique origin+destination; fare > 0.
**US-10 — Schedule CRUD** (8h) — required travel date; unique train+date; block unsafe changes when confirmed bookings exist.
**US-11 — Coach & Seat management** (6h) — max 100 seats per schedule; seat uniqueness; no seat class.
**US-12 — Permissions & validation tests** (4h) — operator forbidden on users/settings; validation edge cases.

- Completion criteria: all CRUD enforced with Zod + RBAC; unsafe schedule changes blocked; seed data script loads sample stations/trains/routes/schedules; tests pass.

---

### EP-05 — Train Search & Seat Availability (20h, P0)

**US-13 — Train search by origin/destination/date** (8h) — returns schedules with times, fixed fare BDT, available seats (confirmed-only).
**US-14 — Seat availability listing** (8h) — per-schedule seat list with availability; empty/invalid handling.
**US-15 — Search/availability tests** (4h) — route + date search, empty results, validation errors.

- Completion criteria: `GET /search/trains` and `GET /schedules/:id/seats` match `docs/API.md`; availability counts only confirmed bookings; tests pass.

---

### EP-06 — Booking Pay-First (22h, P0)

**US-16 — Create pending booking + initiate payment** (8h) — no holds; duplicate prevention; server-side fare.
**US-17 — Booking history & details with ownership** (6h) — passenger sees only own; admin/operator see all.
**US-18 — Booking status model** (4h) — `pending → confirmed/unconfirmed/failed/expired`; status guard.
**US-19 — Booking tests** (4h) — duplicate booking, ownership, status transitions.

- Completion criteria: duplicate seat+schedule rejected (409); fare computed server-side; ownership enforced; tests pass.

---

### EP-07 — Payment (SSLCommerz) & Email (Resend) (36h, P0)

**US-20 — SSLCommerz Standard session creation** (8h) — backend-only; BDT; amount/booking reference.
**US-21 — Webhook verification + idempotency** (10h) — signature, amount, currency, reference; replay-safe.
**US-22 — Availability check at payment + paid-but-unconfirmed** (8h) — confirm if free; else `unconfirmed` + 48h refund flag.
**US-23 — Resend confirmation email** (4h) — on confirmed booking only.
**US-24 — Payment/email tests** (6h) — success, fail, race (two payments one seat), replay webhook, signature mismatch.

- Completion criteria: only verified webhooks change state; exactly-once processing; confirmation email on success; unconfirmed path flagged; tests pass.

---

### EP-08 — Frontend (62h, P0)

**US-25 — App shell + API client + auth context** (10h) — routing, layout, session-aware UI.
**US-26 — Auth pages** (6h) — register/login/logout.
**US-27 — Search + results + train details** (10h) — loading/empty/error states.
**US-28 — Seat selection + booking + payment redirect/return** (12h) — pay-first flow; return states.
**US-29 — Passenger dashboard** (8h) — bookings list/details; paid-but-unconfirmed message.
**US-30 — Operator dashboard** (10h) — railway CRUD UI (trains/schedules/seats).
**US-31 — Admin dashboard** (6h) — users, settings, all bookings/payments.

- Completion criteria: role-appropriate navigation; all states handled; contract-compliant API calls; no cancellation/refund/waitlist/hold UI.

---

### EP-09 — Testing, Security & Deployment (30h, P0)

**US-32 — Integration/E2E critical flows** (10h) — register→login→search→book→pay→confirm; race condition.
**US-33 — Security review** (6h) — CORS, rate limits, validation, webhook signatures, cookie flags, no secret leakage.
**US-34 — Vercel deployment (client + server) + MongoDB Atlas** (8h) — env vars, CORS origins, connection pooling, cold-start notes.
**US-35 — Deployment docs + regression + risk report** (6h) — `docs/DEPLOYMENT.md`, final test run, residual risks.

- Completion criteria: lint + typecheck + tests green; app deployed; docs complete; risks documented; no unsupported production-readiness claims.

---

## 4. Future Scope (Not in MVP)

| ID | Item | Notes |
|----|------|-------|
| FUT-01 | Temporary seat holds (10-minute hold) | Deferred by decision. |
| FUT-02 | Automatic refunds + user-initiated cancellation | MVP refunds are manual, 48h for paid-but-unconfirmed only. |
| FUT-03 | Waitlist | Excluded from MVP. |
| FUT-04 | Dedicated support UI | Excluded from MVP. |
| FUT-05 | Email verification | Excluded from MVP. |

---

## 5. Dependency Graph (high level)

```
EP-01 → EP-02 → EP-03 → EP-04 → EP-05
                    │              │
                    └────→ EP-06 ──┘
                              │
                              ▼
                            EP-07 → EP-08 → EP-09
```

---

*No application code written. Planning artifact only.*
