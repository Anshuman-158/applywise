-- 0001_initial_schema.sql
-- ApplyWise core PostgreSQL schema

create extension if not exists "pgcrypto";

-- Shared updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- User profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Resumes (raw text + cached structured analysis + private storage pointer)
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  file_name text,
  mime_type text,
  file_size integer,
  storage_path text,
  raw_text text not null,
  structured_data jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resumes_user_id on public.resumes(user_id);

create trigger on_resumes_updated
  before update on public.resumes
  for each row execute function public.handle_updated_at();

-- Extracted & structured jobs
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_url text not null,
  platform text not null,
  title text not null,
  company text not null,
  location text not null default 'Not specified',
  jd_text text not null,
  structured_job jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_jobs_user_url unique (user_id, job_url)
);

create index if not exists idx_jobs_user_id on public.jobs(user_id);

create trigger on_jobs_updated
  before update on public.jobs
  for each row execute function public.handle_updated_at();

-- Job application tracker & analysis snapshots
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  status text not null default 'saved'
    check (status in ('saved', 'applied', 'interview', 'offer', 'rejected')),
  match_score integer check (match_score >= 0 and match_score <= 100),
  score_breakdown jsonb,
  skill_gaps jsonb,
  optimizations jsonb,
  cover_letter text,
  deadline timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_applications_user_job unique (user_id, job_id)
);

create index if not exists idx_applications_user_status
  on public.applications(user_id, status);

create trigger on_applications_updated
  before update on public.applications
  for each row execute function public.handle_updated_at();

-- Contextual AI career chat messages
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_user_job
  on public.chat_messages(user_id, job_id, created_at);
