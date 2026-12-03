# Application Design — Step-by-Step Prompts

**Project:** Railway Ticket Booking System  
**Document:** docs/design/DESIGN_PROMPTS.md  
**Stage:** 06 — Project Structure and Setup (design guidance)  
**Scope:** MVP only. No application code in this document.  
**Consistent with:** docs/ARCHITECTURE.md, docs/REQUIREMENTS.md, docs/API.md, docs/DATABASE.md, docs/PROJECT_BACKLOG.md, AGENTS.md

---

## Purpose

This document provides step-by-step design prompts to guide the visual and interaction design of the Railway Ticket Booking System frontend. It is beginner-friendly and meant to be followed in order. Each section contains prompts you can answer or act on before moving to the next section.

No code is written here. This is a design-planning artifact for Stage 14 (Frontend Development).

---

## Prerequisites

Before starting, confirm you have read:

- [ ] `docs/ARCHITECTURE.md` — frontend module boundaries and request flow
- `docs/REQUIREMENTS.md` — user roles, permissions, MVP scope, business rules
- `docs/API.md` — endpoint contracts, response formats, error codes
- `docs/DATABASE.md` — entity fields and constraints
- `AGENTS.md` — coding rules, stack (Next.js + Tailwind + shadcn/ui), security rules

---

## How to Use This Document

Work through Sections 1–9 in order. For each prompt:

1. Read the prompt.
2. Decide your answer based on the project documents listed above.
3. Record your answer in a sketch, figma file, or notes doc.
4. Only move to the next section when the current one is complete.

Do not skip sections. Later prompts depend on earlier decisions.

---

## Section 1: Design Foundation

### Prompt 1.1 — Choose your design reference
**Question:** Will you use shadcn/ui components as-is, or customize them?

**Guidance:** The project uses shadcn/ui with Tailwind CSS (AGENTS.md, docs/ARCHITECTURE.md). For MVP speed, start with shadcn/ui defaults and customize only colors and spacing. Do not build custom component libraries.

**Record your decision:** ________________________________________

### Prompt 1.2 — Define the color palette
**Question:** What are your primary, secondary, background, and text colors?

**Guidance:**
- Primary: railway-themed color (e.g., deep blue or teal) for buttons, links, active states
- Secondary: lighter variant for hover states and badges
- Background: white / off-white for pages; gray-50 for section backgrounds
- Text: gray-900 primary, gray-600 secondary, gray-400 muted
- Error: red-500; Success: green-500; Warning: amber-500
- All monetary values shown in BDT; no currency color coding required

**Record your color tokens:** ________________________________________

### Prompt 1.3 — Define the type scale
**Question:** What font sizes and weights will you use for headings, body text, labels, and captions?

**Guidance:** Use Tailwind's default font (Inter or system-ui). Suggested scale:
- `text-xs` / `text-sm` — captions, helper text, table small text
- `text-base` — body copy, form labels
- `text-lg` — section headings, card titles
- `text-xl` / `text-2xl` — page headings
- `font-medium` for labels; `font-semibold` or `font-bold` for headings

**Record your type scale:** ________________________________________

### Prompt 1.4 — Define spacing and borders
**Question:** What border radius, border width, and spacing units will you use?

**Guidance:**
- Border radius: `rounded-md` (6px) for cards and inputs; `rounded-lg` (8px) for modals
- Border width: `1px` with `border-gray-200` for subtle separation
- Spacing: use Tailwind spacing scale (4, 8, 12, 16, 20, 24, 32, 48)
- Card padding: `p-6`; Page padding: `p-4` mobile, `p-6` desktop

**Record your spacing rules:** ________________________________________

---

## Section 2: Information Architecture

### Prompt 2.1 — List all top-level pages
**Question:** What are the public, passenger, operator, and admin pages?

**Guidance:** Based on `docs/USE_CASES.md` and `docs/API.md`:

**Public:**
- `/` — Home / landing
- `/auth/login` — Login
- `/auth/register` — Register

**Passenger (authenticated):**
- `/search` — Train search
- `/trains/[id]` — Train details
- `/book/[scheduleId]` — Seat selection + booking
- `/payment/[bookingId]` — Payment return / confirmation
- `/dashboard/passenger` — Booking history & details

