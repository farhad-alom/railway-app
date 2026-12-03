# Use Cases — Railway Ticket Booking System

**Stage:** 06 — Use Cases, Acceptance Criteria & Project Delivery Planning
**Document:** docs/USE_CASES.md
**Scope:** MVP (pay-first booking, accounts, payments). Application code: none.

---

## 1. Actors

| Actor | Description | Key Goals |
|-------|-------------|-----------|
| **Passenger** | End user who searches and books tickets. | Find trains, book a seat, pay, receive confirmation. |
| **Operator** | Railway staff who manage trains/schedules/seats. | Keep railway data and seat availability accurate. |
| **Admin** | System owner. | Manage users and settings; oversee everything. |
| **SSLCommerz** | External payment gateway (system actor). | Process payment; send webhook results. |
| **Resend** | External email provider (system actor). | Deliver booking confirmation emails. |

**Role boundaries:** Operators cannot manage users or system settings. Roles are enforced server-side only.

---

## 2. Use Case Catalog

| ID | Use Case | Primary Actor | Priority |
|----|----------|---------------|----------|
| UC-P01 | Register account | Passenger | P0 |
| UC-P02 | Log in | Passenger / Operator / Admin | P0 |
| UC-P03 | Log out | Passenger / Operator / Admin | P0 |
| UC-P04 | Search trains | Passenger | P0 |
| UC-P05 | View seat availability | Passenger | P0 |
| UC-P06 | Book a seat and pay (pay-first) | Passenger | P0 |
| UC-P07 | View booking history & details | Passenger | P0 |
| UC-P08 | Receive booking confirmation email | Passenger / System | P0 |
| UC-P09 | Handle paid-but-unconfirmed booking | Passenger / System | P0 |
| UC-O01 | Manage stations | Operator | P0 |
| UC-O02 | Manage trains | Operator | P0 |
| UC-O03 | Manage routes & fixed fares | Operator | P0 |
| UC-O04 | Manage schedules (travel date) | Operator | P0 |
| UC-O05 | Manage coaches & seats (max 100) | Operator | P0 |
| UC-O06 | View bookings (operational) | Operator | P1 |
| UC-A01 | Manage users | Admin | P1 |
| UC-A02 | Manage system settings | Admin | P1 |
| UC-A03 | Manage all railway data | Admin | P0 |
| UC-A04 | View all bookings & payments | Admin | P1 |
| UC-S01 | Process SSLCommerz webhook | System (SSLCommerz) | P0 |
| UC-S02 | Send confirmation email | System (Resend) | P0 |

---

## 3. Detailed Use Cases (critical MVP journeys)

### UC-P01 — Register Account

- **Actor:** Passenger
- **Preconditions:** None. User is not logged in.
- **Main flow:**
  1. Passenger submits name, email, password, optional phone.
  2. System validates input (Zod): valid email, unique email, password ≥ 8 chars.
  3. System hashes the password (via better-auth) and creates the user with role `passenger`.
  4. System returns success.
- **Alternative flows:**
  - A1: Role is optionally provided (operator/admin provisioning — admin-controlled in MVP).
- **Error cases:**
  - E1: Invalid input → `400 ERR_VALIDATION`.
  - E2: Email already exists → `409`/validation error.
  - E3: Server failure → `500 ERR_SERVER_ERROR`.
- **Postconditions:** New user record exists; no session created (user logs in separately). No email verification in MVP.

**Acceptance criteria (Given/When/Then):**
- Given a valid new email and password ≥ 8 chars, When the passenger registers, Then a user with role `passenger` is created and the password is never stored in plaintext.
- Given an email already registered, When the passenger registers again, Then the request is rejected with a validation error.
- Given a missing/invalid email, When the passenger registers, Then the request returns `400 ERR_VALIDATION`.

---

### UC-P02 — Log In

- **Actor:** Passenger / Operator / Admin
- **Preconditions:** User account exists.
- **Main flow:**
  1. User submits email + password.
  2. better-auth verifies credentials.
  3. System creates a session and sets a secure HttpOnly session cookie.
  4. System returns the user profile (id, name, email, role).
- **Alternative flows:** None.
- **Error cases:**
  - E1: Wrong credentials → `401 ERR_UNAUTHORIZED`.
  - E2: Rate limit exceeded → `429`.
  - E3: Server failure → `500`.
- **Postconditions:** Valid session cookie set; role available server-side.

**Acceptance criteria:**
- Given valid credentials, When the user logs in, Then a secure HttpOnly session cookie is set and `GET /auth/me` returns the correct role.
- Given invalid credentials, When the user logs in, Then `401 ERR_UNAUTHORIZED` is returned.
- Given the user is not authenticated, When they call a protected route, Then `401` is returned.

---

### UC-P04 — Search Trains

- **Actor:** Passenger
- **Preconditions:** Active schedules exist for the travel date.
- **Main flow:**
  1. Passenger provides origin, destination, and travel date.
  2. System validates input.
  3. System finds schedules matching route + date with confirmation-based availability.
  4. System returns trains with times, fixed fare (BDT), and available seat counts.
- **Alternative flows:**
  - A1: No matches → return empty list (not an error).
- **Error cases:** Invalid/missing params → `400 ERR_VALIDATION`.
- **Postconditions:** Search results shown; no data changed.

**Acceptance criteria:**
- Given a route `Dhaka → Chittagong` and a valid date, When the passenger searches, Then matching schedules are returned with fixed fare in BDT and available seats.
- Given no matching schedules, When the passenger searches, Then an empty result set is returned (HTTP 200).
- Given a missing origin or date, When the passenger searches, Then `400 ERR_VALIDATION`.

---

### UC-P06 — Book a Seat and Pay (Pay-First)

