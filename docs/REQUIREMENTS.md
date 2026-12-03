# Requirements and Business Rules — Railway Ticket Booking System

**Stage:** 02 — Requirements and Business Rules  
**Document:** docs/REQUIREMENTS.md  
**Complexity:** Simple to medium  
**Currency:** BDT (Bangladeshi Taka)

---

## 1. User Roles and Permissions

| Role | Can Do | Cannot Do |
|------|--------|-----------|
| **Passenger** | Register, login, logout, view profile, search trains by origin/destination/date, view seat availability, create bookings (pay-first model), view own booking history and details, make payments via SSLCommerz Standard, receive booking confirmation emails | Manage trains/schedules/users, cancel or refund bookings, access operator/admin pages |
| **Operator** | Register, login, logout, view profile, manage trains, manage schedules, manage seat availability (coaches/seats), view all bookings for operational purposes | Manage users, manage system settings, access admin-only user management |
| **Admin** | All passenger capabilities, manage users, manage system settings, manage trains/schedules/seats, view all bookings and payments | None (full system access) |

**Ownership rule:** Users can only access their own bookings unless they are admin or operator.

---

## 2. MVP Scope (In Scope)

- **Search:** Search trains by origin, destination, and travel date
- **Book:** Create bookings (pay-first model), view booking history and details
- **Accounts:** Registration, login, logout, current-user profile (better-auth session in secure HttpOnly cookies)
- **Payments:** SSLCommerz Standard payment sessions, webhook verification, booking confirmation via Resend email
- **Railway management (admin/operator):** Stations, trains, schedules, seats, routes, fares (fixed fare per route in BDT)

---

## 3. MVP Scope (Out of Scope)

- No cancellation
- No refunds
- No waitlist
- No per-person ticket limit
- No seat class
- No email verification (registration/login only)
- No dedicated support UI
- No ticket-checker role

---

## 4. Domain Entities and Rules

### Train
- Fields: train name/number, origin, destination, departure time, arrival time, fixed fare in BDT
- Managed by: admin and operator

### Schedule
- Must have a travel date for searching and booking
- Linked to a train
- Max 100 seats per train per schedule
- No seat class (all seats identical)

### Seat
- Max 100 seats per schedule
- Seat uniqueness per schedule (one booking per seat per schedule)

### Booking (Pay-First Model)
- Connected to user, schedule, and seat (no temporary holds in MVP)
- Duplicate prevention: same seat + same schedule booked twice is not allowed
- Users may book multiple different seats across schedules
- Prices calculated on backend (fixed fare per route)
- Seat availability is verified at payment time based on confirmed bookings
- If payment succeeds but seat is no longer available (race condition), booking is marked as paid-but-unconfirmed and amount is refunded within 48 hours
- No cancellation, no refunds (user-initiated)

### Payment
- Provider: SSLCommerz Standard
- Currency: BDT
- Payment sessions created on backend
- Webhook signatures verified; duplicate webhook events handled idempotently
- Amount, currency, and booking reference verified
- Seat availability verified at payment time based on confirmed bookings
- If seat is taken by a concurrent confirmed booking, mark booking as paid-but-unconfirmed and trigger refund within 48 hours
- Failed and expired payments handled
- Frontend payment status never trusted
- Booking confirmation email sent via Resend after successful payment
- Passenger message for paid-but-unconfirmed: "ticket is not available anymore you money will be refunded in 48 hours."

---

## 5. User Stories

### Passenger
1. As a passenger, I can register and log in so that I can book tickets.
2. As a passenger, I can search for trains by origin, destination, and travel date.
3. As a passenger, I can view available seats for a schedule (based on confirmed bookings).
4. As a passenger, I can select a seat and proceed to payment via SSLCommerz Standard.
5. As a passenger, my booking is confirmed only after successful payment and seat availability verification.
6. As a passenger, if payment succeeds but the seat is no longer available, I see: "ticket is not available anymore you money will be refunded in 48 hours."
7. As a passenger, I can view my booking history and booking details.
8. As a passenger, I receive a booking confirmation email after successful payment.

### Operator
1. As an operator, I can register and log in.
2. As an operator, I can create, read, update, and delete trains (name/number, origin, destination, departure time, arrival time, fixed fare in BDT).
3. As an operator, I can create, read, update, and delete schedules with travel dates.
4. As an operator, I can manage seat availability (coaches/seats).
5. As an operator, I cannot manage users or system settings.

### Admin
1. As an admin, I can manage users (create, read, update, delete).
2. As an admin, I can manage system settings.
3. As an admin, I can manage trains, schedules, and seats (same as operator).
4. As an admin, I can view all bookings and payments.

---

## 6. Acceptance Criteria

> These are the authoritative, testable requirements. Detailed Given/When/Then scenarios for the critical MVP journeys are in `docs/USE_CASES.md`; the summarized checks below remain the baseline.

### Search
- [ ] Search by origin, destination, and travel date returns matching trains
- [ ] Fixed fare in BDT per route is displayed
- [ ] Current seat availability is shown per schedule
- [ ] Empty results handled gracefully
- [ ] Invalid inputs rejected with clear error messages

### Booking
- [ ] Same seat cannot be booked twice for the same schedule
- [ ] User can book multiple different seats
- [ ] Booking price calculated on backend (fixed fare)
- [ ] Seat availability verified at payment time based on confirmed bookings
- [ ] If seat is taken by concurrent confirmed booking, booking marked as paid-but-unconfirmed with 48-hour refund
- [ ] Booking confirmed only after SSLCommerz Standard payment verified via webhook
- [ ] Booking confirmation email sent via Resend after payment
- [ ] Failed payment: booking not confirmed

### Authentication
- [ ] Registration with better-auth (secure password hashing)
- [ ] better-auth session in secure HttpOnly cookies
- [ ] Protected routes require valid better-auth session
- [ ] Role-based access enforced (passenger / operator / admin)
- [ ] Operator cannot access user management or system settings

### Railway Management
- [ ] Train fields: name/number, origin, destination, departure time, arrival time, fixed fare in BDT
- [ ] Schedule must have a travel date
- [ ] Max 100 seats per train per schedule
- [ ] Unsafe changes to schedules with confirmed bookings prevented

---

## 7. Error Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Duplicate booking (same seat, same schedule) | Rejected; seat already booked |
| Concurrent payment for same seat | First payment confirmed; second marked paid-but-unconfirmed with 48-hour refund |
| Failed payment | Booking not confirmed |
| Invalid session or missing cookie | 401 Unauthorized |
| Operator accessing user management | 403 Forbidden |
| Search with no results | Empty results returned gracefully |
| Invalid search inputs | 400 Bad Request with validation errors |
| SSLCommerz webhook signature mismatch | Webhook rejected |
| Paid-but-unconfirmed | Refund processed within 48 hours; passenger sees "ticket is not available anymore you money will be refunded in 48 hours." |
| Duplicate webhook event | Handled idempotently; no double processing |

---

## 8. Integration Notes

- **SSLCommerz Standard:** Payment provider; sessions created on backend; webhooks verified
- **Resend:** Booking confirmation emails only (no email verification)
- **MongoDB Atlas:** Managed database hosting
- **Vercel:** Simple deployment for Next.js frontend and Express.js backend (client + server)
- **better-auth:** Session-based authentication with secure HttpOnly cookies

---

*No application code written in this stage. All business rules documented here must be followed in subsequent implementation stages.* 
