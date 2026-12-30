-- Private per-student PDF backup for MedStudy.
-- Apply after migrations 001 and 002 in Supabase SQL Editor.
-- Each student's objects are isolated under their own auth UUID folder.

create table if not exists public.student_pdf_files (
  user_id uuid not null references auth.users(id) on delete cascade,
  file_id text not null,
  file_name text not null,
  course text not null default '',
  size_bytes bigint not null default 0,
  storage_path text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, file_id),
  unique (storage_path)
);

alter table public.student_pdf_files enable row level security;

drop policy if exists "Students read own PDF metadata" on public.student_pdf_files;
create policy "Students read own PDF metadata"
  on public.student_pdf_files for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students add own PDF metadata" on public.student_pdf_files;
create policy "Students add own PDF metadata"
  on public.student_pdf_files for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Students delete own PDF metadata" on public.student_pdf_files;
create policy "Students delete own PDF metadata"
  on public.student_pdf_files for delete to authenticated
  using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medstudy-pdfs', 'medstudy-pdfs', false, 52428800, array['application/pdf'])
on conflict (id) do update
set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

drop policy if exists "Students read own PDF objects" on storage.objects;
create policy "Students read own PDF objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'medstudy-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Students upload own PDF objects" on storage.objects;
create policy "Students upload own PDF objects"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'medstudy-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Students delete own PDF objects" on storage.objects;
create policy "Students delete own PDF objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'medstudy-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);
