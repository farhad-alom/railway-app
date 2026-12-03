# API Design — Railway Ticket Booking System

**Stage:** 05 — API Design  
**Document:** docs/API.md  
**Application code:** None (documentation only)

---

## 1. Design Principles

- **RESTful JSON API** — Express.js backend, TypeScript
- **Authentication:** better-auth session in secure HttpOnly cookies
- **Authorization:** Role-based access control (passenger / operator / admin), enforced server-side only
- **Validation:** Zod schemas for all request bodies, query params, and payloads
- **Currency:** BDT (Bangladeshi Taka) for all fare and payment amounts
- **Error handling:** Centralized middleware returns consistent JSON errors; no stack traces leaked to clients
- **Payment:** SSLCommerz Standard; backend creates sessions; webhooks verified server-side; frontend payment status never trusted
- **Booking model:** Pay-first — no temporary seat holds. Availability is verified at payment time; paid-but-unconfirmed bookings are refunded within 48 hours
- **No application code in this stage** — endpoint definitions only

---

## 2. Base URL and Conventions

| Item | Value |
|------|-------|
| Base URL (dev) | `http://localhost:5000/api/v1` |
| Base URL (prod) | `https://api.railwaybooking.example.com/api/v1` |
| Content-Type | `application/json` |
| Auth | better-auth session in HttpOnly cookie |
| Date format | ISO 8601 (`YYYY-MM-DDTHH:mm:ss.sssZ`) |
| Currency | BDT (all monetary values) |

---

## 3. Response Format

### Success response

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional human-readable message"
}
```

### Error response

```json
{
  "success": false,
  "error": {
    "code": "ERR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Standard HTTP status codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid session) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 409 | Conflict (duplicate booking) |
| 422 | Unprocessable Entity (business rule violation) |
| 429 | Too Many Requests (rate limiting) |
| 500 | Internal Server Error |

---

## 4. Error Codes

| Code | HTTP | Meaning |
|------|------|---------|
| `ERR_VALIDATION` | 400 | Request validation failed |
| `ERR_UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `ERR_FORBIDDEN` | 403 | User role not permitted |
| `ERR_NOT_FOUND` | 404 | Resource not found |
| `ERR_DUPLICATE_BOOKING` | 409 | Same seat + same schedule already booked |
| `ERR_SEAT_NOT_AVAILABLE` | 422 | Seat is not available |
| `ERR_PAID_BUT_UNCONFIRMED` | 422 | Payment succeeded but seat was taken; refund within 48 hours |
| `ERR_PAYMENT_FAILED` | 422 | Payment could not be processed |
| `ERR_INSUFFICIENT_SEATS` | 422 | No seats available |
| `ERR_INVALID_TRAIN_DATA` | 422 | Invalid train/schedule data |
| `ERR_SERVER_ERROR` | 500 | Internal server error |

---

## 5. Authentication Endpoints

### 5.1 POST /auth/register

Register a new user.

**Access:** Public

**Request body:**
```json
{
  "name": "Rahim Uddin",
  "email": "rahim@example.com",
  "password": "securePassword123",
  "role": "passenger",
  "phone": "+8801712345678"
}
```

**Validation (Zod):**
- `name`: required string, min 2, max 100
- `email`: required, valid email format, unique
- `password`: required string, min 8
- `role`: optional enum (`passenger`, `operator`, `admin`), default `passenger`
- `phone`: optional string

**Success (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "ObjectId",
      "name": "Rahim Uddin",
      "email": "rahim@example.com",
      "role": "passenger"
    }
  },
  "message": "Registration successful"
}
```

**Errors:** `ERR_VALIDATION`, `ERR_SERVER_ERROR`

---

### 5.2 POST /auth/login

Authenticate user and create a better-auth session.

**Access:** Public

**Request body:**
```json
{
  "email": "rahim@example.com",
  "password": "securePassword123"
}
```

**Validation:** `email` required valid email; `password` required string

**Success (200):**
- better-auth creates a session and sets a secure HttpOnly session cookie
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "ObjectId",
      "name": "Rahim Uddin",
      "email": "rahim@example.com",
      "role": "passenger"
    }
  },
  "message": "Login successful"
}
```

**Errors:** `ERR_VALIDATION`, `ERR_UNAUTHORIZED`, `ERR_SERVER_ERROR`

**Rate limiting:** Applied on login endpoint

---

### 5.3 POST /auth/logout

Invalidate the better-auth session.

**Access:** Authenticated (any role)

**Request body:** None

**Success (200):**
- better-auth invalidates the session and clears the session cookie
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Errors:** `ERR_SERVER_ERROR`

---

### 5.4 GET /auth/session

Get the current better-auth session (session validity and user).

> Note: better-auth handles session renewal automatically; no separate refresh endpoint is needed.

**Access:** Authenticated (any role)

**Success (200):**
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "ObjectId",
      "expires_at": "2026-12-01T10:00:00Z"
    },
    "user": {
      "id": "ObjectId",
      "name": "Rahim Uddin",
      "email": "rahim@example.com",
      "role": "passenger"
    }
  }
}
```

