-- MigrantConnect GVMC - Supabase Postgres Schema & Storage Setup
-- Run this script in: Supabase Dashboard -> SQL Editor -> New query -> Run

-- 1. Tables
create table if not exists public.families (
  id text primary key,
  phone text unique,
  landlord_phone text,
  ward text,
  verification_status text not null default 'In Progress',
  landlord_verification_status text not null default 'Pending',
  head_of_family jsonb not null default '{}'::jsonb,
  rental_details jsonb not null default '{}'::jsonb,
  members jsonb not null default '[]'::jsonb,
  documents jsonb not null default '{}'::jsonb,
  applied_services jsonb not null default '[]'::jsonb,
  event_registrations jsonb not null default '[]'::jsonb,
  rental_history jsonb not null default '[]'::jsonb,
  role text not null default 'migrant',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.landlords (
  id text primary key,
  phone text not null unique,
  head_of_family jsonb not null default '{}'::jsonb,
  properties_list jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.officials (
  id text primary key,
  phone text not null unique,
  head_of_family jsonb not null default '{}'::jsonb,
  designation text not null default 'Official',
  created_at timestamptz not null default now()
);

create table if not exists public.otp_codes (
  phone text not null,
  role text not null default 'migrant',
  otp text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (phone, role)
);

-- 2. Indexes
create index if not exists idx_families_landlord_phone on public.families (landlord_phone);
create index if not exists idx_families_ward on public.families (ward);
create index if not exists idx_families_created_at on public.families (created_at desc);
create index if not exists idx_families_rental_history_gin on public.families using gin (rental_history);
create index if not exists idx_otp_codes_expires_at on public.otp_codes (expires_at);

-- 3. Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_families_updated_at on public.families;
create trigger trg_families_updated_at
  before update on public.families
  for each row execute function public.set_updated_at();

drop trigger if exists trg_landlords_updated_at on public.landlords;
create trigger trg_landlords_updated_at
  before update on public.landlords
  for each row execute function public.set_updated_at();

-- 4. Security: Enable RLS and deny direct Data API access from public roles.
-- Only the Express backend (using SUPABASE_SECRET_KEY) reads/writes these tables.
alter table public.families enable row level security;
alter table public.landlords enable row level security;
alter table public.officials enable row level security;
alter table public.otp_codes enable row level security;

revoke all on table public.families from anon, authenticated;
revoke all on table public.landlords from anon, authenticated;
revoke all on table public.officials from anon, authenticated;
revoke all on table public.otp_codes from anon, authenticated;

-- 5. Private Storage bucket for uploaded documents (Aadhaar, rental agreements, photos, property deeds)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'migrant-documents',
  'migrant-documents',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 6. Default demo Admin Official (change/remove in production as needed)
insert into public.officials (id, phone, head_of_family, designation)
values (
  'OFF987654',
  '9999999999',
  '{"name": "Admin Official", "phone": "9999999999"}'::jsonb,
  'Commissioner'
)
on conflict (id) do nothing;
