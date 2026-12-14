alter table public.listings
  add column blocked boolean not null default false,
  add column version int not null default 1;

create or replace function public.reset_approval() returns trigger
language plpgsql as $$
begin
  if (new.title, new.category, new.description, new.price_etb, new.location_label)
     is distinct from
     (old.title, old.category, old.description, old.price_etb, old.location_label)
  then
    new.approved := false;
    new.blocked := false;
    new.version := old.version + 1;
  end if;
  return new;
end $$;

create table public.moderators (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  reason text not null check (reason in
    ('Scam or fraud','Misleading','Prohibited item','Other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open'
    check (status in ('open','dismissed','actioned')),
  created_at timestamptz not null default now()
);
create unique index one_open_report
  on public.reports (reporter_id, listing_id) where status = 'open';

create table public.moderation_actions (
  id bigint generated always as identity primary key,
  moderator_id uuid not null,
  listing_id uuid not null,
  action text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.moderators enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;

revoke all on public.moderators, public.reports, public.moderation_actions
  from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (listing_id, reason, details) on public.reports to authenticated;

create function public.is_moderator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.moderators where user_id = (select auth.uid())
  );
$$;

create function public.moderate(
  p_listing uuid, p_version int, p_action text, p_reason text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then raise exception 'forbidden'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'reason required';
  end if;
  if p_action is null or p_action not in ('approve','hide','dismiss') then
    raise exception 'bad action';
  end if;

  if p_action = 'approve' then
    update public.listings set approved = true, blocked = false
      where id = p_listing and version = p_version;
    if not found then raise exception 'listing changed'; end if;
  elsif p_action = 'hide' then
    update public.listings set approved = false, blocked = true
      where id = p_listing;
    if not found then raise exception 'listing missing'; end if;
  end if;

  update public.reports
    set status = case when p_action = 'hide' then 'actioned' else 'dismissed' end
    where listing_id = p_listing and status = 'open';

  insert into public.moderation_actions (moderator_id, listing_id, action, reason)
    values (auth.uid(), p_listing, p_action, trim(p_reason));
end $$;

revoke execute on function public.is_moderator() from public, anon;
revoke execute on function public.moderate(uuid, int, text, text) from public, anon;
grant execute on function public.is_moderator() to authenticated;
grant execute on function public.moderate(uuid, int, text, text) to authenticated;

create policy "insert own report" on public.reports for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and exists (
      select 1 from public.listings l
      where l.id = listing_id and l.approved and not l.paused
    )
  );
create policy "read own or moderator" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());
create policy "moderators read listings" on public.listings
  for select to authenticated using (public.is_moderator());
create policy "moderators read businesses" on public.businesses
  for select to authenticated using (public.is_moderator());