**Errors:** `ERR_UNAUTHORIZED`, `ERR_SERVER_ERROR`

---

### 5.5 GET /auth/me

Get current authenticated user profile.

**Access:** Authenticated (any role)

**Success (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "ObjectId",
      "name": "Rahim Uddin",
      "email": "rahim@example.com",
      "role": "passenger",
      "phone": "+8801712345678"
    }
  }
}
```

**Errors:** `ERR_UNAUTHORIZED`, `ERR_SERVER_ERROR`

---

## 6. Train Management Endpoints (Admin + Operator)

### 6.1 POST /trains

Create a new train.

**Access:** Admin, Operator

**Request body:**
```json
{
  "name": "Sonargaon Express",
  "number": "701",
  "origin_id": "ObjectId(station)",
  "destination_id": "ObjectId(station)",
  "departure_time": "07:00",
  "arrival_time": "11:30",
  "fixed_fare_bdt": 450
}
```

**Validation:**
- `name`: required string
- `number`: required string, unique
- `origin_id`: required ObjectId, references stations
- `destination_id`: required ObjectId, references stations, must differ from origin_id
- `departure_time`: required string, HH:mm format
- `arrival_time`: required string, HH:mm format
- `fixed_fare_bdt`: required number, > 0

**Success (201):**
```json
{
  "success": true,
  "data": {
    "train": {
      "id": "ObjectId",
      "name": "Sonargaon Express",
      "number": "701",
      "origin_id": "ObjectId",
      "destination_id": "ObjectId",
      "departure_time": "07:00",
      "arrival_time": "11:30",
      "fixed_fare_bdt": 450,
      "is_active": true
    }
  }
}
```

**Errors:** `ERR_VALIDATION`, `ERR_FORBIDDEN`, `ERR_SERVER_ERROR`

---

### 6.2 GET /trains

List trains (with optional filters).

**Access:** Public

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| `origin_id` | ObjectId | Filter by origin station |
| `destination_id` | ObjectId | Filter by destination station |
| `is_active` | Boolean | Filter by active status |

**Success (200):**
```json
{
  "success": true,
  "data": {
    "trains": [
      {
        "id": "ObjectId",
        "name": "Sonargaon Express",
        "number": "701",
        "origin": { "id": "ObjectId", "name": "Dhaka", "code": "DHAKA" },
        "destination": { "id": "ObjectId", "name": "Chittagong", "code": "CTG" },
        "departure_time": "07:00",
        "arrival_time": "11:30",
        "fixed_fare_bdt": 450,
        "is_active": true
      }
    ],
    "total": 1
  }
}
```

**Errors:** `ERR_VALIDATION`, `ERR_SERVER_ERROR`

---

### 6.3 GET /trains/:id

Get train details by ID.

**Access:** Public

**Success (200):**
```json
{
  "success": true,
  "data": {
    "train": {
      "id": "ObjectId",
      "name": "Sonargaon Express",
      "number": "701",
      "origin_id": "ObjectId",
      "destination_id": "ObjectId",
      "departure_time": "07:00",
      "arrival_time": "11:30",
      "fixed_fare_bdt": 450,
      "is_active": true
    }
  }
}
```

**Errors:** `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 6.4 PUT /trains/:id

Update a train.

**Access:** Admin, Operator

**Request body:** Partial train fields (same validation as create)

**Success (200):** Updated train object

**Errors:** `ERR_VALIDATION`, `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 6.5 DELETE /trains/:id

Delete a train (only if no active schedules/bookings).

**Access:** Admin, Operator

**Success (200):**
```json
{
  "success": true,
  "message": "Train deleted successfully"
}
```

**Errors:** `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

## 7. Schedule Endpoints (Admin + Operator)

### 7.1 POST /schedules

Create a schedule for a train on a specific travel date.

**Access:** Admin, Operator