**Operator (authenticated):**
- `/dashboard/operator` — Manage trains, schedules, seats; view bookings

**Admin (authenticated):**
- `/dashboard/admin` — Manage users, settings, view all bookings & payments

**Record your page list:** ________________________________________

### Prompt 2.2 — Define the navigation structure
**Question:** What links appear in the navbar for each role?

**Guidance:**
- Public: Home, Login, Register
- Passenger: Home, Search, Dashboard, Logout
- Operator: Dashboard (railway management), Logout
- Admin: Dashboard (users + all bookings), Logout
- Role-based: hide admin/operator links from passengers; hide passenger-only links where inappropriate
- Mobile: hamburger menu with same links

**Record your nav structure per role:** ________________________________________

### Prompt 2.3 — Map page → API dependency
**Question:** Which backend API does each page call?

**Guidance:** Match each page to its endpoint from `docs/API.md`. Example:

| Page | API Endpoint | Method | Auth Required |
|------|-------------|--------|---------------|
| `/search` | `GET /search/trains` | GET | No |
| `/trains/[id]` | `GET /trains/:id` | GET | No |
| `/book/[scheduleId]` | `GET /schedules/:id/seats` + `POST /bookings` | GET + POST | Yes |
| `/payment/[bookingId]` | `POST /payments/initiate` + `GET /payments/:id` | POST + GET | Yes |
| `/dashboard/passenger` | `GET /bookings` | GET | Yes |
| `/dashboard/operator` | Train/schedule/seat CRUD + `GET /operator/bookings` | Multiple | Yes (operator) |
| `/dashboard/admin` | `GET /users` + `GET /admin/bookings` | Multiple | Yes (admin) |

**Record your page→API map:** ________________________________________

---

## Section 3: User Flows

### Prompt 3.1 — Sketch the passenger booking flow
**Question:** What are the screens and steps from search to confirmation?

**Guidance:** Follow `docs/USE_CASES.md` UC-P06 (Book a Seat and Pay):

1. Passenger lands on `/search`
2. Enters origin, destination, date → submits
3. Sees search results with trains, times, fare (BDT), available seats
4. Clicks a train → `/trains/[id]` (details)
5. Selects a seat → `/book/[scheduleId]`
6. Confirms booking → creates pending booking + SSLCommerz session
7. Redirects to SSLCommerz → pays in BDT
8. Returns to `/payment/[bookingId]`
9. Sees confirmed or paid-but-unconfirmed message
10. Views booking in `/dashboard/passenger`

**Record any deviations from this flow:** ________________________________________

### Prompt 3.2 — Sketch the operator flow
**Question:** What screens does an operator use to manage railway data?

**Guidance:** Follow `docs/USE_CASES.md` UC-O01 to UC-O05:

1. Operator logs in → `/dashboard/operator`
2. Manages stations, trains, routes, schedules, coaches, seats (CRUD)
3. Views operational bookings (`GET /operator/bookings`)
4. Blocks unsafe schedule changes when confirmed bookings exist

**Record your operator flow steps:** ________________________________________

### Prompt 3.3 — Sketch the admin flow
**Question:** What screens does an admin use?

**Guidance:** Follow `docs/USE_CASES.md` UC-A01 to UC-A04:

1. Admin logs in → `/dashboard/admin`
2. Manages users (CRUD)
3. Manages system settings
4. Views all bookings and payments
5. Can also do operator tasks (railway management)

**Record your admin flow steps:** ________________________________________

### Prompt 3.4 — Define error and empty states
**Question:** What does the user see when there are no results, errors, or loading?

**Guidance:**
- Empty search results: show "No trains found" message with suggestion to change date/route
- Loading state: skeleton or spinner on search results, seat list, booking history
- Error state: generic message (no stack traces), retry option where applicable
- Duplicate booking: show "This seat is already booked" (409)
- Paid-but-unconfirmed: show exact message: "ticket is not available anymore you money will be refunded in 48 hours."
- Unauthorized (401): redirect to login
- Forbidden (403): show "You do not have permission to view this page"

