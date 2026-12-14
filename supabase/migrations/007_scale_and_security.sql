begin;

-- 1. Indexes
create extension if not exists pg_trgm with schema extensions;

create index if not exists idx_listings_owner on public.listings (owner_id);
create index if not exists idx_listings_feed
  on public.listings (promoted desc, created_at desc)
  where approved and not paused;
create index if not exists idx_listings_campus_category
  on public.listings (campus, category) where approved and not paused;
create index if not exists idx_reports_listing_status
  on public.reports (listing_id, status);
create index if not exists idx_opportunities_published_deadline
  on public.opportunities (published, deadline);
create index if not exists idx_listings_title_trgm
  on public.listings using gin (title gin_trgm_ops);

-- 2. Evaluate the moderator check once per query
drop policy if exists "read own or moderator" on public.reports;
create policy "read own or moderator" on public.reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.is_moderator()));

drop policy if exists "read own or moderator" on public.opportunity_reports;
create policy "read own or moderator" on public.opportunity_reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.is_moderator()));

drop policy if exists "moderators read listings" on public.listings;
create policy "moderators read listings" on public.listings
  for select to authenticated using ((select public.is_moderator()));

drop policy if exists "moderators read businesses" on public.businesses;
create policy "moderators read businesses" on public.businesses
  for select to authenticated using ((select public.is_moderator()));

drop policy if exists "moderators read all" on public.opportunities;
create policy "moderators read all" on public.opportunities
  for select to authenticated using ((select public.is_moderator()));

drop policy if exists "moderators publish" on public.opportunities;
create policy "moderators publish" on public.opportunities
  for insert to authenticated with check ((select public.is_moderator()));

-- 3. Universities and campuses
create table if not exists public.universities (
  id text primary key,
  name text not null,
  email_domain text not null unique check (email_domain = lower(email_domain))
);
create table if not exists public.campuses (
  id text primary key,
  university_id text not null
    references public.universities (id) on delete cascade,
  name text not null
);

alter table public.universities enable row level security;
alter table public.campuses enable row level security;
revoke all on public.universities, public.campuses from anon, authenticated;
grant select on public.universities, public.campuses to anon, authenticated;

drop policy if exists "public read" on public.universities;
create policy "public read" on public.universities
  for select to anon, authenticated using (true);
drop policy if exists "public read" on public.campuses;
create policy "public read" on public.campuses
  for select to anon, authenticated using (true);

insert into public.universities (id, name, email_domain)
values ('aau', 'Addis Ababa University', 'aau.edu.et')
on conflict (id) do nothing;

insert into public.campuses (id, university_id, name)
values ('4 Kilo','aau','4 Kilo'), ('5 Kilo','aau','5 Kilo'),
       ('6 Kilo','aau','6 Kilo'), ('FBE','aau','FBE')
on conflict (id) do nothing;

alter table public.listings
  drop constraint if exists listings_campus_check,
  drop constraint if exists listings_campus_fkey,
  add constraint listings_campus_fkey
    foreign key (campus) references public.campuses (id);

create or replace function public.validate_affiliation_email()
returns trigger language plpgsql set search_path = '' as $$
declare
  domain text := lower(split_part(new.email, '@', 2));
begin
  if new.email !~* '^[^@[:space:]]+@([a-z0-9-]+[.])+[a-z]+$'
     or not exists (
       select 1 from public.universities u
       where domain = u.email_domain
          or right(domain, length(u.email_domain) + 1) = '.' || u.email_domain
     )
  then
    raise exception 'email domain is not a registered university'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;

drop trigger if exists affiliations_validate_email
  on public.institutional_affiliations;
create trigger affiliations_validate_email
  before insert or update of email on public.institutional_affiliations
  for each row execute function public.validate_affiliation_email();

alter table public.institutional_affiliations
  drop constraint if exists institutional_affiliations_email_check;

commit;
