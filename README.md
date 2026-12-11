# EventDesk — Event Management & Registration Platform

Full-stack web application where organizations sign up, create events, build custom no-code event landing pages and dynamic registration forms, manage free ticket categories with capacity limits, publish public event links, collect registrations, and manage participants from a dashboard.

Built for the **Addon Shareware Private Limited** take-home engineering assignment.

---

## Tech Stack & Design Rationale

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | **Next.js 15 (App Router) + TypeScript** | Full-stack framework in a single codebase: server-rendered public event pages (`/event/[slug]`), typed REST API routes (`/api/...`), and reactive client editors without CORS boilerplate. |
| **Database & ORM** | **Prisma ORM + SQLite (local) / PostgreSQL (prod)** | Relational data fits events, ticket tiers, form fields, and registrations with strict foreign-key integrity and atomic transactions (`prisma.$transaction`) to prevent overselling seats. SQLite enables zero-setup local testing while `prisma/schema.prisma` switches cleanly to PostgreSQL via `DATABASE_URL`. |
| **Authentication** | **HTTP-only JWT (`jose`) + `bcryptjs`** | Stateless signed session cookies (`ed_org_session` and `ed_admin_session`) with hashed passwords and server-side ownership checks (`event.organizationId === org.id`) on every protected endpoint. |
| **Styling** | **Tailwind CSS v4 + Lucide Icons** | Minimal, high-contrast production SaaS interface (`Plus Jakarta Sans`, `Newsreader`, `JetBrains Mono`) without template clutter. |
| **Email & QR** | **Nodemailer + `qrcode`** | Sends confirmation emails via configured SMTP credentials, with a graceful console/sandbox preview fallback when SMTP env vars are omitted. Generates scannable QR ticket passes on registration. |
| **Validation** | **Zod + shared dynamic field validator** | Enforces identical validation rules on both client and server for static forms and dynamic registration fields. |

---

## Features Completed

### Core Modules (1–9)
1. **Organization Registration & Authentication:** Sign up (name, email, phone, password, logo upload, description), login, logout, hashed passwords, and strict server-side multi-tenant isolation.
2. **Organization Dashboard:** KPI cards (total events, active published events, total registrations), Upcoming vs. Past vs. All event tabs, recent registrations feed, and quick event creation.
3. **Event Creation:** Basic metadata, schedule (date, start/end time), mode (`offline`, `online`, `hybrid`), venue/link, organizer & contact details, and local file upload for banner/logo.
4. **Landing Page Builder:**
   - Split-pane editor with real-time live desktop/mobile preview (`WYSIWYG`).
   - Editable headline, subheadline, hero image, and highlights.
   - All 7 sections supported: *About the Event, Event Schedule, Speakers & Guests, Sponsors, Venue Details, FAQs, Contact Information*.
   - Add, remove, toggle visibility, and reorder sections (both **up/down buttons** and **drag-and-drop**).
   - Theme customization: accent color presets/picker, surface tint, typography (`sans`, `serif`, `mono`).
5. **Dynamic Registration Form Builder:**
   - Add/remove/reorder fields, toggle mandatory/optional, quick-add presets.
   - Supports `short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`, and `file` upload.
   - Custom options for dropdown/radio/checkbox + client & server validation.
6. **Ticket Categories & Capacity:**
   - Multiple free ticket tiers (e.g., *General*, *Student Pass*, *VIP*) with per-category quantities and optional overall event cap.
   - Registration open/close date window, live remaining seats, and automatic closure when sold out or past deadline.
7. **Publishing & Public Link:** Unique readable public slug (`/event/techfest-2027`), unauthenticated public access, and publish / unpublish / close / cancel controls.
8. **Participant Registration:** Atomic capacity check in a DB transaction, unique registration ID (`REG-YYYY-XXXXXX`), confirmation page, confirmation email, and **downloadable QR code pass**.
9. **Event Management Dashboard:** Per-event stats, category progress bars, attendee search (name/email/phone/ID), filters (ticket category & date), full submission modal, **CSV export**, and event actions.

