<div align="center">

<br />

<img src="./public/images/seepia-rental-logo.png" alt="Seepia Rentals" width="320" />

<h3>Compact Camera Rentals — Based in Mandaue</h3>

<p>
  A responsive camera rental storefront, real-time availability calendar, digital renter verification form, and full Admin CRUD dashboard built with <strong>Next.js</strong>, <strong>Shadcn UI</strong>, and <strong>Supabase</strong>.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-15-ef6890?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-bf5373?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-99435c?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-ef6890?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Shadcn_UI-Radix-bf5373?style=for-the-badge&logo=radixui&logoColor=white" alt="Shadcn UI" />
  <img src="https://img.shields.io/badge/Supabase-Postgres_%26_Storage-99435c?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
</p>

<p>
  <a href="#camera-lineup">Camera Lineup</a> •
  <a href="#features">Features</a> •
  <a href="#booking--admin-flow">Page Flow</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#supabase-setup">Supabase Setup</a> •
  <a href="#design-tokens">Design System</a>
</p>

</div>

---

## Camera Lineup

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/equipment-mock/canon_g7x_top.png" alt="Canon G7X Mark III" height="120" /><br />
      <strong>G7X – Mark III</strong><br />
      <sub><em>Personal Favorite</em></sub><br /><br />
      <code>₱500</code> / 1–2d · <code>₱470</code> / 3–4d · <code>₱450</code> / 4+d
    </td>
    <td align="center" width="33%">
      <img src="./public/equipment-mock/dji-osmo-pocket-4-front.png" alt="DJI OSMO Pocket 4" height="120" /><br />
      <strong>OSMO Pocket 4</strong><br />
      <sub><em>NEW · FULL SET</em></sub><br /><br />
      <code>₱550</code> / 1–2d · <code>₱500</code> / 3–4d · <code>₱470</code> / 4+d
    </td>
    <td align="center" width="33%">
      <img src="./public/equipment-mock/kodak-fz55-pixpro-front.png" alt="Kodak FZ55 PIXPRO" height="120" /><br />
      <strong>FZ55 – PIXPRO</strong><br />
      <sub><em>Classic</em></sub><br /><br />
      <code>₱350</code> / 1–2d · <code>₱320</code> / 3–4d · <code>₱300</code> / 4+d
    </td>
  </tr>
</table>

> All cameras, daily pricing tiers, badges, images, and visibility toggles are dynamically managed from the Admin Dashboard.

---

## Features

### Client Experience
| Feature | Details |
| :--- | :--- |
| **Responsive Storefront (`/`)** | Asymmetric desktop bento grid & stacked mobile view matching the Seepia Figma design. |
| **Live Availability Calendar (`/book`)** | Starts on the current month, blocks past dates & booked/blocked dates, supports `1–2 Day`, `3–4 Days`, and `Custom (4+ days)` tiers, with a dedicated 2-step mobile flow. |
| **Digital Rental Form (`/form`)** | Renter info with auto-calculated age, Delivery vs. Pickup toggle, social media verification (minimum 2 required), occasion & IG sharing choices, and Valid ID / Selfie / Signature image uploads. |
| **Mandatory T&C Agreement (`/terms`)** | Clicking the T&C checkbox saves the draft in `sessionStorage` and redirects to `/terms`; submission stays locked until the renter presses **Agree**. |

### Admin Dashboard (Complete CRUD)
| Capability | Details |
| :--- | :--- |
| **Session Auth (`/admin/login`)** | Name + Email verification against Supabase `public.admins` with HTTP-only HMAC-SHA256 signed cookies. |
| **Bookings CRUD (`/admin`)** | Create manual/walk-in bookings, filter by status (`Pending`, `Approved`, `Done`, `Rejected`), camera, search query, or calendar date, quick-edit, and delete with confirmation. |
| **Full Review & Verification (`/admin/review/[id]`)** | Inspect every submitted field, zoom uploaded Valid ID / Selfie / Signature in a lightbox, toggle inline `Edit Form` mode, add admin notes, and `Approve`, `Mark as Done`, `Reject`, or `Delete`. |
| **Equipment Catalog CRUD** | Add, edit, hide/show, or delete cameras, pricing tiers, badges, layout slots, and camera photos via **Manage Cameras**. |
| **Calendar Date Blocking** | Switch the admin calendar to **Block / Unblock** mode to toggle offline/maintenance dates per camera in one click. |

---

## Booking & Admin Flow

```mermaid
flowchart LR
  Home["/ Home Showcase"] --> Book["/book Calendar & Tiers"]
  Book --> Form["/form Renter Form"]
  Form -- "Click T&C Checkmark" --> Terms["/terms Terms & Conditions"]
  Terms -- "Press Agree" --> Form
  Form -- "Submit" --> DB[("Supabase Postgres\n& Storage")]
  Login["/admin/login"] --> Admin["/admin Dashboard CRUD"]
  Admin --> Review["/admin/review/[id]"]
  Admin <--> DB
  Review <--> DB
```

---

