-- A8. Run these checks separately in SQL Editor before and after permissions.sql.
-- Each role should have schema usage, RLS and SELECT, with all writes false.
select r.role_name, t.tablename, t.rowsecurity as rls_enabled,
       has_schema_privilege(r.role_name, 'public', 'USAGE') as schema_usage,
       has_table_privilege(r.role_name, c.oid, 'SELECT') as can_select,
       has_any_column_privilege(r.role_name, c.oid, 'INSERT') as can_insert,
       has_any_column_privilege(r.role_name, c.oid, 'UPDATE') as can_update,
       has_table_privilege(r.role_name, c.oid, 'DELETE') as can_delete,
       has_table_privilege(r.role_name, c.oid, 'TRUNCATE') as can_truncate
from pg_tables t
join pg_class c on c.relname = t.tablename and c.relnamespace = 'public'::regnamespace
cross join (values ('anon'), ('authenticated')) r(role_name)
where t.schemaname = 'public' and t.tablename in ('category', 'products')
order by r.role_name, t.tablename;

-- Expect one SELECT policy for both roles on each table, and no write policies.
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;

-- Compare this price with the guest GET before and after the Postman PATCH.
select p.id, p.name, p.price
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Study Break Snacks' and p.name = 'Oat Cookies';
