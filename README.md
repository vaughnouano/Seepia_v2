# Seepia Rentals

Next.js + Shadcn UI + Supabase camera rental booking application built strictly from the Seepia Figma design (responsive Desktop & Mobile), with a complete Admin CRUD dashboard.

## Routes

### Client Flow
- `/` — Home showcase (`G7X - Mark III`, `OSMO Pocket 4`, `FZ55 - PIXPRO`, plus any cameras added in Admin)
- `/book` — Camera preview, pricing tier switcher (`1-2 Day`, `3-4 Days`, `Custom`), and interactive availability calendar (2-step mobile flow on small screens)
- `/form` — Full renter booking form (Renter Info, Delivery/Pickup toggle, Socials, Occasion, IG sharing permission, Valid ID & Selfie uploads, Signature upload, Summary, Agreement)
- `/terms` — Terms & Conditions (clicking **Agree** returns to `/form` with agreement checked and form draft preserved)

### Admin Flow (Complete CRUD)
- `/admin/login` (or `/login`) — Admin login (seeded default: **Name:** `Seepia Admin`, **Email:** `admin@seepia.com`)
- `/admin` — Admin dashboard with interactive calendar (Filter Dates + Block/Unblock Dates), Pending / Approved / Done / Rejected queues, Camera filters, Search, Create/Edit/Delete bookings, and Manage Cameras CRUD dialog
- `/admin/review/[id]` — Full booking review form with uploaded document lightbox, inline Edit mode, Approve, Mark Done, Reject, Admin Notes, and Delete

## Running Locally (Works Immediately!)

If you haven't created a Supabase project yet, the app automatically uses a local JSON database (`data/local-db.json`) and local uploads (`public/uploads/`) pre-seeded with the Figma cameras and sample bookings.

```bash
npm install
npm run dev
```

## Connecting Your Supabase Project

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the entire script in `supabase/schema.sql`. This creates:
   - `cameras`, `bookings`, `blocked_dates`, and `admins` tables with RLS policies
   - The `rental-uploads` public storage bucket
   - Default seed data for the 3 cameras and default admin (`admin@seepia.com`)
3. Copy `.env.example` to `.env.local` and fill in your Supabase URL and keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_SESSION_SECRET=change-this-to-a-random-string
```

4. Restart `npm run dev` — the app will automatically switch to live Supabase Postgres & Storage.
