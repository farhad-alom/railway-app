# System Architecture — Railway Ticket Booking System

**Stage:** 03 — System Architecture  
**Document:** docs/ARCHITECTURE.md  
**Stack:** Next.js (frontend) + Express.js (backend) + MongoDB  
**Application code:** None (documentation only)

---

## 1. High-Level Overview

The system is a two-tier web application:

- **Frontend (`client/`):** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui. Runs in the browser; calls the Express API over HTTPS. better-auth session stored in a secure HttpOnly cookie (set by the backend).
- **Backend (`server/`):** Express.js, TypeScript, Mongoose ODM. Exposes REST JSON APIs. Connects to MongoDB. Integrates with SSLCommerz Standard (payment) and Resend (email).
- **Database:** MongoDB (MongoDB Atlas). Stores users, stations, trains, routes, schedules, seats, bookings, payments.
- **External services:** SSLCommerz Standard (payment gateway + webhooks), Resend (transactional email).

Both apps are deployed separately to Vercel (simple deployment).

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (browser)                        │
│  Next.js App Router  │  Tailwind CSS  │  shadcn/ui              │
│  Pages: search, book, pay, dashboards (passenger/operator/admin)│
└──────────────┬──────────────────────────────────────────────────┘
               │ HTTPS + better-auth session (HttpOnly cookie)
               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER (Express.js)                        │
│  Routes → Controllers → Services → Mongoose Models → MongoDB    │
│  Middleware: auth, role-check, validation (Zod), error handler  │
└──────────┬───────────────┬──────────────────────────────────────┘
           │               │
           │ SSLCommerz    │ Resend
           │ (payment +    │ (booking
           │  webhooks)    │  confirmation email)
           ▼               ▼
┌─────────────────┐   ┌─────────────────┐
│  SSLCommerz     │   │  Resend API     │
│  Standard GW    │   │                 │
└─────────────────┘   └─────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE (MongoDB)                        │
│  Collections: users, stations, trains, routes, schedules,       │
│  seats, bookings, payments                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Module Boundaries (Backend — `server/`)

| Module | Responsibility |
|--------|----------------|
| `routes/` | HTTP route definitions; maps endpoints to controllers |
| `controllers/` | Request/response handling; calls services |
| `services/` | Business logic; orchestrates models and external integrations |
| `models/` | Mongoose schemas and models |
| `middleware/` | Auth (better-auth session verification), role checks, validation (Zod), error handling, CORS, logging |
| `validation/` | Zod schemas for request bodies, query params, payloads |
| `utils/` | Helpers (better-auth setup, SSLCommerz signatures, Resend client) |
| `config/` | Environment variables and app configuration |

### Frontend module boundaries (`client/`)

| Module | Responsibility |
|--------|----------------|
| `app/` | Next.js App Router pages and route handlers |
| `components/` | Reusable UI (shadcn/ui + custom) |
| `hooks/` | React hooks for API calls and auth state |
| `services/` | API client (fetch/axios with cookie handling) |
| `types/` | TypeScript type definitions |
| `lib/` | Utilities (validation, formatting) |

---

## 3. Request Flow

### Typical authenticated API request

```
Client (browser)
   │
   │ 1. HTTP request + HttpOnly session cookie
   ▼
Express middleware chain
   │ 2. CORS → cookie parsing → request logging
   ▼
Zod validation middleware
   │ 3. Validate request body / query / params
   ▼
Auth middleware (verify better-auth session)
   │ 4. Verify signature + expiry; attach user to req
   ▼
Role middleware (if role-restricted)
   │ 5. Check user.role against required role
   ▼
Controller
   │ 6. Parse validated input; call service
   ▼
Service
   │ 7. Business logic; read/write MongoDB via Mongoose
   ▼
Controller → JSON response to client
```

### Error flow

```
Any layer throws error
   ▼
Centralized error middleware (express)
   │ - Logs detailed error server-side
   │ - Returns generic JSON error to client (no stack traces)
   ▼
Client receives { error: { code, message } }
```

---

## 4. Authentication Flow

1. **Registration:** Client POST `/auth/register` → better-auth hashes password, creates user, returns success (no email verification in MVP).
2. **Login:** Client POST `/auth/login` → better-auth verifies credentials → creates session → sets **secure HttpOnly session cookie**.
3. **Authenticated requests:** Browser automatically sends HttpOnly session cookie → better-auth middleware verifies session on each protected route.
4. **Logout:** Client POST `/auth/logout` → better-auth invalidates session and clears cookie.
5. **Role enforcement:** Middleware checks `req.user.role` (passenger / operator / admin) against route requirements. Operators cannot access user management or system settings. Roles enforced server-side only.

---

## 5. Payment Flow (SSLCommerz Standard)