**Record your empty/error state messages:** ________________________________________

---

## Section 4: Component Design

### Prompt 4.1 — Design the Navbar component
**Question:** What goes in the navbar and how does it change by role?

**Guidance:**
- Logo / app name: "Railway Booking" (top-left)
- Nav links: role-dependent (from Prompt 2.2)
- User profile: shows name + role, dropdown with "Profile" and "Logout"
- Mobile: hamburger menu that slides in from the right
- Auth status: show Login/Register when not logged in; show user profile when logged in

**Record your navbar layout:** ________________________________________

### Prompt 4.2 — Design form components
**Question:** How do login, register, search, and booking forms look?

**Guidance:**
- Use shadcn/ui `Input` and `Button`
- Form fields stacked vertically with labels above inputs
- Error text in red-500 below the invalid field
- Submit button disabled while loading
- Primary action button uses primary color; secondary actions use outline variant
- Search form: origin, destination, date (date picker), submit button side-by-side on desktop, stacked on mobile

**Record your form design notes:** ________________________________________

### Prompt 4.3 — Design card components
**Question:** How do train cards, seat cards, and booking cards look?

**Guidance:**
- Train card: train name, number, origin → destination, departure/arrival times, fare (BDT), available seats count, "Select" button
- Seat card: seat number, availability badge (Available / Taken), selectable state
- Booking card: train, date, seat, status badge (pending/confirmed/failed/expired), fare (BDT), actions (view details)
- Card border: `border border-gray-200 rounded-md p-4`
- Hover: subtle shadow or border color change

**Record your card design notes:** ________________________________________

### Prompt 4.4 — Design status badges
**Question:** How do you style booking and payment statuses?

**Guidance:**
- `confirmed`: green-100 bg, green-700 text
- `pending`: yellow-100 bg, yellow-700 text
- `failed`: red-100 bg, red-700 text
- `expired`: gray-100 bg, gray-700 text
- `unconfirmed` (paid-but-unconfirmed): amber-100 bg, amber-700 text
- Small, rounded-full padding: `px-2 py-1 text-xs font-medium rounded-full`

**Record your status badge styles:** ________________________________________

### Prompt 4.5 — Design the layout shell
**Question:** What is the consistent page structure?

**Guidance:**
- Navbar at top
- Main content area: `max-w-7xl mx-auto` with page padding
- Page heading: `text-2xl font-bold` with optional subtitle
- Content grid: single column mobile, two-column desktop where appropriate (e.g., search form left, results right)
- Footer (optional): simple copyright text, centered

**Record your layout shell notes:** ________________________________________

---

## Section 5: Page-by-Page Design Prompts

### Prompt 5.1 — Home page (`/`)
**Question:** What does the landing page show?

**Guidance:**
- Hero: app name, tagline, search form (origin, destination, date)
- Quick info: "Search trains, book seats, pay in BDT"
- Role hints: passenger, operator, admin access
- Link to Login / Register

**Sketch the home page:** ________________________________________

### Prompt 5.2 — Login page (`/auth/login`)
**Question:** What fields and messages appear?

**Guidance:**
- Heading: "Login"
- Fields: email, password
- Button: "Login" (primary)
- Link: "Don't have an account? Register"
- Error: "Invalid email or password" (401)
- Loading state on submit

**Sketch the login page:** ________________________________________

### Prompt 5.3 — Register page (`/auth/register`)
**Question:** What fields and validation appear?

**Guidance:**
- Heading: "Register"
- Fields: name, email, password, phone (optional), role (default passenger)
- Button: "Create account" (primary)
- Link: "Already have an account? Login"
- Errors: email already exists, weak password, invalid email

**Sketch the register page:** ________________________________________

### Prompt 5.4 — Search page (`/search`)
**Question:** How do users search and view results?

**Guidance:**
- Search form at top: origin, destination, date, submit
- Results below: list of train cards
- Each card: train name, times, route, fare (BDT), available seats, "View Details" button
- Empty state: "No trains found for this route and date"
- Loading state: skeletons
- Filter chips (optional): price range, departure time

**Sketch the search page:** ________________________________________

### Prompt 5.5 — Train details page (`/trains/[id]`)
**Question:** What details show for a specific train?

