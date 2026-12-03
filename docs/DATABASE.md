# Database Design — Railway Ticket Booking System

**Stage:** 04 — Database Design  
**Document:** docs/DATABASE.md  
**Database:** MongoDB Atlas (Mongoose ODM)  
**Application code:** None (documentation only)

---

## 1. Design Principles

- **Seat uniqueness per schedule:** One seat can be booked by only one user for one schedule.
- **Safe concurrent booking:** Atomic MongoDB operations and transactions prevent double-booking.
- **Max 100 seats per train per schedule:** Hard limit enforced at the application level.
- **No seat class:** All seats are identical; fare is fixed per route.
- **No cancellation, no refunds, no waitlist:** Booking status is limited to `pending`, `confirmed`, `unconfirmed` (paid but seat taken), `failed`, and `expired`.
- **Currency:** BDT (Bangladeshi Taka) for all fare and payment amounts.

---

## 2. Collections Overview

| Collection | Purpose |
|------------|---------|
| `users` | Registered users (passenger, operator, admin) |
| `stations` | Railway stations |
| `trains` | Train definitions (name/number, origin, destination, times, fare) |
| `routes` | Route definitions linking origin/destination with fixed fare |
| `schedules` | Train travel instances with travel date and times |
| `coaches` | Coach definitions within a train |
| `seats` | Individual seats within a coach/schedule |
| `bookings` | Passenger bookings (pending, confirmed, unconfirmed, failed, expired); seat availability determined by confirmed bookings |
| `payments` | Payment records from SSLCommerz Standard |

---

## 3. Collection Schemas

### 3.1 users

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `name` | String | Yes | Full name |
| `email` | String | Yes | Unique; login identifier |
| `password_hash` | String | Yes | better-auth managed password hash (never exposed) |
| `role` | String | Yes | Enum: `passenger`, `operator`, `admin` |
| `phone` | String | No | Contact number |
| `created_at` | Date | Yes | Auto timestamp |
| `updated_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `email` — unique

**Validation:**
- `email` must be a valid email format
- `role` must be one of: `passenger`, `operator`, `admin`
- `password_hash` is never returned to clients

---

### 3.2 stations

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `name` | String | Yes | Station name |
| `code` | String | Yes | Unique station code (e.g., DHAKA, CTG) |
| `city` | String | Yes | City name |
| `country` | String | Yes | Default: `Bangladesh` |
| `created_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `code` — unique

---

### 3.3 trains

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `name` | String | Yes | Train name |
| `number` | String | Yes | Train number (unique) |
| `origin_id` | ObjectId | Yes | References `stations._id` |
| `destination_id` | ObjectId | Yes | References `stations._id` |
| `departure_time` | String | Yes | HH:mm format |
| `arrival_time` | String | Yes | HH:mm format |
| `fixed_fare_bdt` | Number | Yes | Fixed fare in BDT (> 0) |
| `is_active` | Boolean | Yes | Default: `true` |
| `created_at` | Date | Yes | Auto timestamp |
| `updated_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `number` — unique
- `origin_id` — for search queries
- `destination_id` — for search queries

**Validation:**
- `origin_id` and `destination_id` must reference different stations
- `fixed_fare_bdt` must be > 0

---

### 3.4 routes

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `origin_id` | ObjectId | Yes | References `stations._id` |
| `destination_id` | ObjectId | Yes | References `stations._id` |
| `fixed_fare_bdt` | Number | Yes | Fixed fare in BDT for this route |
| `is_active` | Boolean | Yes | Default: `true` |
| `created_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `origin_id` + `destination_id` — compound unique

**Validation:**
- `origin_id` and `destination_id` must reference different stations

---

### 3.5 schedules

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `train_id` | ObjectId | Yes | References `trains._id` |
| `route_id` | ObjectId | Yes | References `routes._id` |
| `travel_date` | Date | Yes | **Required — date for searching and booking** |
| `departure_time` | String | Yes | Inherited from train; HH:mm |
| `arrival_time` | String | Yes | Inherited from train; HH:mm |
| `fixed_fare_bdt` | Number | Yes | Inherited from route; BDT |
| `total_seats` | Number | Yes | Max 100 |
| `available_seats` | Number | Yes | Derived; updated atomically |
| `is_active` | Boolean | Yes | Default: `true` |
| `created_at` | Date | Yes | Auto timestamp |
| `updated_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `train_id` + `travel_date` — compound unique
- `travel_date` — for date-based search
- `route_id` + `travel_date` — for route search

**Validation:**
- `total_seats` must be ≤ 100
- `available_seats` must be ≤ `total_seats` and ≥ 0
- `travel_date` must be a valid date

---

### 3.6 coaches

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `schedule_id` | ObjectId | Yes | References `schedules._id` |
| `coach_name` | String | Yes | Coach identifier (e.g., "A", "B") |
| `seat_count` | Number | Yes | Number of seats in this coach |
| `created_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `schedule_id` — for querying seats by schedule

**Validation:**
- Sum of all `seat_count` per schedule must equal `schedules.total_seats` (≤ 100)