**Request body:**
```json
{
  "train_id": "ObjectId(train)",
  "route_id": "ObjectId(route)",
  "travel_date": "2026-12-05",
  "total_seats": 100
}
```

**Validation:**
- `train_id`: required ObjectId, references trains
- `route_id`: required ObjectId, references routes
- `travel_date`: required date (YYYY-MM-DD)
- `total_seats`: required number, 1–100
- `train_id` + `travel_date` must be unique

**Success (201):** Created schedule object with `departure_time`, `arrival_time`, `fixed_fare_bdt` inherited from train/route

**Errors:** `ERR_VALIDATION`, `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 7.2 GET /schedules

List schedules with filters.

**Access:** Public

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| `train_id` | ObjectId | Filter by train |
| `route_id` | ObjectId | Filter by route |
| `travel_date` | Date | Filter by travel date |
| `is_active` | Boolean | Filter by active status |

**Success (200):** List of schedule objects

**Errors:** `ERR_VALIDATION`, `ERR_SERVER_ERROR`

---

### 7.3 GET /schedules/:id

Get schedule details by ID.

**Access:** Public

**Success (200):** Schedule object including available_seats

**Errors:** `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 7.4 PUT /schedules/:id

Update a schedule (unsafe changes blocked if confirmed bookings exist).

**Access:** Admin, Operator

**Errors:** `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`, `ERR_INVALID_TRAIN_DATA`

---

### 7.5 DELETE /schedules/:id

Delete a schedule (only if no confirmed bookings).

**Access:** Admin, Operator

**Errors:** `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

## 8. Station Endpoints (Admin + Operator)

### 8.1 POST /stations

Create a station.

**Access:** Admin, Operator

**Request body:**
```json
{
  "name": "Kamalapur Railway Station",
  "code": "DHAKA",
  "city": "Dhaka",
  "country": "Bangladesh"
}
```

### 8.2 GET /stations

List all stations.

**Access:** Public

### 8.3 GET /stations/:id

Get station by ID.

**Access:** Public

### 8.4 PUT /stations/:id

Update station.

**Access:** Admin, Operator

### 8.5 DELETE /stations/:id

Delete station.

**Access:** Admin, Operator

---

## 9. Route Endpoints (Admin + Operator)

### 9.1 POST /routes

Create a route with fixed fare.

**Access:** Admin, Operator

**Request body:**
```json
{
  "origin_id": "ObjectId(station)",
  "destination_id": "ObjectId(station)",
  "fixed_fare_bdt": 450
}
```

### 9.2 GET /routes

List routes.

**Access:** Public

### 9.3 GET /routes/:id

Get route by ID.

**Access:** Public

### 9.4 PUT /routes/:id

Update route fare.

**Access:** Admin, Operator

### 9.5 DELETE /routes/:id

Delete route.

**Access:** Admin, Operator

---

## 10. Train Search Endpoints

### 10.1 GET /search/trains

Search trains by origin, destination, and travel date.

**Access:** Public

**Query params:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `origin` | String or ObjectId | Yes | Origin station code or ID |
| `destination` | String or ObjectId | Yes | Destination station code or ID |
| `date` | Date | Yes | Travel date (YYYY-MM-DD) |

**Success (200):**
```json
{
  "success": true,
  "data": {
    "trains": [
      {
        "schedule_id": "ObjectId",
        "train": {
          "id": "ObjectId",
          "name": "Sonargaon Express",
          "number": "701",
          "departure_time": "07:00",
          "arrival_time": "11:30"
        },
        "route": {
          "origin": { "name": "Dhaka", "code": "DHAKA" },
          "destination": { "name": "Chittagong", "code": "CTG" }
        },
        "travel_date": "2026-12-05",
        "fixed_fare_bdt": 450,
        "total_seats": 100,
        "available_seats": 85
      }
    ]
  }
}
```

**Errors:** `ERR_VALIDATION`, `ERR_SERVER_ERROR`

**Empty results:** Returns empty `trains` array (not an error)

---

## 11. Seat Availability Endpoints

### 11.1 GET /schedules/:scheduleId/seats

Get available seats for a schedule.

**Access:** Public

**Success (200):**
```json
{
  "success": true,
  "data": {
    "schedule_id": "ObjectId",
    "travel_date": "2026-12-05",
    "total_seats": 100,
    "available_seats": 85,
    "seats": [
      { "seat_id": "ObjectId", "seat_number": "A1", "is_available": true },
      { "seat_id": "ObjectId", "seat_number": "A2", "is_available": false }
    ]
  }
}
```

**Errors:** `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

