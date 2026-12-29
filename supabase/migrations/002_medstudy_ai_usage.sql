-- MedStudy AI usage guard: records only account ID, action and timestamp.
-- Apply once in Supabase SQL Editor after 001_medstudy_student_sync.sql.
create table if not exists public.ai_usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('tutor', 'flashcards', 'cbt')),
  created_at timestamptz not null default now()
);

alter table public.ai_usage_events enable row level security;

drop policy if exists "Students read own AI usage events" on public.ai_usage_events;
create policy "Students read own AI usage events"
  on public.ai_usage_events for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students insert own AI usage events" on public.ai_usage_events;
create policy "Students insert own AI usage events"
  on public.ai_usage_events for insert to authenticated
  with check (auth.uid() = user_id);

create index if not exists ai_usage_events_user_time_idx
  on public.ai_usage_events (user_id, created_at desc);

-- The server enforces a rolling limit of 20 AI requests per account per 24 hours.
-- Do not add request text, PDF text or passwords to this table.
