-- One login for everybody: each account gets a role, "customer" or "admin", stored here.
-- How to use: run schema.sql first, then paste this whole file into the SQL Editor > Run (once).
-- "begin ... commit" means all of it is applied, or none of it if something fails.

begin;

-- ---------- One profile per account ----------

create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    role text not null default 'customer' check (role in ('customer', 'admin')),
    created_at timestamptz not null default now()
);

-- Signed-in users may read their own row and nothing else.
-- Nobody can write to this table from the app, so nobody can make themselves an admin.
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;

alter table public.profiles enable row level security;

create policy "Users can read only their own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

-- ---------- Every new account starts as a customer ----------

-- "security definer" lets this function write to profiles although the new user cannot.
-- It never looks at the sign-up's extra data (user metadata): users write that themselves,
-- so reading a role from it would let anyone register as an admin.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id) values (new.id);   -- role gets its default, 'customer'
    return new;
end;
$$;

-- Only the trigger below should run it.
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Accounts that already exist ----------
-- Everyone gets a profile; people in the old admins table become admins.

insert into public.profiles (id, role)
select u.id, case when a.user_id is null then 'customer' else 'admin' end
from auth.users as u
left join public.admins as a on a.user_id = u.id;

-- ---------- Adding categories and items now depends on the role ----------

drop policy "Admins can add categories" on public.categories;
drop policy "Admins can add items" on public.items;

create policy "Admins can add categories"
on public.categories for insert
to authenticated
with check (exists (
    select 1 from public.profiles as p
    where p.id = (select auth.uid()) and p.role = 'admin'
));

create policy "Admins can add items"
on public.items for insert
to authenticated
with check (exists (
    select 1 from public.profiles as p
    where p.id = (select auth.uid()) and p.role = 'admin'
));

-- Its rows were copied into profiles above.
drop table public.admins;

commit;

-- ---------- Make someone an admin ----------
-- 1. They register in the app first (or: Dashboard > Authentication > Users > Add user).
-- 2. Put their email (in lowercase) below, remove the leading "--", and run only these lines.
--    It should return one row with role = admin. No rows means no account has that email.
-- 3. If they are already signed in, they reload the page to get the new role.
--
-- update public.profiles as p
-- set role = 'admin'
-- from auth.users as u
-- where u.id = p.id and u.email = 'you@example.com'
-- returning u.email, p.role;
