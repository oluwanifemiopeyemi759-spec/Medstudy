-- MedStudy Supabase foundation
-- Run in Supabase SQL Editor for project ntkghoijdqrxupzdkmys.
-- Stores a single private state document per authenticated student.
-- PDF binaries remain device-local; static course/question content stays in the app.

create table if not exists public.student_sync (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_sync enable row level security;

drop policy if exists "Students read own sync state" on public.student_sync;
create policy "Students read own sync state"
  on public.student_sync for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students insert own sync state" on public.student_sync;
create policy "Students insert own sync state"
  on public.student_sync for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Students update own sync state" on public.student_sync;
create policy "Students update own sync state"
  on public.student_sync for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.sign_in_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  signed_in_at timestamptz not null default now()
);

alter table public.sign_in_events enable row level security;

drop policy if exists "Students record own sign-ins" on public.sign_in_events;
create policy "Students record own sign-ins"
  on public.sign_in_events for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Students read own sign-ins" on public.sign_in_events;
create policy "Students read own sign-ins"
  on public.sign_in_events for select to authenticated
  using (auth.uid() = user_id);

create index if not exists sign_in_events_user_time_idx
  on public.sign_in_events (user_id, signed_in_at desc);

-- The app must never expose service_role credentials.
-- Registration totals are available in Supabase Dashboard > Authentication > Users.
-- Store download/install totals are provided by Google Play Console after publication.
