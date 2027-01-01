-- A8. Inspect existing grants and policies with verify-permissions.sql first.
-- Only public catalogue data lives in these two tables.
begin;

alter table public.category enable row level security;
alter table public.products enable row level security;

revoke all privileges on public.category, public.products from public, anon, authenticated;
grant select on public.category, public.products to anon, authenticated;

-- Replace only the two policies owned by this assignment on a repeat run.
drop policy if exists campusstore_read_categories on public.category;
create policy campusstore_read_categories on public.category
  for select to anon, authenticated using (true);

drop policy if exists campusstore_read_products on public.products;
create policy campusstore_read_products on public.products
  for select to anon, authenticated using (true);

commit;
