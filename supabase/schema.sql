-- Database for the shop's admin-made categories and items.
-- How to use: Supabase dashboard > SQL Editor > New query > paste this whole file > Run (once).
-- "begin ... commit" means all of it is applied, or none of it if something fails.

begin;

-- ---------- Tables ----------

-- One row per category page. The id is the last part of the page's address: /items/cosmetics
create table public.categories (
    id text primary key
        check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
        -- These four pages are already built into the React app.
        check (id not in ('fashion', 'gadgets', 'home', 'sports')),
    title text not null check (btrim(title) <> ''),
    emoji text not null check (btrim(emoji) <> ''),
    blurb text not null check (btrim(blurb) <> ''),
    theme text not null default 'emerald'
        check (theme in ('emerald', 'fashion', 'gadgets', 'home', 'sports')),
    created_at timestamptz not null default now()
);

-- One row per item. Deleting a category deletes its items too (on delete cascade).
create table public.items (
    id bigint generated always as identity primary key,
    category_id text not null references public.categories (id) on delete cascade,
    -- No spaces at the start or end, so "Powder" and "Powder " cannot both exist.
    name text not null check (name <> '' and name = btrim(name)),
    description text not null check (btrim(description) <> ''),
    emoji text not null check (btrim(emoji) <> ''),
    price integer not null check (price > 0),   -- whole rupees
    created_at timestamptz not null default now()
);

-- The cart tells items apart by name, so a name may be used only once (ignoring capitals).
create unique index items_name_unique on public.items (lower(name));
create index items_category_id_idx on public.items (category_id);

-- Which login accounts are admins. Rows are added only from this SQL editor.
create table public.admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------- Grants: what each role may try to do ----------
-- anon = a visitor who is not signed in, authenticated = someone signed in with Supabase.
-- Start from nothing, then allow only what the app needs.

revoke all on table public.categories, public.items, public.admins from public, anon, authenticated;

grant select on table public.categories, public.items to anon, authenticated;
grant insert on table public.categories, public.items to authenticated;
grant select on table public.admins to authenticated;

-- ---------- Row Level Security: which rows they may touch ----------
-- With RLS on, everything is refused unless a policy below allows it.
-- There are no update or delete policies, so the app cannot change or remove rows.

alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.admins enable row level security;

create policy "Everyone can read categories"
on public.categories for select
to anon, authenticated
using (true);

create policy "Everyone can read items"
on public.items for select
to anon, authenticated
using (true);

create policy "Users can read only their own admin row"
on public.admins for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can add categories"
on public.categories for insert
to authenticated
with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

create policy "Admins can add items"
on public.items for insert
to authenticated
with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

commit;

-- ---------- Make someone an admin ----------
-- 1. Dashboard > Authentication > Users > Add user (email + password, tick "Auto Confirm User").
-- 2. Put that email (in lowercase) below, remove the leading "--", and run only these lines.
--    It should report 1 row. 0 rows means no user has that email.
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'you@example.com'
-- returning user_id;
