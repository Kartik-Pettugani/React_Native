-- A7. Run each numbered exercise separately in Supabase SQL Editor.

-- 1a. All categories.
select id, name, image, created_at
from public.category
order by name;

-- 1b. All products.
select id, category_id, name, quantity, price, image
from public.products
order by name, id;

-- 2. Products in one category, using its generated ID.
select id, name, quantity, price
from public.products
where category_id = (select id from public.category where name = 'Study Break Snacks')
order by name;

-- 3. Partial name match, ignoring case.
select id, name, price
from public.products
where name ilike '%pEn%'
order by name;

-- 4a. Products strictly below Rs 100.
select id, name, price
from public.products
where price < 100
order by price asc, name;

-- 4b. Entire catalogue, cheapest first.
select id, name, price
from public.products
order by price asc, name;

-- 5. Show the category of each product.
select p.id, p.name as product, c.name as category, p.quantity, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- 6. Count product IDs so an empty category contributes zero.
select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.name;

-- 7a. Replace only the original Oat Cookies placeholder.
-- The scalar lookup fails safely if more than one product matches.
update public.products
set image = 'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/oat-cookies.jpg'
where id = (
  select p.id
  from public.products p
  join public.category c on c.id = p.category_id
  where c.name = 'Study Break Snacks' and p.name = 'Oat Cookies'
)
and image = 'https://placehold.co/600x600/F5F1E7/173D32.png?text=Oat+Cookies'
returning id, name, image;

-- 7b. Read the saved image even when a repeat UPDATE changed zero rows.
select p.id, p.name, p.image
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Study Break Snacks' and p.name = 'Oat Cookies';