## 12. Seat Hold Endpoints (Future Scope)

Temporary seat holds are **not part of the MVP** and are moved to a future iteration. No `/seat-holds` endpoints exist in this API.

In the MVP, the flow is: select seat → `POST /bookings` (creates pending booking) → pay via SSLCommerz → availability verified at payment time. If the seat was taken by a concurrent confirmed booking, the booking is marked paid-but-unconfirmed and refunded within 48 hours.

---

## 13. Booking Endpoints

### 13.1 POST /bookings

Create a pending booking and initiate payment (pay-first model; no seat hold).

**Access:** Authenticated (passenger)

**Request body:**
```json
{
  "schedule_id": "ObjectId",
  "seat_id": "ObjectId"
}
```

**Business rules:**
- Creates a `pending` booking and an SSLCommerz payment session
- Prevents duplicate booking (same seat + same schedule)
- Price calculated on backend (fixed fare per route)
- Seat availability is verified at payment time (webhook); if taken by a concurrent confirmed booking, the booking becomes paid-but-unconfirmed with a 48-hour refund
- No cancellation in MVP

**Success (201):**
```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "ObjectId",
      "schedule_id": "ObjectId",
      "seat_id": "ObjectId",
      "seat_number": "A1",
      "travel_date": "2026-12-05",
      "train_name": "Sonargaon Express",
      "status": "pending",
      "fare_bdt": 450,
      "created_at": "2026-11-30T10:00:00Z"
    },
    "payment_session": {
      "session_url": "https://sandbox.sslcommerz.com/gwprocess/v3/...",
      "session_id": "SSL...session"
    }
  },
  "message": "Booking created. Proceed to payment."
}
```

**Errors:** `ERR_VALIDATION`, `ERR_UNAUTHORIZED`, `ERR_DUPLICATE_BOOKING`, `ERR_SEAT_NOT_AVAILABLE`, `ERR_SERVER_ERROR`

---

### 13.2 GET /bookings

Get current user's booking history.

**Access:** Authenticated (passenger)

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | String | Filter by booking status |
| `page` | Number | Pagination page |
| `limit` | Number | Items per page |

**Success (200):** List of bookings

**Errors:** `ERR_UNAUTHORIZED`, `ERR_SERVER_ERROR`

---

### 13.3 GET /bookings/:id

Get booking details by ID.

**Access:** Authenticated (passenger); owner, admin, or operator

**Success (200):** Booking details including payment status

**Errors:** `ERR_UNAUTHORIZED`, `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 13.4 GET /admin/bookings (Admin only)

Get all bookings (admin view).

**Access:** Admin

**Success (200):** List of all bookings with user details

**Errors:** `ERR_FORBIDDEN`, `ERR_SERVER_ERROR`

---

### 13.5 GET /operator/bookings (Operator only)

Get all bookings for operational purposes.

**Access:** Operator

**Success (200):** List of bookings

**Errors:** `ERR_FORBIDDEN`, `ERR_SERVER_ERROR`

---

## 14. Payment Endpoints (SSLCommerz Standard)

### 14.1 POST /payments/initiate

Initiate SSLCommerz payment session for a booking.

**Access:** Authenticated (passenger)

**Request body:**
```json
{
  "booking_id": "ObjectId"
}
```

**Business rules:**
- Backend creates payment session (never frontend)
- Amount, currency (BDT), and booking reference verified
- Returns SSLCommerz session URL for redirect

**Success (200):**
```json
{
  "success": true,
  "data": {
    "payment": {
      "id": "ObjectId",
      "booking_id": "ObjectId",
      "amount_bdt": 450,
      "currency": "BDT",
      "status": "initiated"
    },
    "session_url": "https://sandbox.sslcommerz.com/gwprocess/v3/...",
    "session_id": "SSL...session"
  }
}
```

**Errors:** `ERR_VALIDATION`, `ERR_UNAUTHORIZED`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

### 14.2 POST /payments/webhook

SSLCommerz webhook endpoint (server-to-server).

**Access:** Public (SSLCommerz IP whitelist recommended)

**Request body:** SSLCommerz webhook payload

**Business rules:**
- Verify webhook signature
- Verify payment amount, currency (BDT), and booking reference
- Handle duplicate webhook events idempotently
- Verify seat availability at payment time based on confirmed bookings
- On success and seat available: booking → `confirmed`, payment → `paid`, send email via Resend
- On success but seat taken (concurrent confirmed booking): booking → `unconfirmed` (paid-but-unconfirmed), payment → `paid`; refund within 48 hours
- On failure: booking → `failed`, payment → `failed`
- Never trust frontend payment status
- Paid-but-unconfirmed passenger message: "ticket is not available anymore you money will be refunded in 48 hours."

**Success (200):**
```json
{
  "success": true,
  "message": "Webhook processed"
}
```

**Errors:** `ERR_SERVER_ERROR` (webhook failures logged server-side)

---

### 14.3 GET /payments/:id

Get payment details by ID.

**Access:** Authenticated (passenger — own payments; admin/operator — all)

**Success (200):** Payment object

**Errors:** `ERR_UNAUTHORIZED`, `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

