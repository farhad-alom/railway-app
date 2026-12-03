vdo 56-7 7:42




# OpenCode Prompt Pack
## Railway Ticket Booking System — 15 Development Stages

**Project stack:** Next.js + Express.js + TypeScript + MongoDB

**Shared instruction:** Follow `AGENTS.md`, inspect existing code before making changes, implement only the requested stage, run relevant tests, and report results. Never invent missing business rules.

**MVP Scope:** Search & book tickets (pay-first model), user accounts, payments. No temporary seat holds (moved to future scope). No user-initiated cancellation or refunds. No per-person ticket limit. Max 100 seats per train. No seat class. No email verification. No dedicated support UI.

**Paid-but-unconfirmed:** If payment succeeds but the seat is no longer available (race condition), the booking is not confirmed and the amount is refunded within 48 hours. Passenger sees: "ticket is not available anymore you money will be refunded in 48 hours."

**Currency:** BDT (Bangladeshi Taka).

**User roles:** passenger, operator, admin.

**Integrations:** SSLCommerz Standard (payment), Resend (booking confirmation emails only), MongoDB Atlas (database hosting), Vercel (client + server deployment).

**Complexity:** Simple to medium project.

---

## STAGE 01 — Project Rules and Initial Setup

**Why needed:** Establishes common rules so OpenCode follows the same coding style and project structure throughout development.

**Reference:** Project Overview, Technology Stack.

**Prompt:**

```text
Inspect the project folder. Create a root AGENTS.md with project goals, chosen stack, coding rules, security rules, testing requirements, and instructions to avoid unnecessary dependencies and changes. Create a docs/ folder for project documentation. Do not build features yet. Report the setup.
```

## STAGE 02 — Requirements and Business Rules

**Why needed:** Defines exactly what the application should do and prevents confusion during development.

**Reference:** Problem Statement, User Roles, Feature List, Functional Requirements.

**Prompt:**

```text
Read AGENTS.md. Define the Railway Ticket Booking System requirements. Document user roles, permissions, MVP features, user stories, acceptance criteria, and error cases in docs/REQUIREMENTS.md. Identify unclear business rules and ask me before assuming them. Include train data source, payment provider, booking, search, and seat rules. Currency is BDT. Payment provider is SSLCommerz Standard. Database hosted on MongoDB Atlas. No email verification in the MVP; booking confirmation emails only via Resend. MVP includes search/book (pay-first model), accounts, payments only — no cancellation, no refunds, no waitlist, no temporary seat holds (moved to future scope), no per-person ticket limit, max 100 seats per train, no seat class. No dedicated support UI. Paid-but-unconfirmed: if payment succeeds but seat is no longer available, booking is not confirmed and amount refunded within 48 hours; passenger sees "ticket is not available anymore you money will be refunded in 48 hours." Train fields: train name/number, origin, destination, departure time, arrival time, fixed fare in BDT. Each schedule must have a travel date for searching and booking. Do not write application code.
```

## STAGE 03 — System Architecture

**Why needed:** Shows how the frontend, backend, database, and payment provider will communicate.

**Reference:** System Flow, Technology Stack.

**Prompt:**

```text
Read AGENTS.md and docs/REQUIREMENTS.md. Design the system architecture for Next.js frontend, Express.js API, and MongoDB. Define module boundaries, request flow, authentication flow, payment flow, and error handling. Save the architecture diagram and explanation in docs/ARCHITECTURE.md. Do not write application code.
```

## STAGE 04 — Database Design

**Why needed:** A good database design prevents data problems, duplicate bookings, and difficult changes later.

**Reference:** Database Design.

**Prompt:**

```text
Read the project documents. Design the MongoDB collections, fields, references, validation rules, and indexes. Cover users, stations, trains, routes, schedules, coaches, seats, bookings, and payments. Seat holds are moved to future scope — do not include seat_holds collection in MVP. Train fields: train name/number, origin, destination, departure time, arrival time, fixed fare in BDT. Each schedule must have a travel date for searching and booking. Ensure seat uniqueness per schedule via bookings (one booking per seat per schedule) and safe concurrent booking at payment time. Database hosted on MongoDB Atlas. Document relationships and sample records in docs/DATABASE.md. Do not implement models yet.
```

## STAGE 05 — API Design

**Why needed:** Defines how the frontend communicates with the backend before either side is built.

**Reference:** API Planning, User Stories.

**Prompt:**

```text
Read all project documents. Design REST API endpoints for authentication, trains, stations, schedules, search, seat availability, bookings, and payments. Define HTTP methods, request bodies, response examples, validation, permissions, and error codes. Create docs/API.md. Do not implement endpoints.
```

## STAGE 06 — Project Structure and Setup

**Why needed:** Creates a clean foundation before building features.

**Reference:** Architecture, Technology Stack.

**Prompt:**

```text
Read AGENTS.md and approved architecture. Set up TypeScript with separate client/ (Next.js) and server/ (Express.js) folders. Configure shared tooling, environment examples, Git ignore rules, formatting, linting, and development scripts. Install only necessary dependencies. Both client and server will be deployed on Vercel. Configure MongoDB Atlas connection. Verify both apps run. Do not build business features.
```

## STAGE 07 — Backend Foundation

**Why needed:** Prepares the backend to handle requests, errors, database connections, and validation properly.

**Reference:** Architecture, API Design.

**Prompt:**

