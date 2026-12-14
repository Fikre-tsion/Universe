alter table public.listings
  add column campus text check (campus in ('4 Kilo','5 Kilo','6 Kilo','FBE')),
  add column image_url text
    check (image_url like 'https://%' and char_length(image_url) <= 500);
update public.listings set campus = location_label
  where location_label in ('4 Kilo','5 Kilo','6 Kilo','FBE');

create or replace function public.reset_approval() returns trigger
language plpgsql as $$
begin
  if (new.title, new.category, new.description, new.price_etb, new.location_label,
      new.student_discount, new.campus, new.image_url)
     is distinct from
     (old.title, old.category, old.description, old.price_etb, old.location_label,
      old.student_discount, old.campus, old.image_url)
  then
    new.approved := false;
    new.blocked := false;
    new.version := old.version + 1;
  end if;
  return new;
end $$;
grant insert (campus, image_url), update (campus, image_url)
  on public.listings to authenticated;

-- Sellers can delete, but not hidden or reported offers.
create function public.has_open_report(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reports r
    join public.listings l on l.id = r.listing_id
    where l.id = p and l.owner_id = auth.uid() and r.status = 'open');
$$;
revoke execute on function public.has_open_report(uuid) from public, anon;
grant execute on function public.has_open_report(uuid) to authenticated;
grant delete on public.listings to authenticated;
create policy "delete own listings" on public.listings for delete to authenticated
  using (owner_id = (select auth.uid()) and not blocked
    and not public.has_open_report(id));

create table public.saved_opportunities (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  opportunity_id uuid not null
    references public.opportunities (id) on delete cascade,
  primary key (user_id, opportunity_id)
);
alter table public.saved_opportunities enable row level security;
revoke all on public.saved_opportunities from anon, authenticated;
grant select, delete on public.saved_opportunities to authenticated;
grant insert (opportunity_id) on public.saved_opportunities to authenticated;
create policy "own saves" on public.saved_opportunities for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant insert (title, type, provider, summary, eligibility, deadline, mode,
  location, faculties, apply_url, published)
  on public.opportunities to authenticated;
create policy "moderators publish" on public.opportunities
  for insert to authenticated with check (public.is_moderator());

create function public.log_publish() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    insert into public.moderation_actions
      (moderator_id, opportunity_id, action, reason)
    values (auth.uid(), new.id, 'create', 'Created in app');
  end if;
  return new;
end $$;
create trigger opportunities_log after insert on public.opportunities
  for each row execute function public.log_publish();
