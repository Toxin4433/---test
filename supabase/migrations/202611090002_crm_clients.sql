-- CRM client directory for the manager workspace.
-- Apply ONLY to the separate TEST Supabase project.

create extension if not exists pgcrypto;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_name text not null default '',
  contact_name text not null default '',
  phone text not null default '',
  email text not null default '',
  inn text not null default '',
  address text not null default '',
  product_interest text not null default '',
  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep this migration safe to re-run and compatible with a pre-existing
-- clients table from earlier test iterations.
alter table public.clients add column if not exists company_name text not null default '';
alter table public.clients add column if not exists contact_name text not null default '';
alter table public.clients add column if not exists phone text not null default '';
alter table public.clients add column if not exists email text not null default '';
alter table public.clients add column if not exists inn text not null default '';
alter table public.clients add column if not exists address text not null default '';
alter table public.clients add column if not exists product_interest text not null default '';
alter table public.clients add column if not exists comment text not null default '';
alter table public.clients add column if not exists created_at timestamptz not null default now();
alter table public.clients add column if not exists updated_at timestamptz not null default now();

create index if not exists clients_company_name_idx on public.clients (lower(company_name));
create index if not exists clients_inn_idx on public.clients (inn) where inn <> '';

alter table public.clients enable row level security;

revoke all on table public.clients from public, anon, authenticated;
grant select, insert, update on table public.clients to authenticated;

drop policy if exists clients_staff_read on public.clients;
create policy clients_staff_read on public.clients
  for select to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_active = true
        and p.role in ('admin', 'manager')
    )
  );

drop policy if exists clients_staff_insert on public.clients;
create policy clients_staff_insert on public.clients
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_active = true
        and p.role in ('admin', 'manager')
    )
  );

drop policy if exists clients_staff_update on public.clients;
create policy clients_staff_update on public.clients
  for update to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_active = true
        and p.role in ('admin', 'manager')
    )
  )
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.is_active = true
        and p.role in ('admin', 'manager')
    )
  );