**Guidance:**
- Train name and number (large heading)
- Route: origin → destination with station names
- Departure and arrival times
- Fixed fare (BDT)
- Travel date selector
- Available seats count
- "Select Seat" button → goes to `/book/[scheduleId]`

**Sketch the train details page:** ________________________________________

### Prompt 5.6 — Seat selection page (`/book/[scheduleId]`)
**Question:** How do users pick a seat?

**Guidance:**
- Schedule summary: train, date, times, fare (BDT)
- Seat map: grid of seats (e.g., 2-2 or 3-2 layout)
- Each seat: seat number, available/taken state, clickable if available
- Selected seat highlight
- Summary bar: selected seat, fare (BDT), "Proceed to Payment" button
- Disabled state if no seats available

**Sketch the seat selection page:** ________________________________________

### Prompt 5.7 — Payment page (`/payment/[bookingId]`)
**Question:** What does the user see after SSLCommerz redirect?

**Guidance:**
- Heading: "Payment Status"
- Loading state while verifying
- Success: "Booking confirmed!" + booking details + fare (BDT) + "View Booking" button
- Paid-but-unconfirmed: exact message "ticket is not available anymore you money will be refunded in 48 hours."
- Failed: "Payment failed. Please try again." + retry option
- Link back to dashboard

**Sketch the payment page:** ________________________________________

### Prompt 5.8 — Passenger dashboard (`/dashboard/passenger`)
**Question:** What booking info does the passenger see?

**Guidance:**
- Heading: "My Bookings"
- List of bookings: each with train, date, seat, status badge, fare (BDT)
- Click a booking → view details
- Empty state: "No bookings yet"
- Paid-but-unconfirmed booking shows refund message

**Sketch the passenger dashboard:** ________________________________________

### Prompt 5.9 — Operator dashboard (`/dashboard/operator`)
**Question:** What can the operator manage?

**Guidance:**
- Heading: "Operator Dashboard"
- Quick actions: Add Train, Add Schedule, Manage Seats
- Recent bookings table (operational view)
- Links to railway management CRUD pages
- Note: operators cannot access user management

**Sketch the operator dashboard:** ________________________________________

### Prompt 5.10 — Admin dashboard (`/dashboard/admin`)
**Question:** What can the admin manage?

**Guidance:**
- Heading: "Admin Dashboard"
- User management section: list of users with roles, add/edit user
- System settings section
- All bookings and payments view
- Railway management access (same as operator)

**Sketch the admin dashboard:** ________________________________________

---

## Section 6: Responsive Design

### Prompt 6.1 — Define breakpoints
**Question:** What screen sizes do you target?

**Guidance:** Use Tailwind defaults:
- `sm`: 640px (small phones landscape)
- `md`: 768px (tablets)
- `lg`: 1024px (laptops)
- `xl`: 1280px (desktops)

Design mobile-first, then enhance for larger screens.

**Record your breakpoint decisions:** ________________________________________

### Prompt 6.2 — Adapt key pages for mobile
**Question:** How does each major page change on screens below 768px?

**Guidance:**
- Navbar: hamburger menu, stacked links
- Search form: stacked vertically instead of side-by-side
- Train cards: full width, stacked
- Seat map: scrollable horizontally or stacked rows
- Dashboard tables: scrollable horizontally or converted to cards
- Page padding: `p-4` instead of `p-6`

**Record your mobile adaptations:** ________________________________________

---

## Section 7: Accessibility

### Prompt 7.1 — Check color contrast
**Question:** Do text and background colors meet contrast ratios?

**Guidance:** Minimum 4.5:1 for normal text, 3:1 for large text. Use primary color on white backgrounds only if it passes. Test dark text on light backgrounds.

**Record your contrast checks:** ________________________________________

### Prompt 7.2 — Define keyboard navigation
**Question:** Can users tab through all interactive elements?

**Guidance:**
- All buttons, links, inputs reachable via Tab
- Focus visible: `focus-visible:ring-2 focus-visible:ring-primary`
- Modal/focus trap (if modals added later)
- Skip to content link (optional but recommended)

**Record your keyboard plan:** ________________________________________

