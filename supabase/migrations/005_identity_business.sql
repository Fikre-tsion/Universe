create table public.institutional_affiliations (
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,
  email text not null
    check (email ~* '^[^@[:space:]]+@([a-z0-9-]+[.])*aau[.]edu[.]et$'),
  status text not null default 'pending'
    check (status in ('pending','verified','expired'))
);
alter table public.institutional_affiliations enable row level security;
revoke all on public.institutional_affiliations from anon, authenticated;
grant select, delete on public.institutional_affiliations to authenticated;
grant insert (email) on public.institutional_affiliations to authenticated;
create policy "own affiliation" on public.institutional_affiliations
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

alter table public.listings
  add column student_discount int check (student_discount between 1 and 90),
  add column promoted boolean not null default false;
-- Owners can set a discount. Only moderators/admins set "promoted" (paid feature).
grant insert (student_discount), update (student_discount)
  on public.listings to authenticated;

create or replace function public.reset_approval() returns trigger
language plpgsql as $$
begin
  if (new.title, new.category, new.description, new.price_etb,
      new.location_label, new.student_discount)
     is distinct from
     (old.title, old.category, old.description, old.price_etb,
      old.location_label, old.student_discount)
  then
    new.approved := false;
    new.blocked := false;
    new.version := old.version + 1;
  end if;
  return new;
end $$;
