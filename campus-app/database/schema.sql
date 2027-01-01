-- Assignment 6. Run once in the SQL Editor of a fresh CampusStore development project.
begin;

create table public.category (
  id bigint generated always as identity primary key,
  name text not null unique,
  image text not null check (image ~ '^https?://[^[:space:]]+$'),
  created_at timestamptz not null default now()
);

create table public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.category (id) on delete restrict,
  name text not null,
  image text not null check (image ~ '^https?://[^[:space:]]+$'),
  quantity text not null,
  price numeric(10, 2) not null
    constraint products_price_nonnegative check (price >= 0 and price <> 'NaN'::numeric)
);

alter table public.category enable row level security;
alter table public.products enable row level security;

-- Client access begins in Assignment 8. Remove any inherited project defaults.
revoke all privileges on table public.category, public.products from public, anon, authenticated;
revoke all privileges on sequence public.category_id_seq, public.products_id_seq
  from public, anon, authenticated;

commit;
