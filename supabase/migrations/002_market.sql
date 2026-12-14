create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  contact text not null check (char_length(contact) between 3 and 100),
  unique (id, owner_id)
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  owner_id uuid not null default auth.uid(),
  foreign key (business_id, owner_id)
    references public.businesses (id, owner_id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  category text not null check (category in
    ('Food','Books & Supplies','Electronics','Services','Other')),
  description text not null check (char_length(description) between 10 and 1000),
  price_etb numeric(12,2) check (price_etb >= 0),
  location_label text not null check (char_length(location_label) between 2 and 80),
  paused boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.reset_approval() returns trigger
language plpgsql as $$
begin
  if (new.title, new.category, new.description, new.price_etb, new.location_label)
     is distinct from
     (old.title, old.category, old.description, old.price_etb, old.location_label)
  then new.approved := false;
  end if;
  return new;
end $$;

create trigger listings_reset_approval before update on public.listings
  for each row execute function public.reset_approval();

alter table public.businesses enable row level security;
alter table public.listings enable row level security;

revoke all on public.businesses, public.listings from anon, authenticated;
grant select on public.businesses, public.listings to anon, authenticated;
grant insert (name, contact) on public.businesses to authenticated;
grant insert (business_id, title, category, description, price_etb, location_label)
  on public.listings to authenticated;
grant update (title, category, description, price_etb, location_label, paused)
  on public.listings to authenticated;

create policy "public or own listings" on public.listings for select
  using ((approved and not paused) or owner_id = (select auth.uid()));
create policy "insert own listings" on public.listings for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "update own listings" on public.listings for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "public or own business" on public.businesses for select
  using (
    owner_id = (select auth.uid())
    or exists (
      select 1 from public.listings l
      where l.business_id = public.businesses.id and l.approved and not l.paused
    )
  );
create policy "insert own business" on public.businesses for insert to authenticated
  with check (owner_id = (select auth.uid()));