## 15. User Management Endpoints (Admin only)

### 15.1 GET /users

List all users.

**Access:** Admin

### 15.2 GET /users/:id

Get user by ID.

**Access:** Admin

### 15.3 PUT /users/:id

Update user (role, status, etc.).

**Access:** Admin

### 15.4 DELETE /users/:id

Delete user.

**Access:** Admin

**Errors:** `ERR_FORBIDDEN`, `ERR_NOT_FOUND`, `ERR_SERVER_ERROR`

---

## 16. Permission Matrix

| Endpoint | Method | Passenger | Operator | Admin | Public |
|----------|--------|-----------|----------|-------|--------|
| /auth/register | POST | ✅ | ✅ | ✅ | ✅ |
| /auth/login | POST | ✅ | ✅ | ✅ | ✅ |
| /auth/logout | POST | ✅ | ✅ | ✅ | ❌ |
| /auth/session | GET | ✅ | ✅ | ✅ | ❌ |
| /auth/me | GET | ✅ | ✅ | ✅ | ❌ |
| /trains | POST | ❌ | ✅ | ✅ | ❌ |
| /trains | GET | ✅ | ✅ | ✅ | ✅ |
| /trains/:id | GET | ✅ | ✅ | ✅ | ✅ |
| /trains/:id | PUT | ❌ | ✅ | ✅ | ❌ |
| /trains/:id | DELETE | ❌ | ✅ | ✅ | ❌ |
| /schedules | POST | ❌ | ✅ | ✅ | ❌ |
| /schedules | GET | ✅ | ✅ | ✅ | ✅ |
| /schedules/:id | GET | ✅ | ✅ | ✅ | ✅ |
| /schedules/:id | PUT | ❌ | ✅ | ✅ | ❌ |
| /schedules/:id | DELETE | ❌ | ✅ | ✅ | ❌ |
| /stations | POST | ❌ | ✅ | ✅ | ❌ |
| /stations | GET | ✅ | ✅ | ✅ | ✅ |
| /routes | POST | ❌ | ✅ | ✅ | ❌ |
| /routes | GET | ✅ | ✅ | ✅ | ✅ |
| /search/trains | GET | ✅ | ✅ | ✅ | ✅ |
| /schedules/:id/seats | GET | ✅ | ✅ | ✅ | ✅ |
| /bookings | POST | ✅ | ❌ | ❌ | ❌ |
| /bookings | GET | ✅ | ✅ | ✅ | ❌ |
| /bookings/:id | GET | ✅ (own) | ✅ | ✅ | ❌ |
| /admin/bookings | GET | ❌ | ❌ | ✅ | ❌ |
| /operator/bookings | GET | ❌ | ✅ | ✅ | ❌ |
| /payments/initiate | POST | ✅ | ❌ | ❌ | ❌ |
| /payments/webhook | POST | ❌ | ❌ | ❌ | ✅ (SSLCommerz) |
| /payments/:id | GET | ✅ (own) | ✅ | ✅ | ❌ |
| /users | GET | ❌ | ❌ | ✅ | ❌ |
| /users/:id | GET/PUT/DELETE | ❌ | ❌ | ✅ | ❌ |

---

## 17. Not Implemented in MVP

| Feature | Reason |
|---------|--------|
| Seat hold endpoints (`/seat-holds`) | Moved to future scope; MVP uses pay-first model |
| Cancellation endpoints | No cancellation in MVP |
| Refund endpoints | No automatic/user refunds in MVP; paid-but-unconfirmed refunds are handled manually within 48 hours |
| Waitlist endpoints | No waitlist in MVP |
| Email verification endpoint | No email verification in MVP |
| Support ticket endpoints | No dedicated support UI |
| Ticket checker endpoints | No ticket-checker role |

---

*No application code written in this stage. Next stage: STAGE 06 — Project Structure and Setup (client/ and server/ folders).*