---

### 3.7 seats

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `schedule_id` | ObjectId | Yes | References `schedules._id` |
| `coach_id` | ObjectId | Yes | References `coaches._id` |
| `seat_number` | String | Yes | Seat identifier within coach (e.g., "A1") |
| `is_available` | Boolean | Yes | Default: `true` |
| `created_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `schedule_id` + `seat_number` — unique (seat uniqueness per schedule)
- `schedule_id` + `is_available` — for availability queries

**Validation:**
- One seat per `schedule_id` + `seat_number` combination

---

### 3.8 bookings

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `user_id` | ObjectId | Yes | References `users._id` |
| `schedule_id` | ObjectId | Yes | References `schedules._id` |
| `seat_id` | ObjectId | Yes | References `seats._id` |
| `status` | String | Yes | Enum: `pending`, `confirmed`, `unconfirmed`, `failed`, `expired` |
| `fare_bdt` | Number | Yes | Fixed fare in BDT |
| `payment_id` | ObjectId | No | References `payments._id` |
| `created_at` | Date | Yes | Auto timestamp |
| `updated_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `user_id` — for booking history
- `schedule_id` + `seat_id` — unique (prevents duplicate booking)
- `status` — for status queries

**Validation:**
- One booking per `schedule_id` + `seat_id` (no duplicate booking)
- `status` transitions: `pending` → `confirmed` / `unconfirmed` / `failed` / `expired` (`unconfirmed` = paid but seat taken → refund within 48 hours)
- No cancellation or refund statuses in MVP

---

### 3.10 payments

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Yes | Auto-generated |
| `booking_id` | ObjectId | Yes | References `bookings._id` |
| `user_id` | ObjectId | Yes | References `users._id` |
| `amount_bdt` | Number | Yes | Payment amount in BDT |
| `currency` | String | Yes | Default: `BDT` |
| `sslcommerz_transaction_id` | String | No | SSLCommerz transaction reference |
| `sslcommerz_session_id` | String | No | SSLCommerz session reference |
| `status` | String | Yes | Enum: `initiated`, `paid`, `failed`, `expired` |
| `webhook_received_at` | Date | No | Timestamp when webhook received |
| `webhook_payload` | Mixed | No | Raw SSLCommerz webhook payload (for audit) |
| `created_at` | Date | Yes | Auto timestamp |
| `updated_at` | Date | Yes | Auto timestamp |

**Indexes:**
- `booking_id` — unique (one payment per booking)
- `sslcommerz_transaction_id` — for webhook lookup
- `status` — for payment status queries

**Validation:**
- `amount_bdt` must match `bookings.fare_bdt`
- `currency` must be `BDT`
- Duplicate webhook events handled idempotently

---

## 4. Relationships

```
users 1:N bookings (user_id)
users 1:N payments (user_id)

stations 1:N trains (origin_id, destination_id)
stations 1:N routes (origin_id, destination_id)

trains 1:N schedules (train_id)
trains 1:N coaches (via schedules)

routes 1:N schedules (route_id)
routes 1:N trains (via fixed_fare_bdt reference)

schedules 1:N coaches (schedule_id)
schedules 1:N seats (schedule_id)
schedules 1:N bookings (schedule_id)

coaches 1:N seats (coach_id)

seats 1:N bookings (seat_id)

bookings 1:1 payments (booking_id, via payment_id)
```

---

## 5. Indexes Summary

| Collection | Index Fields | Type | Purpose |
|------------|-------------|------|---------|
| `users` | `email` | unique | Login lookup |
| `stations` | `code` | unique | Station code lookup |
| `trains` | `number` | unique | Train number lookup |
| `trains` | `origin_id` | — | Search by origin |
| `trains` | `destination_id` | — | Search by destination |
| `routes` | `origin_id` + `destination_id` | compound unique | Route uniqueness |
| `schedules` | `train_id` + `travel_date` | compound unique | One schedule per train per date |
| `schedules` | `travel_date` | — | Date-based search |
| `schedules` | `route_id` + `travel_date` | compound | Route + date search |
| `coaches` | `schedule_id` | — | Seats per schedule |
| `seats` | `schedule_id` + `seat_number` | unique | Seat uniqueness per schedule |
| `seats` | `schedule_id` + `is_available` | — | Availability queries |
| `bookings` | `user_id` | — | Booking history |
| `bookings` | `schedule_id` + `seat_id` | unique | No duplicate booking |
| `bookings` | `status` | — | Status queries |
| `payments` | `booking_id` | unique | One payment per booking |
| `payments` | `sslcommerz_transaction_id` | — | Webhook lookup |
| `payments` | `status` | — | Payment status queries |

---

## 6. Concurrency and Consistency Rules

| Rule | Implementation |
|------|---------------|
| Seat uniqueness per schedule | Unique index on `seats.schedule_id` + `seat_number` |
| No duplicate booking | Unique index on `bookings.schedule_id` + `seat_id` |
| Atomic seat availability at payment time | Verify confirmed bookings count per seat; use atomic `$inc` / transaction to prevent double-confirmation under concurrent payment requests |
| Paid-but-unconfirmed | If seat taken by concurrent confirmed booking, mark booking as unconfirmed and trigger 48-hour refund |
| Transaction safety | Multi-document transactions for booking creation and payment updates |