- **Actor:** Passenger
- **Preconditions:** Logged in; schedule exists with seat available.
- **Main flow:**
  1. Passenger selects a seat on a schedule.
  2. System creates a `pending` booking and an SSLCommerz payment session.
  3. Passenger is redirected to SSLCommerz and completes payment in BDT.
  4. SSLCommerz posts a result to `POST /payments/webhook`.
  5. System verifies webhook signature, amount, currency (BDT), and booking reference.
  6. System verifies seat availability (based on confirmed bookings) and, if free, confirms the booking (`confirmed`), marks payment `paid`, and triggers confirmation email.
- **Alternative flows:**
  - A1: Seat taken by a concurrent confirmed payment → booking becomes `unconfirmed` (paid-but-unconfirmed); refund flagged for 48 hours; passenger sees the refund message.
- **Error cases:**
  - E1: Duplicate booking (same seat + schedule) → `409 ERR_DUPLICATE_BOOKING`.
  - E2: Payment failed → booking `failed`, not confirmed.
  - E3: Invalid webhook signature → webhook rejected.
  - E4: Duplicate webhook event → handled idempotently (no double processing).
- **Postconditions:** Either a `confirmed` booking + paid payment, or an `unconfirmed` booking with a 48-hour refund flag.

**Acceptance criteria:**
- Given an available seat and successful verified payment, When the webhook is processed, Then the booking becomes `confirmed`, the payment is `paid`, and a confirmation email is sent.
- Given the same seat is confirmed by another passenger first, When the second payment webhook is processed, Then the second booking becomes `unconfirmed` and is flagged for refund within 48 hours.
- Given the same seat + schedule is already confirmed for a passenger, When they attempt a duplicate booking, Then it is rejected with `409 ERR_DUPLICATE_BOOKING`.
- Given a failed payment, When the webhook is processed, Then the booking is `failed` and no email is sent.

---

### UC-P09 — Handle Paid-But-Unconfirmed Booking

- **Actor:** Passenger / System
- **Preconditions:** Payment succeeded but the seat was taken by a concurrent confirmed booking.
- **Main flow:**
  1. System marks the booking `unconfirmed` and the payment `paid`.
  2. System flags the booking for manual refund within 48 hours (no automatic refund in MVP).
  3. Passenger sees: “ticket is not available anymore you money will be refunded in 48 hours.”
- **Error cases:** None (message is always shown for this state).
- **Postconditions:** Passenger is informed; refund handled manually within 48 hours.

**Acceptance criteria:**
- Given a paid-but-unconfirmed booking, When the passenger views it, Then the exact refund message is displayed.
- Given a paid-but-unconfirmed booking, Then no seat is confirmed for that passenger.

---

### UC-O01–UC-O05 — Railway Management (Operator / Admin)

- **Actors:** Operator, Admin
- **Preconditions:** Logged in with operator/admin role.
- **Main flow (generic CRUD):**
  1. Actor creates/reads/updates/deletes stations, trains, routes, schedules, coaches, and seats.
  2. System validates fields; train fields are name/number, origin, destination, departure time, arrival time, fixed fare (BDT).
  3. Schedules require a travel date; seats are capped at 100 per train per schedule; no seat class.
  4. System blocks unsafe changes to schedules that have confirmed bookings.
- **Alternative flows:**
  - A1: Operator attempts user/system-settings actions → forbidden.
- **Error cases:**
  - E1: Invalid fields → `400`.
  - E2: Insufficient role → `403`.
  - E3: Unsafe schedule change → blocked (`422`).
- **Postconditions:** Railway data updated; availability reflects changes.

**Acceptance criteria:**
- Given an operator, When they create a train with valid fields, Then it is saved and viewable.
- Given an operator, When they attempt to manage users, Then `403 ERR_FORBIDDEN`.
- Given a schedule with confirmed bookings, When an unsafe change is attempted, Then it is blocked.
- Given a schedule creation without a travel date, Then `400` is returned.
- Given more than 100 seats for a schedule, Then the operation is rejected.

---

### UC-S01 — Process SSLCommerz Webhook

- **Actor:** SSLCommerz (system)
- **Preconditions:** Payment session exists for a pending booking.
- **Main flow:**
  1. SSLCommerz posts payment result.
  2. System verifies signature, amount, currency (BDT), booking reference.
  3. System handles the event idempotently.
  4. System verifies seat availability and updates booking/payment accordingly.
- **Error cases:** Invalid signature → rejected; duplicate event → ignored.
- **Postconditions:** Booking/payment states updated exactly once.

**Acceptance criteria:**
- Given a valid, first-time webhook, When processed, Then booking/payment update exactly once.
- Given a replayed webhook, When processed, Then no duplicate side effects occur.
- Given an invalid signature, When processed, Then the webhook is rejected.

---

## 4. Cross-Cutting Rules (reference only)

Business rules are defined in `docs/REQUIREMENTS.md` and must not change here. Key references:
- Pay-first model, no temporary holds (future scope).
- Paid-but-unconfirmed → refund within 48 hours (manual in MVP).
- No cancellation, no user-initiated refunds, no waitlist.
- Max 100 seats per train per schedule; no seat class; fixed fare per route in BDT.

---

## 5. MVP vs Future Scope

| In MVP | Future Scope |
|--------|--------------|
| Register/login/logout, roles, server-side RBAC | Email verification |
| Search, availability, booking (pay-first), payment (SSLCommerz) | Temporary seat holds (10-minute hold) |
| Booking history/details, confirmation email (Resend) | Automatic refunds, user-initiated cancellation/refunds |
| Paid-but-unconfirmed 48-hour refund messaging | Waitlist |
| Admin/operator railway management, admin user management | Dedicated support UI |

---

*No application code written. Planning artifact only.*
