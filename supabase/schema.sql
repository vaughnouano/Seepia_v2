-- ============================================================
-- Seepia Rentals — Complete Supabase Database & Storage Schema
-- Run this entire script inside the Supabase SQL Editor.
-- ============================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Cameras / Equipment Table
create table if not exists public.cameras (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  image_url text not null default '/equipment-mock/canon_g7x_top.png',
  badges jsonb not null default '[]'::jsonb,
  price_1_2_days integer not null default 500,
  price_3_4_days integer not null default 470,
  price_custom_days integer not null default 450,
  layout_slot text not null default 'standard' check (layout_slot in ('featured', 'left', 'right', 'standard')),
  card_style jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe upgrade for existing databases created before card_style was added
alter table public.cameras
  add column if not exists card_style jsonb not null default '{}'::jsonb;

-- 3. Bookings Table
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  camera_id uuid not null references public.cameras(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'done', 'rejected')),
  rental_dates text[] not null default '{}',
  duration_tier text not null default '1-2' check (duration_tier in ('1-2', '3-4', 'custom')),
  price_per_day integer not null default 500,
  total_price integer not null default 500,
  full_name text not null,
  date_of_birth text not null default '',
  age integer not null default 18,
  contact_no text not null default '',
  email text not null default '',
  fulfillment_method text not null default 'delivery' check (fulfillment_method in ('delivery', 'pickup')),
  address text not null default '',
  preferred_delivery_time text default '',
  pickup_confirmed boolean not null default false,
  return_time text not null default '',
  return_method text not null default 'maxim_angkas' check (return_method in ('maxim_angkas', 'personal_casuntingan')),
  social_facebook text not null default '',
  social_instagram text not null default '',
  social_tiktok text not null default '',
  renting_for text[] not null default '{}',
  other_occasion text not null default '',
  allow_ig_share boolean not null default false,
  id_only_url text not null default '',
  selfie_with_id_url text not null default '',
  signature_url text not null default '',
  agreed_terms boolean not null default false,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Manually Blocked Dates Table
create table if not exists public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  camera_id uuid not null references public.cameras(id) on delete cascade,
  blocked_date text not null,
  reason text not null default 'Unavailable',
  created_at timestamptz not null default now(),
  unique(camera_id, blocked_date)
);

-- 5. Admins Table (matches Figma Login: Name + Email Address)
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 6. Indexes
create index if not exists idx_bookings_camera_id on public.bookings(camera_id);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_blocked_dates_camera_id on public.blocked_dates(camera_id);

-- 7. Grants & Row Level Security (RLS)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.cameras to anon, authenticated, service_role;
grant select, insert, update, delete on public.bookings to anon, authenticated, service_role;
grant select, insert, update, delete on public.blocked_dates to anon, authenticated, service_role;
grant select, insert, update, delete on public.admins to anon, authenticated, service_role;

alter table public.cameras enable row level security;
alter table public.bookings enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.admins enable row level security;

-- Drop existing policies first so this script can be re-run safely
drop policy if exists "Public can view active cameras" on public.cameras;
drop policy if exists "Public can view blocked dates" on public.blocked_dates;
drop policy if exists "Public can create bookings" on public.bookings;
drop policy if exists "Public can read bookings" on public.bookings;
drop policy if exists "Allow all camera mutations for app" on public.cameras;
drop policy if exists "Allow all booking mutations for app" on public.bookings;
drop policy if exists "Allow all blocked_dates mutations for app" on public.blocked_dates;
drop policy if exists "Allow admin lookup" on public.admins;

-- Public read access for active cameras & blocked dates
create policy "Public can view active cameras"
  on public.cameras for select using (true);

create policy "Public can view blocked dates"
  on public.blocked_dates for select using (true);

-- Public can create bookings & read booked dates
create policy "Public can create bookings"
  on public.bookings for insert with check (true);

create policy "Public can read bookings"
  on public.bookings for select using (true);

-- App mutations (works with publishable key or secret/service_role key)
create policy "Allow all camera mutations for app"
  on public.cameras for all using (true) with check (true);

create policy "Allow all booking mutations for app"
  on public.bookings for all using (true) with check (true);

create policy "Allow all blocked_dates mutations for app"
  on public.blocked_dates for all using (true) with check (true);

create policy "Allow admin lookup"
  on public.admins for select using (true);

-- 8. Storage Bucket for Renter IDs, Selfies, Signatures, and Camera Images
insert into storage.buckets (id, name, public)
values ('rental-uploads', 'rental-uploads', true)
on conflict (id) do nothing;

drop policy if exists "Public can read rental uploads" on storage.objects;
drop policy if exists "Anyone can upload rental documents" on storage.objects;
drop policy if exists "Anyone can update/delete rental uploads" on storage.objects;

create policy "Public can read rental uploads"
  on storage.objects for select
  using (bucket_id = 'rental-uploads');

create policy "Anyone can upload rental documents"
  on storage.objects for insert
  with check (bucket_id = 'rental-uploads');

create policy "Anyone can update/delete rental uploads"
  on storage.objects for delete
  using (bucket_id = 'rental-uploads');

-- 9. Seed Default Cameras (exact match to Figma design)
insert into public.cameras (slug, name, description, image_url, badges, price_1_2_days, price_3_4_days, price_custom_days, layout_slot, is_active, sort_order)
values
  (
    'g7x-mark-iii',
    'G7X - Mark III',
    'Its compact, premium design makes it perfect for Instagram, TikTok, travel, lifestyle content, and timeless memories.',
    '/equipment-mock/canon_g7x_top.png',
    '[{"label": "Personal Favorite", "variant": "soft"}]'::jsonb,
    500, 470, 450,
    'featured', true, 1
  ),
  (
    'osmo-pocket-4',
    'OSMO Pocket 4',
    'Ultra-portable 4K/240fps gimbal camera',
    '/equipment-mock/dji-osmo-pocket-4-front.png',
    '[{"label": "NEW", "variant": "hot"}, {"label": "FULL SET", "variant": "dark-dot"}]'::jsonb,
    550, 500, 470,
    'left', true, 2
  ),
  (
    'fz55-pixpro',
    'FZ55 - PIXPRO',
    'One-touch HD video, 28mm wide-angle lens and a host of features and shooting modes',
    '/equipment-mock/kodak-fz55-pixpro-front.png',
    '[{"label": "Classic", "variant": "soft"}]'::jsonb,
    350, 320, 300,
    'right', true, 3
  )
on conflict (slug) do nothing;

-- 10. Seed Default Admin Account
insert into public.admins (name, email)
values ('Seepia Admin', 'admin@seepia.com')
on conflict (email) do nothing;
