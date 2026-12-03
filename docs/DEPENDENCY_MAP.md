# Dependency Map — Railway Ticket Booking System

**Stage:** 06 — Use Cases, Acceptance Criteria & Project Delivery Planning  
**Document:** docs/DEPENDENCY_MAP.md  
**Scope:** MVP only. Application code: none.  
**Consistent with:** docs/PROJECT_BACKLOG.md, docs/SPRINT_PLAN.md, docs/PROJECT_TIMELINE.md, docs/ARCHITECTURE.md, docs/DATABASE.md, docs/API.md

---

## 1. Purpose

This document maps how the system's modules depend on each other, shows the correct order to build them, and highlights which dependencies block progress. It is written to be simple and beginner-friendly. No application code is described here — only planning relationships.

---

## 2. The Seven Modules

| Module | What it does (MVP) | Lives in |
|--------|--------------------|----------|
| **Backend** | Express server, MongoDB connection, Mongoose models, Zod validation, centralized error handling, security middleware | `server/` |
| **Authentication** | Register, login, logout, session (HttpOnly cookie), role-based access control (passenger / operator / admin) via better-auth | `server/` |
| **Train Management** | Stations, trains, routes, schedules, coaches — CRUD for operators/admins | `server/` |
| **Seat Availability** | Search trains by origin/destination/date; list seats per schedule with confirmed-only availability | `server/` |
| **Booking** | Create pending bookings (pay-first, no holds), duplicate prevention, booking history, status model (`pending → confirmed / unconfirmed / failed / expired`) | `server/` |
| **Payment** | SSLCommerz Standard session + webhook, idempotent verification, availability check at payment time, paid-but-unconfirmed (48-hour refund flag), Resend confirmation email | `server/` |
| **Frontend** | Next.js UI: public search, auth pages, seat selection, booking, payment redirect/return, passenger/operator/admin dashboards | `client/` |

---

## 3. Dependency Relationships

### 3.1 Direct "depends on" map

```
Backend ──────────┐
                  │
Authentication ──►│
                  │
Train Management ─┼──► Seat Availability ──► Booking ──► Payment ──┐
                  │                       │                       │  │
                  └───────────────────────┴───────────────────────┴──► Frontend
```

**In words:**

| Module | Depends on | Why |
|--------|-----------|-----|
| **Backend** | — | Foundation. Everything else runs on it. |
| **Authentication** | Backend | Needs the Express server, DB connection, and middleware pipeline before sessions and RBAC can exist. |
| **Train Management** | Backend + Authentication | Needs models/middleware (Backend) and role checks so only operators/admins can create trains/schedules (Authentication). |
| **Seat Availability** | Train Management | Cannot search or show seats until stations, trains, routes, schedules, and seats exist in the database. |
| **Booking** | Authentication + Seat Availability | Needs a logged-in user to own the booking (Authentication) and a real seat/schedule to book (Seat Availability). |
| **Payment** | Booking | Cannot take payment unless a pending booking exists to pay for. |
| **Frontend** | Authentication + Seat Availability + Booking + Payment | Every UI screen calls a backend API that must already exist. Build UI after its API is ready. |

---

### 3.2 What each module provides to the next

| From → To | What is provided |
|-----------|-----------------|
| Backend → Authentication | Running Express server, MongoDB connection, middleware chain, Mongoose User model |
| Authentication → Train Management | Session verification + `requireRole` middleware so CRUD is role-protected |
| Train Management → Seat Availability | Stations, trains, routes, schedules, coaches, and seat records to search against |
| Seat Availability → Booking | Available seat IDs and schedule IDs that a passenger can select |
| Booking → Payment | A `pending` booking with a server-side fare (BDT) that SSLCommerz can charge |
| Payment → Frontend | Confirmed/unconfirmed booking outcomes, email confirmation, and dashboard data |
| (All backend) → Frontend | REST JSON APIs that the Next.js UI consumes |

---

## 4. Correct Development Sequence

Build in this order. Do not start a module until the ones above it are complete.

