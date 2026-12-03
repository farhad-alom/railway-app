# Project Timeline — Railway Ticket Booking System

**Stage:** 06 — Use Cases, Acceptance Criteria & Project Delivery Planning
**Document:** docs/PROJECT_TIMELINE.md
**Scope:** MVP only. Application code: none.

---

## 1. Purpose

This timeline converts the backlog (`docs/PROJECT_BACKLOG.md`) and sprint plan (`docs/SPRINT_PLAN.md`) into a realistic delivery schedule. It is expressed in **relative weeks** (not fixed calendar dates) because the start date is not fixed and the estimate should stay valid whenever work begins.

---

## 2. Assumptions

| Item | Value |
|------|-------|
| Sprint length | 2 weeks |
| Working days | 6 days/week |
| Capacity | ~30 focused hours/week (incl. AI-assisted work) |
| Nominal sprint capacity | ~60 h |
| Effective planning capacity | ~50–54 h/sprint (review, debugging, breaks) |
| Delivery model | Solo developer + AI assistance, sequential work |
| Estimation unit | focused hours |
| Velocity trend | Sprint 1 slowest; improves with familiarity |
| Deadline | None imposed — timeline proposed from estimates |

**Total MVP effort (backlog):** ~264 hours.

---

## 3. Effort Summary

| Epic | Title | Est. (h) | Sprint(s) |
|------|-------|----------|-----------|
| EP-01 | Project Setup & Tooling | 12 | 1 |
| EP-02 | Backend Foundation & Data Layer | 24 | 1 |
| EP-03 | Authentication & Authorization (better-auth) | 24 | 2 |
| EP-04 | Railway Management (Admin/Operator) | 34 | 2–3 |
| EP-05 | Train Search & Seat Availability | 20 | 3 |
| EP-06 | Booking (Pay-First) | 22 | 4 |
| EP-07 | Payment (SSLCommerz) & Email (Resend) | 36 | 4–5 |
| EP-08 | Frontend (Public + Passenger + Operator + Admin) | 62 | 5–7 |
| EP-09 | Testing, Security & Deployment | 30 | 7 |
| **Total** | | **264** | |

**Sprint load:** 36 / 40 / 38 / 40 / 44 / 30 / 36 h (Sprints 1–7).

---

## 4. Timeline (Relative Weeks)

Each sprint is 2 weeks. Week numbers are relative to project start (Week 1 = first working week).

| Sprint | Weeks | Focus | Est. (h) | Milestone |
|--------|-------|-------|----------|-----------|
| Sprint 1 | 1–2 | Skeleton & data layer (EP-01, EP-02) | 36 | **M1 — Runnable Skeleton** |
| Sprint 2 | 3–4 | Auth + core railway CRUD (EP-03, EP-04 partial) | 40 | **M2 — Auth + Core CRUD** |
| Sprint 3 | 5–6 | Full railway management + search API (EP-04 rest, EP-05) | 38 | **M3 — Management + Search API** |
| Sprint 4 | 7–8 | Booking + payment core (EP-06, EP-07 partial) | 40 | **M4 — Booking + Payment Core** |
| Sprint 5 | 9–10 | Payment completion + public frontend (EP-07 rest, EP-08 partial) | 44 | **M5 — Payment Complete + Public UI** |
| Sprint 6 | 11–12 | Transaction UI + dashboards (EP-08) | 30 | **M6 — Transaction UI + Dashboards** |
| Sprint 7 | 13–14 | Admin, testing & deployment (EP-08 rest, EP-09) | 36 | **M7 — Admin + Tested & Deployed MVP** |

**Planned MVP completion:** end of **Week 14** (~3.5 months at ~30 h/week).

> Pure-effort lower bound ≈ **8.8 weeks** (264 h ÷ 30 h/week). The 14-week plan adds deliberate buffer for the highest-risk integrations and for AI-assisted review cycles. If velocity is higher than assumed, later sprints can compress; M7 is the natural merge point.

---

## 5. Milestones