---

## 7. Sample Records

### 7.1 users

```json
{
  "_id": "ObjectId(...)",
  "name": "Rahim Uddin",
  "email": "rahim@example.com",
  "password_hash": "$2b$10$...",
  "role": "passenger",
  "phone": "+8801712345678",
  "created_at": "2026-11-29T10:00:00Z",
  "updated_at": "2026-11-29T10:00:00Z"
}
```

### 7.2 stations

```json
{
  "_id": "ObjectId(...)",
  "name": "Kamalapur Railway Station",
  "code": "DHAKA",
  "city": "Dhaka",
  "country": "Bangladesh",
  "created_at": "2026-11-29T10:00:00Z"
}
```

### 7.3 trains

```json
{
  "_id": "ObjectId(...)",
  "name": "Sonargaon Express",
  "number": "701",
  "origin_id": "ObjectId(...DHAKA...)",
  "destination_id": "ObjectId(...CTG...)",
  "departure_time": "07:00",
  "arrival_time": "11:30",
  "fixed_fare_bdt": 450,
  "is_active": true,
  "created_at": "2026-11-29T10:00:00Z",
  "updated_at": "2026-11-29T10:00:00Z"
}
```

### 7.4 routes

```json
{
  "_id": "ObjectId(...)",
  "origin_id": "ObjectId(...DHAKA...)",
  "destination_id": "ObjectId(...CTG...)",
  "fixed_fare_bdt": 450,
  "is_active": true,
  "created_at": "2026-11-29T10:00:00Z"
}
```

### 7.5 schedules

```json
{
  "_id": "ObjectId(...)",
  "train_id": "ObjectId(...Sonargaon...)",
  "route_id": "ObjectId(...Dhaka-CTG...)",
  "travel_date": "2026-12-05T00:00:00Z",
  "departure_time": "07:00",
  "arrival_time": "11:30",
  "fixed_fare_bdt": 450,
  "total_seats": 100,
  "available_seats": 100,
  "is_active": true,
  "created_at": "2026-11-29T10:00:00Z",
  "updated_at": "2026-11-29T10:00:00Z"
}
```

### 7.6 coaches

```json
{
  "_id": "ObjectId(...)",
  "schedule_id": "ObjectId(...Schedule...)",
  "coach_name": "A",
  "seat_count": 50,
  "created_at": "2026-11-29T10:00:00Z"
}
```

### 7.7 seats

```json
{
  "_id": "ObjectId(...)",
  "schedule_id": "ObjectId(...Schedule...)",
  "coach_id": "ObjectId(...CoachA...)",
  "seat_number": "A1",
  "is_available": true,
  "created_at": "2026-11-29T10:00:00Z"
}
```

### 7.8 bookings

```json
{
  "_id": "ObjectId(...)",
  "user_id": "ObjectId(...Rahim...)",
  "schedule_id": "ObjectId(...Schedule...)",
  "seat_id": "ObjectId(...SeatA1...)",
  "status": "confirmed",
  "fare_bdt": 450,
  "payment_id": "ObjectId(...Payment...)",
  "created_at": "2026-11-29T10:05:00Z",
  "updated_at": "2026-11-29T10:05:00Z"
}
```

### 7.9 payments

```json
{
  "_id": "ObjectId(...)",
  "booking_id": "ObjectId(...Booking...)",
  "user_id": "ObjectId(...Rahim...)",
  "amount_bdt": 450,
  "currency": "BDT",
  "sslcommerz_transaction_id": "SSL...123",
  "sslcommerz_session_id": "SSL...session",
  "status": "paid",
  "webhook_received_at": "2026-11-29T10:06:00Z",
  "webhook_payload": { ...raw SSLCommerz webhook... },
  "created_at": "2026-11-29T10:05:00Z",
  "updated_at": "2026-11-29T10:06:00Z"
}
```

---

## 8. Validation Rules Summary

| Entity | Rule |
|--------|------|
| `users.email` | Unique, valid email format |
| `users.role` | Enum: passenger / operator / admin |
| `trains.number` | Unique |
| `trains.origin_id` ≠ `trains.destination_id` | Different stations |
| `trains.fixed_fare_bdt` | > 0 |
| `schedules.train_id` + `schedules.travel_date` | Unique |
| `schedules.total_seats` | ≤ 100 |
| `schedules.available_seats` | 0 ≤ available ≤ total |
| `seats.schedule_id` + `seats.seat_number` | Unique |
| `bookings.schedule_id` + `bookings.seat_id` | Unique |
| `payments.booking_id` | Unique |
| `payments.amount_bdt` | Must match `bookings.fare_bdt` |
| `payments.currency` | Must be `BDT` |

---

*No application code written in this stage. Next stage: STAGE 05 — API Design (docs/API.md).*
