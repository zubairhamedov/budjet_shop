create table products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  description text default '',
  price int not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  image_url text
);
create table admins (user_id uuid primary key references auth.users(id));
alter table products enable row level security;
alter table admins enable row level security;
grant select on products to anon, authenticated;
grant insert, update, delete on products to authenticated;
grant select on admins to authenticated;

create policy "self" on admins for select to authenticated using (user_id = auth.uid());
create policy "read" on products for select using (true);
create policy "admin write" on products for all to authenticated
  using (exists (select 1 from admins where user_id = auth.uid()))
  with check (exists (select 1 from admins where user_id = auth.uid()));

insert into storage.buckets (id, name, public) values ('products','products',true);
create policy "admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and exists (select 1 from public.admins where user_id = auth.uid()));