| Milestone | End of | Definition of Done |
|-----------|--------|--------------------|
| **M1 — Runnable Skeleton** | Week 2 | Client + server run; Atlas connected; models + indexes; `/health` ok; basic tests pass. |
| **M2 — Auth + Core CRUD** | Week 4 | better-auth login/logout/session; RBAC; stations/trains/routes CRUD with validation. |
| **M3 — Management + Search API** | Week 6 | Schedules/seats managed (max 100); search + availability endpoints; unsafe schedule changes blocked. |
| **M4 — Booking + Payment Core** | Week 8 | Pending booking + duplicate prevention; server-side fare; SSLCommerz session + verified, idempotent webhook. |
| **M5 — Payment Complete + Public UI** | Week 10 | Confirmed vs paid-but-unconfirmed paths; Resend email; app shell, auth, search/results/details UI. |
| **M6 — Transaction UI + Dashboards** | Week 12 | Passenger completes book → pay → confirm in UI; refund message shown; operator CRUD dashboard. |
| **M7 — Admin + Tested & Deployed MVP** | Week 14 | Admin dashboard; lint + typecheck + tests green; deployed on Vercel (client + server) + Atlas; `docs/DEPLOYMENT.md`; risks documented. |

---

## 6. Critical Path & Dependencies

```
EP-01 → EP-02 → EP-03 → EP-04 → EP-05 → EP-06 → EP-07 → EP-08 → EP-09
```

- **Backend before dependent frontend:** each UI area starts only after its API exists.
- **Payment is the critical path:** EP-07 webhook + availability check is the highest-risk item and sits on the path to M5/M6/M7.
- **Deployment readiness starts early:** environment config (Atlas URI, SSLCommerz sandbox, Resend key, CORS origins) should be prepared from Sprint 1 to avoid a Sprint 7 crunch.
- **Testing is continuous:** tests are part of each story's Definition of Done, not deferred to Sprint 7.

---

## 7. Buffer, Contingency & Re-planning

| Risk | Likely impact | Mitigation |
|------|---------------|------------|
| better-auth + Express integration friction | Sprint 2 slip | Prototype early in Sprint 1/2; timebox; use documented adapter pattern. |
| SSLCommerz sandbox/webhook quirks | Sprint 4–5 slip | Use sandbox early; log payloads; idempotency tests. |
| Vercel serverless + MongoDB Atlas connection limits | Sprint 7 slip | Connection pooling; cold-start notes; verify early. |
| Frontend scope creep | Sprints 5–6 slip | Enforce MVP UI only (no holds/cancel/refund/waitlist). |
| Underestimated tests | Across sprints | Write tests per story (DoD). |

**Slack:** Sprint loads (30–44 h) sit below the ~50–54 h effective capacity, giving ~6–24 h of review/debugging headroom per sprint.

**Re-planning rule:** if two consecutive sprints slip, extend the timeline by one sprint rather than cutting tests or security checks. Re-baseline remaining weeks at each milestone (M1–M7).

---

## 8. MVP vs Future Scope

**In MVP (this timeline):** accounts (better-auth), search & seat availability, pay-first booking (no holds), SSLCommerz payment + webhook, Resend confirmation email, paid-but-unconfirmed 48-hour refund handling (manual), passenger/operator/admin roles and dashboards, Vercel + MongoDB Atlas deployment.

**Future scope (not scheduled here):**
- FUT-01 Temporary seat holds (10-minute hold)
- FUT-02 Automatic refunds + user-initiated cancellation
- FUT-03 Waitlist
- FUT-04 Dedicated support UI
- FUT-05 Email verification

---

## 9. Notes on Estimates

- Estimates are **planning guidance, not commitments**, and assume growing familiarity plus effective AI assistance.
- Integration items (better-auth, SSLCommerz, Resend, Vercel serverless + Atlas) carry the widest uncertainty and receive the most buffer.
- No arbitrary deadlines are assumed; the schedule is derived from effort and dependencies and can shift start date without breaking the plan.

---

*No application code written. Planning artifact only.*
