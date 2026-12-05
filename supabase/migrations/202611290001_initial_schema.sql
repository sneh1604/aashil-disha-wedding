create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  uploader_name text,
  wish text,
  original_name text,
  mime_type text,
  byte_size bigint,
  width integer,
  height integer,
  preview_key text not null,
  preview_url text not null,
  drive_file_id text,
  drive_folder_id text,
  status text not null default 'published' check (status in ('published','hidden','deleted')),
  reaction_count integer not null default 0,
  upload_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.photo_reactions (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  reaction text not null default 'heart',
  device_hash text,
  created_at timestamptz not null default now(),
  unique (photo_id, device_hash)
);

create table if not exists public.photo_reports (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  reason text,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.upload_batches (
  id uuid primary key default gen_random_uuid(),
  upload_id text unique not null,
  uploader_name text,
  event_id uuid references public.events(id) on delete set null,
  wish text,
  status text not null default 'processing',
  created_at timestamptz not null default now()
);

create index if not exists photos_published_created_idx on public.photos(status, created_at desc);
create index if not exists photos_event_created_idx on public.photos(event_id, created_at desc);
create index if not exists photo_reports_resolved_idx on public.photo_reports(resolved, created_at desc);

insert into public.events (slug, name, sort_order) values
  ('all','All',0),
  ('haldi','Haldi',10),
  ('mehendi','Mehendi',20),
  ('sangeet','Sangeet',30),
  ('wedding','Wedding',40),
  ('reception','Reception',50)
  on conflict (slug) do nothing;

alter table public.events enable row level security;
alter table public.photos enable row level security;
alter table public.photo_reactions enable row level security;
alter table public.photo_reports enable row level security;

drop policy if exists "published photos are public" on public.photos;
drop policy if exists "events are public" on public.events;
drop policy if exists "published reaction reads are public" on public.photo_reactions;

create policy "published photos are public" on public.photos
  for select using (status = 'published');

create policy "events are public" on public.events
  for select using (true);

create policy "published reaction reads are public" on public.photo_reactions
  for select using (true);