```
Passenger (frontend)
   │
   │ 1. POST /bookings (select seat, create pending booking)
   ▼
Backend
   │ 2. Create booking (status: pending)
   │ 3. POST SSLCommerz payment session request
   │ 4. SSLCommerz returns session URL + payment ID
   ▼
Client receives payment session URL
   │ 5. Redirect passenger to SSLCommerz checkout
   ▼
SSLCommerz Standard Gateway
   │ 6. Passenger enters payment details (BDT)
   ▼
SSLCommerz → Backend webhook
   │ 7. POST /payments/webhook (SSLCommerz sends result)
   ▼
Backend webhook handler
   │ 8. Verify webhook signature
   │ 9. Verify payment amount, currency (BDT), booking reference
   │ 10. Handle idempotently (skip if already processed)
   │ 11. Verify seat availability at payment time (based on confirmed bookings)
   │ 12. If seat available: update booking → confirmed, payment → paid,
   │     send confirmation email via Resend
   │ 13. If seat taken by concurrent confirmed booking:
   │     update booking → unconfirmed, payment → paid,
   │     trigger refund within 48 hours
   │ 14. If failed/expired: update booking → failed
   ▼
Backend responds to SSLCommerz (ACK)
```

**Key rules:**
- Backend creates payment sessions (never frontend).
- Webhook signature, amount, currency (BDT), and booking reference are verified server-side.
- Duplicate webhook events handled idempotently.
- Seat availability verified at payment time based on confirmed bookings (no temporary holds in MVP).
- Frontend payment status is never trusted; only webhook confirms payment.
- Failed payment → booking not confirmed.
- Paid-but-unconfirmed → refund within 48 hours.

---

## 6. Email Flow (Resend)

```
Payment webhook (success)
   ▼
Backend
   │ 1. Booking confirmed
   │ 2. Call Resend API: send booking confirmation email
   │ 3. Email contains booking reference, train, schedule, seats, fare (BDT)
   ▼
Passenger receives email
```

**Scope:** Booking confirmation emails only. No email verification in MVP.

---

## 7. Data Flow — Key Entities

```
users           stations          trains          routes
─────           ───────           ─────           ─────
_id             _id               _id             _id
email           name              name/number     origin_id → stations
password_hash   code              origin_id       destination_id
role            city              destination_id  fixed_fare (BDT)
created_at      country           departure_time  travel_date
                                                        schedule_id → schedules

schedules       seats             bookings          payments
───────         ─────             ───────           ───────
_id             _id               _id               _id
train_id        schedule_id       user_id           booking_id
route_id        seat_number       schedule_id       amount (BDT)
travel_date     is_available      seat_number       status
departure_time                 status              transaction_id
arrival_time                   created_at          created_at
fixed_fare (BDT)               updated_at          updated_at

Constraints:
- Seat uniqueness per schedule (one booking per seat per schedule)
- Max 100 seats per train per schedule
- No seat class (all seats identical)
```

---

## 8. Deployment Architecture (Vercel — Simple)

```
┌─────────────────────────────────────────────────────────────────┐
│                         VERCEL                                  │
│                                                                   │
│  ┌─────────────────────┐       ┌─────────────────────────┐     │
│  │  client/ (Next.js)  │       │  server/ (Express.js)   │     │
│  │  Frontend App       │       │  API (serverless or     │     │
│  │  - App Router pages │       │   long-running server)  │     │
│  │  - API routes (opt) │       │  - Routes, controllers  │     │
│  └──────────┬──────────┘       │  - MongoDB connection   │     │
│             │                  │  - better-auth          │     │
│             │ HTTPS            └──────────┬──────────────┘     │
│             │                             │                      │
│             ▼                             ▼ MongoDB URI (env)   │
│  ┌─────────────────────┐       ┌─────────────────────────┐     │
│  │   External MongoDB  │◄──────│   MongoDB Atlas / other │     │
│  │   (MongoDB Atlas)   │       │   hosted MongoDB        │     │
│  └─────────────────────┘       └─────────────────────────┘     │
│                                                                   │
│  Env variables:                                                   │
│  CLIENT: NEXT_PUBLIC_API_URL                                      │
│  SERVER: MONGODB_URI, BETTER_AUTH_SECRET,                         │
│          SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWD,            │
│          SSLCOMMERZ_SUCCESS_URL, SSLCOMMERZ_FAIL_URL,             │
│          SSLCOMMERZ_CANCEL_URL, RESEND_API_KEY,                   │
│          COOKIE_DOMAIN, NODE_ENV                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Security Boundaries

| Boundary | Control |
|----------|---------|
| Client → Server | HTTPS only; better-auth session in HttpOnly cookie (not accessible by JS) |
| Server → MongoDB | Mongoose typed schemas; no raw query concatenation |
| Server → SSLCommerz | Webhook signature verification; server-to-server |
| Server → Resend | API key in env; server-side only |
| Auth endpoints | Rate limiting on login/register |
| Role boundaries | Middleware enforces passenger / operator / admin |
| Error handling | Generic messages to client; details logged server-side |

---

## 10. Design Decisions Summary

| Decision | Rationale |
|----------|-----------|
| Separate `client/` and `server/` folders | Matches existing project structure; no monorepo |
| better-auth in HttpOnly cookies | Session-based auth; prevents XSS session theft |
| SSLCommerz Standard webhooks | Server-side payment confirmation; never trust frontend |
| Pay-first model (no seat holds) | Seat availability verified at payment time; paid-but-unconfirmed → 48-hour refund |
| Fixed fare per route (BDT) | Simple pricing; no seat class |
| Max 100 seats per train | MVP simplicity |
| No cancellation/refund/waitlist | MVP scope |
| Vercel (client + server) | Simple hosting for both Next.js frontend and Express.js backend |
| MongoDB Atlas | Managed database hosting |

---

*No application code written in this stage. Next stage: STAGE 04 — Database Design (docs/DATABASE.md).*
