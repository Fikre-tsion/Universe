create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 150),
  type text not null check (type in
    ('scholarship','internship','competition','training','event')),
  provider text not null,
  provider_reviewed boolean not null default false,
  summary text not null,
  eligibility text not null,
  deadline date not null,
  mode text not null check (mode in ('onsite','online','hybrid')),
  location text not null,
  faculties text[] not null default '{"All faculties"}' check (
    cardinality(faculties) > 0 and faculties <@ array['All faculties',
    'Engineering','Natural Sciences','Business & Economics','Social Sciences']),
  apply_url text not null check (apply_url like 'https://%'),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.opportunity_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  opportunity_id uuid not null
    references public.opportunities (id) on delete cascade,
  reason text not null check (reason in
    ('Scam or fraud','Misleading','Prohibited item','Other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open'
    check (status in ('open','dismissed','actioned')),
  created_at timestamptz not null default now()
);
create unique index one_open_opportunity_report
  on public.opportunity_reports (reporter_id, opportunity_id)
  where status = 'open';

alter table public.moderation_actions
  alter column listing_id drop not null,
  add column opportunity_id uuid;

alter table public.opportunities enable row level security;
alter table public.opportunity_reports enable row level security;

revoke all on public.opportunities, public.opportunity_reports
  from anon, authenticated;
grant select on public.opportunities to anon, authenticated;
grant select on public.opportunity_reports to authenticated;
grant insert (opportunity_id, reason, details)
  on public.opportunity_reports to authenticated;

create policy "read published" on public.opportunities for select
  using (published);
create policy "moderators read all" on public.opportunities
  for select to authenticated using (public.is_moderator());
create policy "insert own report" on public.opportunity_reports
  for insert to authenticated with check (
    reporter_id = (select auth.uid())
    and exists (select 1 from public.opportunities o
      where o.id = opportunity_id and o.published)
  );
create policy "read own or moderator" on public.opportunity_reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());

create function public.moderate_opportunity(
  p_id uuid, p_action text, p_reason text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then raise exception 'forbidden'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'reason required';
  end if;
  if p_action is null or p_action not in ('publish','hide','dismiss') then
    raise exception 'bad action';
  end if;

  if p_action <> 'dismiss' then
    update public.opportunities set published = (p_action = 'publish')
      where id = p_id;
    if not found then raise exception 'missing'; end if;
  end if;

  update public.opportunity_reports
    set status = case when p_action = 'hide' then 'actioned' else 'dismissed' end
    where opportunity_id = p_id and status = 'open';

  insert into public.moderation_actions (moderator_id, opportunity_id, action, reason)
    values (auth.uid(), p_id, p_action, trim(p_reason));
end $$;

revoke execute on function public.moderate_opportunity(uuid, text, text)
  from public, anon;
grant execute on function public.moderate_opportunity(uuid, text, text)
  to authenticated;

insert into public.opportunities
  (title, type, provider, summary, eligibility, deadline, mode, location, apply_url)
values
  ('Sample Career Fair', 'event', 'Sample Student Union',
   'Fictional listing for testing.', 'All students.', '2027-03-05',
   'onsite', 'Campus hall', 'https://example.com/apply');
