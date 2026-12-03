# Sprint Plan — Railway Ticket Booking System

**Stage:** 06 — Use Cases, Acceptance Criteria & Project Delivery Planning
**Document:** docs/SPRINT_PLAN.md
**Scope:** MVP only. Application code: none.

---

## 1. Planning Assumptions

| Item | Value |
|------|-------|
| Sprint length | 2 weeks |
| Working days | 6 days/week |
| Capacity | ~30 focused hours/week (incl. AI-assisted work) |
| Nominal sprint capacity | ~60 h |
| Effective planning capacity | ~50–54 h/sprint (allowing for review, debugging, breaks) |
| Delivery model | Solo developer + AI assistance, sequential work |
| Estimation unit | focused hours |
| Velocity | First sprint assumes lowest velocity; improves as familiarity grows |

**Backlog total (MVP):** ~264 hours (see `docs/PROJECT_BACKLOG.md`).

> Pure-effort lower bound ≈ 8.8 weeks at 30 h/week. The plan below uses **7 sprints (~14 weeks)** to absorb integration uncertainty (better-auth, SSLCommerz, Vercel serverless + MongoDB Atlas) and AI-review overhead. If velocity is higher, the last sprint can compress or merge.

---

## 2. Sprint Breakdown

### Sprint 1 — Skeleton & Data Layer
- **Goal:** Both apps run; backend foundation and models are in place.
- **Includes:** EP-01 (US-01), EP-02 (US-02, US-03)
- **Estimate:** ~36 h
- **Deliverables:** Next.js + Express running; Atlas connection; middleware/error/validation; health check; Mongoose models + indexes.
- **Depends on:** —
- **Exit criteria:** `/health` ok; models enforce `docs/DATABASE.md` constraints; basic tests pass.

### Sprint 2 — Auth & Core Railway CRUD
- **Goal:** Secure login and the first railway-management endpoints work.
- **Includes:** EP-03 (US-04, US-05, US-06), EP-04 partial (US-07, US-08, US-09)
- **Estimate:** ~40 h
- **Deliverables:** better-auth session cookies; RBAC middleware; station/train/route CRUD with validation.
- **Depends on:** Sprint 1
- **Exit criteria:** 401/403 behavior correct; operator forbidden on user management; CRUD tests pass.

### Sprint 3 — Full Railway Management & Search API
- **Goal:** Operators/admins manage schedules and seats; passengers can search.
- **Includes:** EP-04 remainder (US-10, US-11, US-12), EP-05 (US-13, US-14, US-15)
- **Estimate:** ~38 h
- **Deliverables:** schedule CRUD (travel date, confirmed-booking guard); coach/seat management (max 100); search + availability endpoints.
- **Depends on:** Sprint 2
- **Exit criteria:** search returns fixed fare BDT + confirmed-only availability; unsafe schedule changes blocked; tests pass.

### Sprint 4 — Booking & Payment Core
- **Goal:** Pay-first booking and the SSLCommerz session/webhook path work.
- **Includes:** EP-06 (US-16–US-19), EP-07 partial (US-20, US-21)
- **Estimate:** ~40 h
- **Deliverables:** pending booking + duplicate prevention; server-side fare; payment session; verified + idempotent webhook.
- **Depends on:** Sprint 3
- **Exit criteria:** duplicate booking → 409; webhook signature/amount/currency/reference verified; replay-safe.

### Sprint 5 — Payment Completion & Public Frontend
- **Goal:** Full payment lifecycle incl. paid-but-unconfirmed; public/auth/search UI.
- **Includes:** EP-07 remainder (US-22, US-23, US-24), EP-08 partial (US-25, US-26, US-27)
- **Estimate:** ~44 h
- **Deliverables:** availability check at payment; paid-but-unconfirmed 48h refund flag; Resend email; app shell, auth pages, search/results/details UI.
- **Depends on:** Sprint 4
- **Exit criteria:** confirmed vs unconfirmed paths correct; email sent only on success; public UI handles loading/empty/error.

### Sprint 6 — Transaction UI & Dashboards
- **Goal:** End-to-end passenger booking flow in the UI; operator dashboard.
- **Includes:** EP-08 (US-28, US-29, US-30)
- **Estimate:** ~30 h
- **Deliverables:** seat selection, booking, payment redirect/return; passenger dashboard (incl. refund message); operator CRUD UI.
- **Depends on:** Sprint 5
- **Exit criteria:** passenger completes book→pay→confirm in UI; refund message shown for unconfirmed; operator UI matches role.

### Sprint 7 — Admin, Testing & Deployment
- **Goal:** Admin dashboard, full test pass, and deployed MVP.
- **Includes:** EP-08 remainder (US-31), EP-09 (US-32–US-35)
- **Estimate:** ~36 h
- **Deliverables:** admin dashboard; integration/E2E tests for critical flows + race condition; security review; Vercel (client + server) + Atlas deployment; `docs/DEPLOYMENT.md`; risk report.
- **Depends on:** Sprint 6
- **Exit criteria:** lint + typecheck + tests green; app deployed; risks documented; no unsupported production claims.

---

## 3. Milestones

| Milestone | End of | Criteria |
|-----------|--------|----------|
| **M1 — Runnable Skeleton** | Sprint 1 | Both apps run; DB + models + health check. |
| **M2 — Auth + Core CRUD** | Sprint 2 | Login/roles working; stations/trains/routes manageable. |
| **M3 — Management + Search API** | Sprint 3 | Schedules/seats managed; search + availability live. |
| **M4 — Booking + Payment Core** | Sprint 4 | Pending booking + verified webhook. |
| **M5 — Payment Complete + Public UI** | Sprint 5 | Refund path + email; public/auth/search UI. |
| **M6 — Transaction UI + Dashboards** | Sprint 6 | Passenger flow end-to-end; operator dashboard. |
| **M7 — Admin + Tested & Deployed MVP** | Sprint 7 | Admin dashboard; tests green; deployed; docs. |

---

## 4. Dependencies & Sequencing Notes

- EP-08 (frontend) depends on the corresponding backend endpoints; begin each UI area only after its API exists.
- EP-07 payment work can start once EP-06 booking exists; the webhook is the highest-risk integration — schedule it with buffer.
- EP-09 deployment depends on a working end-to-end flow; keep environment config ready from Sprint 1.

---

## 5. Risks & Contingency

| Risk | Impact | Mitigation |
|------|--------|------------|
| better-auth + Express integration friction | Sprint 2 slip | Prototype in Sprint 1/2; timebox; fall back to documented adapter pattern. |
| SSLCommerz sandbox/webhook quirks | Sprint 4–5 slip | Use sandbox early; log payloads; idempotency tests. |
| Vercel serverless + MongoDB Atlas connection limits | Sprint 7 slip | Connection pooling; cold-start notes; verify early. |
| Frontend scope creep | Sprints 5–6 slip | Enforce MVP UI only (no holds/cancel/refund/waitlist). |
| Underestimated tests | Across sprints | Write tests per story (DoD); do not defer all to Sprint 7. |

**Contingency:** each sprint carries ~16–30 h of unused nominal capacity. If two sprints slip consecutively, extend the timeline by one sprint rather than cutting tests.

---

*No application code written. Planning artifact only.*