### Prompt 7.3 — Add ARIA labels
**Question:** Which elements need screen-reader labels?

**Guidance:**
- Buttons with icons only need `aria-label`
- Status badges need descriptive text (not just color)
- Form inputs need associated `<label>`
- Loading states need `aria-busy="true"`

**Record your ARIA decisions:** ________________________________________

---

## Section 8: Design Review Checklist

Before moving to implementation (Stage 14), confirm:

- [ ] Color palette defined and applied consistently
- [ ] Type scale defined and applied consistently
- [ ] All pages from Section 2 have wireframes/sketches
- [ ] All user flows from Section 3 are documented
- [ ] All components from Section 4 are designed
- [ ] All pages from Section 5 are sketched
- [ ] Responsive behavior defined for mobile (Section 6)
- [ ] Accessibility checks completed (Section 7)
- [ ] Error and empty states defined for every page
- [ ] Paid-but-unconfirmed message uses exact wording: "ticket is not available anymore you money will be refunded in 48 hours."
- [ ] No cancellation, refund, waitlist, or seat-hold UI (out of MVP scope)
- [ ] No email verification UI (out of MVP scope)
- [ ] No dedicated support UI (out of MVP scope)

---

## Section 9: Handoff to Development

### Prompt 9.1 — Prepare design assets
**Question:** What do you hand off to the developer?

**Guidance:**
- Figma file or sketches for each page
- Color tokens (hex values)
- Type scale (font sizes, weights)
- Component specs (padding, border radius, shadows)
- Status badge colors
- Mobile breakpoint adaptations
- Error/empty state messages

### Prompt 9.2 — Map design to components
**Question:** Which shadcn/ui components map to your designs?

**Guidance:**
- Button → shadcn/ui Button
- Input → shadcn/ui Input
- Card → shadcn/ui Card
- Badge → shadcn/ui Badge
- Dialog/Modal → shadcn/ui Dialog (if needed later)
- Separator → shadcn/ui Separator

**Record your component mapping:** ________________________________________

---

## Summary for Beginners

1. **Start with the foundation:** colors, type, spacing (Section 1).
2. **Plan the structure:** pages, navigation, API dependencies (Section 2).
3. **Map the flows:** passenger, operator, admin journeys (Section 3).
4. **Design components:** navbar, forms, cards, badges, layout shell (Section 4).
5. **Sketch each page:** home, login, search, book, payment, dashboards (Section 5).
6. **Make it responsive:** mobile-first adaptations (Section 6).
7. **Check accessibility:** contrast, keyboard, ARIA (Section 7).
8. **Review against the checklist:** ensure nothing from MVP scope is missing or added (Section 8).
9. **Handoff:** give developers clear specs and component mappings (Section 9).

**Remember:** This design is for the MVP only. Do not design cancellation, refund, waitlist, seat-hold, email verification, or support UI — those are future scope.

---

*No application code written. Design-planning artifact only.*


# <span style="color:yellow">this is the optional prompt for the google stich :</span>
Design a complete, modern, professional, and fully responsive Railway Ticket Booking System UI based on the provided DESIGN_PROMPTS.md.

Create a consistent design system with railway-inspired colors, clean typography, reusable components, and a mobile-first layout.

Design all major pages:
- Home / Landing Page
- Login and Register
- Train Search and Search Results
- Train Details
- Seat Selection and Booking
- Payment Status / Confirmation
- Passenger Dashboard
- Operator Dashboard
- Admin Dashboard

Include role-based navigation, train cards, interactive seat selection, booking tables, payment status badges, loading states, empty states, and error states.

Use a clean layout with intuitive navigation, professional spacing, accessible colors, and modern UI components inspired by shadcn/ui.

Ensure all pages follow the same visual identity and are responsive across mobile, tablet, and desktop.

Important MVP restrictions:
- Currency: BDT
- Payment provider: SSLCommerz
- No cancellation or refund management UI
- No waitlist
- No email verification UI
- No dedicated support UI
- No unnecessary features outside the documented MVP scope

Follow the existing project requirements and user roles. Do not invent additional features.

Create visually consistent designs for the complete application, not just the landing page.