## Route Map

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Camera showcase & storefront |
| `/book` | Public | Camera switcher, rate tiers, and live availability calendar |
| `/form` | Public | Renter details, Delivery/Pickup, ID & signature uploads |
| `/terms` | Public | Rental Terms & Conditions agreement gate |
| `/admin/login` (`/login`) | Public | Admin sign-in |
| `/admin` | Admin | Calendar manager, booking queues, and full Bookings/Cameras CRUD |
| `/admin/review/[id]` | Admin | Detailed booking review, document lightbox, inline edit, and approval |

---

## Quick Start

> **Works out of the box!** If Supabase environment variables are not set yet, the app automatically falls back to a pre-seeded local JSON store (`data/local-db.json`) and local uploads (`public/uploads/`) so you can preview every flow immediately.

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open **http://localhost:3000** for the storefront, or **http://localhost:3000/admin/login** for the admin dashboard.

---

## Supabase Setup

1. **Create a project** at [supabase.com](https://supabase.com).
2. **Run the schema:** Open **SQL Editor** in your Supabase dashboard, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - Creates `cameras`, `bookings`, `blocked_dates`, and `admins` tables
   - Applies grants & Row Level Security (RLS) policies
   - Creates the `rental-uploads` public storage bucket
   - Seeds the 3 default cameras and default admin account
3. **Configure environment variables:** Copy `.env.example` to `.env.local` and add your Supabase credentials:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...

# Secret used to sign admin session cookies (change in production)
ADMIN_SESSION_SECRET=change-this-to-a-random-string
```

4. **Restart the server** (`npm run dev`). Visit `/admin` and verify the **Supabase Connected** badge at the top of the dashboard.

### Default Admin Credentials

| Field | Value |
| :--- | :--- |
| **Name** | `Seepia Admin` |
| **Email Address** | `admin@seepia.com` |

To register additional admin emails in Supabase:

```sql
insert into public.admins (name, email)
values ('Your Name', 'you@example.com');
```

---

## Design Tokens

| Token | Hex | Preview | Usage |
| :--- | :--- | :---: | :--- |
| Primary Pink | `#ef6890` | ![](https://placehold.co/18x18/ef6890/ef6890.png) | Headings, primary buttons, active states |
| Primary Deep | `#bf5373` | ![](https://placehold.co/18x18/bf5373/bf5373.png) | Button gradient bottom stop |
| Maroon Shadow | `#803d50` | ![](https://placehold.co/18x18/803d50/803d50.png) | Signature hard tactile button shadows |
| Dark Berry Text | `#99435c` | ![](https://placehold.co/18x18/99435c/99435c.png) | Form labels, calendar numbers, body copy |
| Soft Blush | `#fadae5` | ![](https://placehold.co/18x18/fadae5/fadae5.png) | Borders, available date tiles, soft badges |
| Tint Surface | `#fcf0f4` | ![](https://placehold.co/18x18/fcf0f4/fcf0f4.png) | Input fields, frosted card backgrounds |
| Ink Dark | `#1b1b1b` | ![](https://placehold.co/18x18/1b1b1b/1b1b1b.png) | Camera titles, month headings, input values |

Typography: **Poppins** (`200`–`800`, normal & italic).

---

## Project Structure

```text
Seepia_v2/
├── public/
│   ├── equipment-mock/          # Camera product PNGs
│   ├── icon/                    # Custom Figma SVG section & action icons
│   └── images/                  # Logo & brand collage artwork
├── supabase/
│   └── schema.sql               # Postgres tables, grants, RLS, storage bucket & seeds
├── src/
│   ├── app/
│   │   ├── page.tsx             # Client storefront (/)
│   │   ├── book/page.tsx        # Availability calendar & tier selection (/book)
│   │   ├── form/page.tsx        # Renter booking form (/form)
│   │   ├── terms/page.tsx       # Terms & Conditions gate (/terms)
│   │   ├── admin/
│   │   │   ├── login/page.tsx   # Admin login (/admin/login)
│   │   │   ├── page.tsx         # Admin CRUD dashboard (/admin)
│   │   │   └── review/[id]/     # Booking verification & inline edit
│   │   └── api/                 # REST routes (cameras, bookings, availability, upload, auth)
│   ├── components/
│   │   ├── ui/                  # Shadcn UI primitives styled to Seepia tokens
│   │   ├── admin/               # Admin dashboard, review view, & CRUD modals
│   │   ├── home-showcase.tsx
│   │   ├── booking-calendar-view.tsx
│   │   └── booking-form-view.tsx
│   ├── lib/
│   │   ├── supabase/            # Browser & server Supabase clients
│   │   ├── auth.ts              # Signed admin session cookies
│   │   ├── repository.ts        # Supabase Postgres/Storage + local fallback layer
│   │   └── utils.ts             # Calendar matrix, rate & formatting helpers
│   └── types/seepia.ts
└── .env.example
```

---

<div align="center">
  <sub>Built for <strong>Seepia Rentals</strong> · Mandaue · 2026</sub>
</div>
