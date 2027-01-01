-- Assignment 6. Run this entire file in the development project's SQL Editor.
-- The test rows are rolled back. Generated identity numbers may still advance.
begin;

do $checks$
declare
  test_category_id bigint;
  test_product_id bigint;
  test_name text := 'CampusStore A6 check ' || pg_current_xact_id()::text;
  test_image text := 'https://example.org/a6-test.jpg';
begin
  insert into public.category (name, image)
  values (test_name, test_image)
  returning id into test_category_id;

  insert into public.products (category_id, name, image, quantity, price)
  values (test_category_id, 'Sample notebook', test_image, '1 book', 0)
  returning id into test_product_id;

  if test_product_id is null or not exists (
    select 1 from public.category where id = test_category_id and created_at is not null
  ) then
    raise exception 'Expected generated IDs and a category timestamp';
  end if;

  begin
    insert into public.category (name, image) values (test_name, test_image);
    raise exception 'Duplicate category name accepted';
  exception when unique_violation then
    null;
  end;

  begin
    update public.products set quantity = null where id = test_product_id;
    raise exception 'Null quantity accepted';
  exception when not_null_violation then
    null;
  end;

  begin
    update public.products set price = -1 where id = test_product_id;
    raise exception 'Negative price accepted';
  exception when check_violation then
    null;
  end;

  begin
    update public.products set category_id = -1 where id = test_product_id;
    raise exception 'Unknown category accepted';
  exception when foreign_key_violation then
    null;
  end;

  begin
    delete from public.category where id = test_category_id;
    raise exception 'Referenced category deletion allowed';
  exception when foreign_key_violation then
    null;
  end;
end;
$checks$;

rollback;

-- Inspect the actual table definitions after the test rows have been rolled back.
select t.tablename,
       c.identity_generation as id_generation,
       exists (
         select 1 from information_schema.table_constraints k
         join information_schema.key_column_usage u
           using (constraint_catalog, constraint_schema, constraint_name, table_schema, table_name)
         where k.table_schema = t.schemaname and k.table_name = t.tablename
           and k.constraint_type = 'PRIMARY KEY' and u.column_name = 'id'
       ) as id_is_primary_key,
       (select count(*) from information_schema.columns required
        where required.table_schema = t.schemaname and required.table_name = t.tablename
          and required.is_nullable = 'NO') as required_columns,
       t.rowsecurity as rls_enabled,
       (select count(*) from information_schema.table_privileges g
        where g.table_schema = t.schemaname and g.table_name = t.tablename
          and g.grantee in ('PUBLIC', 'anon', 'authenticated')) as client_grants,
       (select count(*) from pg_policies p
        where p.schemaname = t.schemaname and p.tablename = t.tablename) as policies
from pg_tables t
join information_schema.columns c
  on c.table_schema = t.schemaname and c.table_name = t.tablename and c.column_name = 'id'
where t.schemaname = 'public' and t.tablename in ('category', 'products')
order by t.tablename;