### Bonus Features Implemented
- **Module 10 — Platform Admin Panel (`/admin`):** Separate admin authentication, platform-wide KPIs, activate/deactivate organizations, and take down/restore events.
- **2 Landing Page Templates:** `Editorial` and `Split Header`.
- **Drag-and-Drop Section Reordering** alongside up/down buttons.
- **Downloadable QR Ticket Pass** on registration confirmation.
- **Registrations-over-time Bar Chart** in the Event Management Dashboard.
- **Promotional Video Link & Gallery Images** + **File Upload Form Field**.
- **Custom Field Validation Rules** (`minLength`, `maxLength`, `min`, `max`).
- **Automated Unit Tests** for dynamic form validation, slugification, and landing config parsing.

### Skipped / Known Notes
- **External Cloud Object Storage (S3/Cloudinary):** Local disk storage (`public/uploads/`) is used by default for zero-config local evaluation. Note that ephemeral serverless hosts (like Vercel) do not persist local disk uploads across deployments; switching `src/app/api/upload/route.ts` to S3/Cloudinary is straightforward for production.
- **SMTP Email Delivery:** Without `SMTP_*` credentials in `.env`, confirmation emails are logged to the server console and recorded as a sandbox preview rather than sent over the internet.

---

## Assumptions Made
1. **Free Events Only:** As specified, no payment gateway or price fields are included; all ticket categories represent free admission tiers.
2. **Primary Attendee Contact Mapping:** Since registration forms are dynamic, the backend automatically extracts the participant's display name, email, and phone from the submitted fields (matching `email` / `phone` field types or `"name"` labels) for dashboard indexing, search, and confirmation email delivery.
3. **Ticket Deletion Protection:** Organizers cannot delete a ticket category or reduce its quantity below existing registrations so historical attendee records stay consistent.
4. **Slug Uniqueness:** If two events share the same title, the server appends a numeric suffix (`techfest-2027-2`) automatically.

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    Organization ||--o{ Event : creates
    Event ||--o{ TicketCategory : defines
    Event ||--o{ FormField : defines
    Event ||--o{ Registration : collects
    TicketCategory ||--o{ Registration : assigns

    Organization {
        string id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        boolean isActive
    }

    Admin {
        string id PK
        string name
        string email UK
        string passwordHash
    }

    Event {
        string id PK
        string organizationId FK
        string slug UK
        string name
        string category
        datetime eventDate
        string startTime
        string endTime
        string mode
        string venue
        string status
        boolean isTakedown
        int maxRegistrations
        datetime regStartDate
        datetime regEndDate
        string landingConfig
    }

    TicketCategory {
        string id PK
        string eventId FK
        string name
        int quantity
        int sortOrder
    }

    FormField {
        string id PK
        string eventId FK
        string label
        string fieldKey
        string fieldType
        boolean required
        string options
        string validationRules
        int sortOrder
    }

    Registration {
        string id PK
        string registrationCode UK
        string eventId FK
        string ticketCategoryId FK
        string participantName
        string participantEmail
        string participantPhone
        string responses
        boolean emailSent
        datetime createdAt
    }
```

---

## Local Setup Steps

### Prerequisites
- **Node.js 20+** (tested on Node `v22.24.0`) and `npm`

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` values work out-of-the-box with SQLite (`file:./dev.db`).

### 3. Initialize database & seed sample data
```bash
npm run db:push
npm run db:seed
```

### 4. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 5. Run checks & tests
```bash
npx tsc --noEmit
npm test
npm run build
```

---

## Deploying to Production (Vercel / Render + PostgreSQL)

1. Provision a free PostgreSQL database (e.g. **Neon**, **Supabase**, or **Render PostgreSQL**).
2. Replace `prisma/schema.prisma` with the PostgreSQL schema:
   ```bash
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   ```
3. Set `DATABASE_URL` and `JWT_SECRET` in your hosting environment variables.
4. Run schema push and seed once against production `DATABASE_URL`:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Build command: `npm run build` (`postinstall` automatically runs `prisma generate`).

---

## Test Credentials

### Organization Account
- **Login URL:** `/login`
- **Email:** `demo@eventdesk.local`
- **Password:** `Demo@1234`
- **Sample Public Event:** `/event/techfest-2027`

### Platform Admin Account (Bonus)
- **Login URL:** `/admin`
- **Email:** `admin@eventdesk.local`
- **Password:** `Admin@1234`
