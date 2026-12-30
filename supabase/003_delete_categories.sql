-- Lets admins remove categories from the /admin page.
-- How to use: run schema.sql and 002_roles.sql first, then paste this whole file into the
-- SQL Editor > Run (once).

begin;

-- Signed-in users may try to delete a category...
grant delete on table public.categories to authenticated;

-- ...but only admins succeed. For anyone else the database deletes 0 rows, without an error.
create policy "Admins can delete categories"
on public.categories for delete
to authenticated
using (exists (
    select 1 from public.profiles as p
    where p.id = (select auth.uid()) and p.role = 'admin'
));

-- Nothing is needed for items: schema.sql says "on delete cascade", so the database itself
-- removes a category's items with it. Items still cannot be deleted one by one from the app.

commit;