```text
Build the Express backend foundation. Configure MongoDB connection, environment validation, security middleware, CORS, request logging, centralized error handling, Zod validation, and health-check route. Use a clean modular folder structure. Add basic tests and verify the server works.
```

## STAGE 08 — Authentication and Permissions

**Why needed:** Makes sure users can access only the features allowed for their roles.

**Reference:** User Roles, Security Planning.

**Prompt:**

```text
Implement registration, login, logout, and current-user APIs using better-auth session-based authentication. Hash passwords (via better-auth), validate inputs, and add passenger, operator, and admin roles. Protect backend routes with better-auth session middleware and role checks. Enforce ownership of user data. Add tests for valid and unauthorized access.
```

## STAGE 09 — Railway Management

**Why needed:** Admins and Operators need to create and manage the railway information passengers will search.

**Reference:** Feature List, Database Design, API Design.

**Prompt:**

```text
Implement admin and operator APIs and validation for stations, trains, coaches, seats, routes, schedules, and fares. Train fields: train name/number, origin, destination, departure time, arrival time, fixed fare in BDT. Each schedule must have a travel date for searching and booking. Add create, read, update, and delete operations where safe. Enforce admin and operator permissions — operators cannot manage users or system settings. Prevent unsafe changes to schedules with confirmed bookings. Seat availability is determined by confirmed bookings only (no temporary holds in MVP). Add tests.
```

## STAGE 10 — Train Search and Availability

**Why needed:** Passengers need correct train schedules and available seat information.

**Reference:** User Flow, API Design.

**Prompt:**

```text
Implement train search by origin, destination, and travel date. Support route stop order, intermediate stations, schedule times, and fixed fare calculation in BDT per route. Return matching trains and current seat availability (based on confirmed bookings only; no temporary holds in MVP). Validate inputs and handle empty results. Add tests for route and date searches.
```

## STAGE 11 — Seat Selection and Temporary Holds (Future Scope)

**Why needed:** Temporary seat holds are moved to future scope. In the MVP, seat availability is determined at payment time based on confirmed bookings only.

**Reference:** Database Design, Security Planning.

**Prompt:**

```text
This stage is deferred to a future iteration. No temporary seat holds will be implemented in the MVP. Seat selection happens at booking time, and availability is verified during payment processing. If two passengers attempt to pay for the same seat simultaneously, only the first payment is confirmed; the second is treated as paid-but-unconfirmed with a 48-hour refund. No application code written in this stage.
```

## STAGE 12 — Booking

**Why needed:** Connects selected seats with actual passenger bookings and controls their status.

**Reference:** User Stories, Booking Flow, Business Rules.

**Prompt:**

```text
Implement booking creation (pay-first model), booking history, and booking details. Connect bookings to users, schedules, seats (no holds). Enforce ownership and booking status rules (pending → confirmed/unconfirmed/failed/expired). Calculate prices on the backend (fixed fare per route in BDT). Prevent duplicate booking creation (same seat + same schedule). Max 100 seats per train, no seat class, no per-person ticket limit. At payment time, verify seat availability based on confirmed bookings; if seat is taken by a concurrent confirmed booking, mark booking as unconfirmed and trigger 48-hour refund. Add tests for all booking states.
```

## STAGE 13 — Payment Integration

**Why needed:** Confirms bookings only after a real and verified payment.

**Reference:** Payment Flow, Security Planning.

**Prompt:**

```text
Implement SSLCommerz Standard payment integration. Create payment sessions on the backend. Verify webhook signatures, payment amount, currency (BDT), and booking reference. Handle duplicate webhook events idempotently. Update booking and payment records safely. At payment time, verify seat availability based on confirmed bookings; if seat is taken by a concurrent confirmed booking, mark booking as paid-but-unconfirmed and trigger refund within 48 hours. Handle failed and expired payments. Send a booking confirmation email after successful payment via Resend. No email verification in the MVP. Never trust frontend payment status. Passenger message for paid-but-unconfirmed: "ticket is not available anymore you money will be refunded in 48 hours." Add tests.
```

## STAGE 14 — Frontend Development

**Why needed:** Builds the passenger, operator, and admin interfaces and connects them to the completed backend.

**Reference:** Frontend Page Planning, User Flow, API Design.

**Prompt:**

```text
Build the Next.js frontend using Tailwind CSS and shadcn/ui. Implement responsive public pages, authentication, train search, train details, seat selection, booking, payment, passenger dashboard, admin dashboard, and operator pages. Connect to existing APIs. Include loading, empty, success, and error states. Follow role permissions and existing API contracts. No cancellation, refund, or waitlist pages. No dedicated support UI. No temporary seat hold UI (moved to future scope). Display paid-but-unconfirmed message: "ticket is not available anymore you money will be refunded in 48 hours." when payment succeeds but seat is no longer available.
```

## STAGE 15 — Testing, Security and Deployment

**Why needed:** Checks that the whole system works correctly before users access it.

**Reference:** Testing Plan, Security Planning, Error Handling.

**Prompt:**

```text
Review the entire project against AGENTS.md and all approved documents. Run lint, type checks, unit tests, integration tests, and end-to-end tests. Test duplicate seat booking, concurrent payment requests (race condition), paid-but-unconfirmed refund flow, payment webhook verification, and authorization. Fix confirmed issues. Prepare production environment examples, simple Vercel deployment steps (client + server), MongoDB Atlas setup, and docs/DEPLOYMENT.md. Report remaining risks. Do not claim production readiness without evidence.
```

---

## End of Prompt Pack
