create extension if not exists pgcrypto;

create table if not exists public.task_applications (
  id uuid primary key default gen_random_uuid(),
  task_title text not null,
  applicant_name text not null,
  applicant_email text not null,
  message text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  reference text,
  status text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.task_applications enable row level security;
alter table public.payment_events enable row level security;

-- No public policies: inserts are performed by the trusted server using the
-- Supabase service-role secret. Never expose that secret in browser code.
