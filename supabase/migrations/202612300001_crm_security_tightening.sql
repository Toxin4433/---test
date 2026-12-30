-- Tighten test CRM database permissions and remove policy dependency on current_app_role().
-- Safe for the dedicated novaya-realnost-test project only.

-- Client directory: only signed-in app users with an active staff profile may access rows.
revoke all on table public.clients from public, anon;
grant select, insert, update on table public.clients to authenticated;

drop policy if exists "Staff can view clients" on public.clients;
drop policy if exists "Staff can add clients" on public.clients;
drop policy if exists "Staff can update clients" on public.clients;
drop policy if exists clients_staff_read on public.clients;
drop policy if exists clients_staff_insert on public.clients;
drop policy if exists clients_staff_update on public.clients;

create policy clients_staff_read
on public.clients for select to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role in ('admin', 'manager')
  )
);

create policy clients_staff_insert
on public.clients for insert to authenticated
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role in ('admin', 'manager')
  )
);

create policy clients_staff_update
on public.clients for update to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role in ('admin', 'manager')
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
      and p.role in ('admin', 'manager')
  )
);

-- Avoid per-row evaluation of auth.uid() in the self-profile policy.
drop policy if exists profiles_read_self on public.profiles;
create policy profiles_read_self
on public.profiles for select to authenticated
using (id = (select auth.uid()));

-- These functions are used only by triggers or by other SECURITY DEFINER RPCs.
-- They do not need to be callable directly through the public Data API.
revoke all on function public.current_app_role() from public, anon, authenticated;
revoke all on function public.set_order_number() from public, anon, authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
