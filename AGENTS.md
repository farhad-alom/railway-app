# AGENTS.md — Railway Ticket Booking System

## Project Goals

Build a Railway Ticket Booking System across 15 development stages. The system lets passengers search trains, view seat availability, book tickets, and pay; lets operators manage trains, schedules, and seat availability; and lets admins manage users and system settings. Stack: Next.js (frontend) + Express.js (backend) + TypeScript + MongoDB.

This AGENTS.md establishes the common rules OpenCode must follow for the entire project. Read it before making any change.

## Chosen Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Express.js, TypeScript
- **Database:** MongoDB (Mongoose ODM)
- **Validation:** Zod
- **Authentication:** better-auth (session-based authentication with secure HttpOnly cookies, email/password)
- **Testing:** Jest + Supertest (backend), React Testing Library / Playwright (frontend) — to be confirmed per stage
- **Package manager:** npm (do not switch unless necessary)

User roles: **passenger**, **operator**, **admin**.

**MVP Scope:** Search & book tickets (pay-first model), user accounts, payments. No temporary seat holds (moved to future scope). No user-initiated cancellation or refunds. No per-person ticket limit. Max 100 seats per train. No seat class. No email verification. No dedicated support UI.

**Paid-but-unconfirmed:** If payment succeeds but the seat is no longer available (race condition), the booking is not confirmed and the amount is refunded within 48 hours. Passenger sees: "ticket is not available anymore you money will be refunded in 48 hours."

**Currency:** BDT (Bangladeshi Taka).

**Integrations:** SSLCommerz Standard (payment), Resend (booking confirmation emails only), MongoDB Atlas (database hosting), Vercel (client + server deployment).

**Complexity:** Simple to medium project.

## Coding Rules

1. **Follow AGENTS.md.** Inspect existing code before making changes; match the surrounding code style, naming, and structure.
2. **Implement only the requested stage.** Do not build features ahead of schedule. Do not write application code in stages marked "Do not write application code" (stages 01–05).
3. **TypeScript only.** No plain JavaScript in new files. Enable `strict` mode.
4. **Modular folder structure.** Separate routes, controllers, services, models, middleware, validation, and utils on the backend; separate components, pages, hooks, services, and types on the frontend.
5. **Zod validation** for all request bodies, query params, and payloads on the backend.
6. **Centralized error handling.** Express error middleware returns consistent JSON errors; never leak stack traces or internals to clients.
7. **Environment variables only** for secrets and configuration. Never hardcode credentials, connection strings, or keys.
8. **Prettier formatting + ESLint.** Run lint and type checks before considering a task complete.
9. **Meaningful commit messages.** One logical change per commit.
10. **No unnecessary dependencies.** Install only what is required for the current stage. Audit before adding a dependency.

## Security Rules

1. **Never trust the client.** Validate and sanitize all inputs on the backend. Never trust frontend payment status, booking status, or user role claims.
2. **Passwords:** handled by better-auth (secure hashing). Never store or log plaintext passwords.
3. **Authentication:** better-auth session management. Verify session validity on every protected route via better-auth middleware.
4. **Authorization:** role-based access control (passenger / operator / admin). Enforce ownership of user data (users can only access their own bookings unless admin/operator).
5. **CORS:** restrict to known origins in production; lock down in development as appropriate.
6. **Rate limiting** on auth endpoints (login, registration, password reset).
7. **No secrets in code or Git.** Use `.env` files (gitignored) and `.env.example` templates only.
8. **MongoDB injection protection:** use Mongoose ODM with typed schemas; avoid raw query concatenation.
9. **Concurrency safety:** use atomic MongoDB operations for bookings and payments. At payment time, verify seat availability based on confirmed bookings; prevent double-booking under concurrent payment requests.
10. **Error messages:** generic to clients; detailed errors logged server-side only.

## Testing Requirements

1. **Write tests for every stage** that involves backend logic (stages 07–15) and frontend features (stage 14+).
2. **Backend:** Jest + Supertest. Cover valid inputs, invalid inputs, unauthorized access, role boundaries, concurrency (duplicate booking under concurrent payment requests), paid-but-unconfirmed refund flow, and error cases.
3. **Frontend:** unit tests for components/hooks; E2E for critical flows (search → book → pay → confirm).
4. **Run relevant tests** after each stage and report results (pass/fail counts).
5. **No production-readiness claims without evidence.** Document remaining risks.

## Rules on Dependencies and Changes

- **Do not invent missing business rules.** If a requirement is unclear (e.g., train data source, payment provider, cancellation deadline, refund rules), document it as a question and ask the user before assuming.
- **Do not add dependencies** unless required by the current stage and approved.
- **Do not modify files unrelated to the requested stage.**
- **Do not build features ahead of the stage plan.** Stages must be done in order: 01 → 02 → ... → 15.
- **Docs live in `/docs`.** Each documentation stage writes to `docs/` (REQUIREMENTS.md, ARCHITECTURE.md, DATABASE.md, API.md, DEPLOYMENT.md, etc.).

## Folder Convention (stage 06)

Keep separate `client/` (Next.js frontend) and `server/` (Express.js backend) folders under `railway-app/`. No monorepo.