| Phase | Module | Backlog epic | Sprint | What must be done before this phase |
|-------|--------|--------------|--------|-------------------------------------|
| 1 | **Backend** | EP-01, EP-02 | Sprint 1 | Nothing — start here |
| 2 | **Authentication** | EP-03 | Sprint 2 | Backend (server + DB + models + middleware) |
| 3 | **Train Management** | EP-04 | Sprint 2–3 | Backend + Authentication (RBAC protects CRUD) |
| 4 | **Seat Availability** | EP-05 | Sprint 3 | Train Management (trains/routes/schedules/seats must exist) |
| 5 | **Booking** | EP-06 | Sprint 4 | Authentication + Seat Availability |
| 6 | **Payment** | EP-07 | Sprint 4–5 | Booking (a pending booking must exist to pay for) |
| 7 | **Frontend** | EP-08 | Sprint 5–7 | All backend APIs above must exist first |
| 8 | Testing, Security & Deployment | EP-09 | Sprint 7 | Full end-to-end flow working |

**Rule:** Frontend work for a feature begins only after that feature's backend API exists (docs/SPRINT_PLAN.md §4, docs/PROJECT_TIMELINE.md §6).

---

## 5. Blocking Dependencies (Critical Path)

A **blocking dependency** means work cannot start on the right-hand module until the left-hand module is finished.

```
Backend → Authentication → Train Management → Seat Availability → Booking → Payment → Frontend
   ↑                                                              │                        │
   └──────────────────────────────────────────────────────────────┴────────────────────────┘
                              (Frontend waits for ALL backend modules)
```

### The critical path (longest chain of must-do-first work)

1. **Backend** → cannot be skipped; it is the foundation.
2. **Authentication** → blocks Train Management (no role protection without it).
3. **Train Management** → blocks Seat Availability (nothing to search without trains/schedules/seats).
4. **Seat Availability** → blocks Booking (no seats to select without it).
5. **Booking** → blocks Payment (no booking to pay for without it).
6. **Payment** → blocks Frontend transaction UI (no pay → no confirm screen).
7. **Frontend** → blocks Testing & Deployment (no UI to test end-to-end).

**Highest-risk blocker:** Payment (SSLCommerz webhook + paid-but-unconfirmed refund path). It sits on the path to the final milestones (M5–M7) and should be started early with buffer (docs/SPRINT_PLAN.md §5).

---

## 6. Non-Blocking / Parallel Work

These items do **not** block the critical path, but still need the foundation:

| Item | Can start after | Notes |
|------|----------------|-------|
| Seed data script (sample stations/trains/routes/schedules) | Train Management | Helpful for manual testing; not required to begin Seat Availability |
| Admin dashboard UI | Backend + Train Management + Authentication | Depends on user-management APIs (EP-08, Sprint 7) |
| Operator dashboard UI | Backend + Train Management + Seat Availability | Depends on railway CRUD APIs (EP-08, Sprint 6) |
| Resend confirmation email | Payment | Only sends after a booking is confirmed; part of Payment module |
| Testing & Deployment | All of the above | Cannot run E2E critical-flow tests until the full chain works |

---

## 7. Frontend Coupling Note

The frontend is **not** one big block that starts last. It is built incrementally, but each piece waits for its API:

| Frontend feature | Waits for backend |
|------------------|-------------------|
| Auth pages (register/login/logout) | Authentication |
| Search + results + train details | Seat Availability |
| Seat selection + booking + payment redirect | Booking |
| Payment return + confirmation | Payment |
| Passenger dashboard | Booking + Payment |
| Operator dashboard | Train Management |
| Admin dashboard | Backend + Authentication + User management |

---

## 8. What Is NOT a Dependency (MVP Scope)

These are deliberately excluded and must not be treated as dependencies:

- Temporary seat holds (FUT-01) — Booking does not wait on holds.
- User-initiated cancellation or refunds (FUT-02) — Payment does not depend on refund UI.
- Waitlist (FUT-03) — Seat Availability does not depend on waitlist.
- Email verification (FUT-05) — Authentication does not depend on it.
- Dedicated support UI (FUT-04) — not part of MVP.

---

## 9. Summary for Beginners

1. Start with **Backend** — nothing works without it.
2. Add **Authentication** next — it protects everything after.
3. Build **Train Management** — operators need trains before passengers can search.
4. Add **Seat Availability** — passengers need trains and seats to choose from.
5. Add **Booking** — a passenger picks a seat and creates a pending booking.
6. Add **Payment** — the pending booking is paid via SSLCommerz; webhook decides confirmed vs. unconfirmed.
7. Build **Frontend last**, screen by screen, only after each matching backend API exists.
8. Finish with **Testing, Security & Deployment** once the full chain works end-to-end.

**If any module in the chain slips, every module after it is blocked.** Protect the critical path (Backend → Authentication → Train Management → Seat Availability → Booking → Payment → Frontend) first.

---

*No application code written. Planning artifact only.*