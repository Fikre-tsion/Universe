begin;

create table public.offer_redemptions (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now(),
  unique (listing_id, user_id)
);

alter table public.offer_redemptions enable row level security;
revoke all on public.offer_redemptions from anon, authenticated;
grant select on public.offer_redemptions to authenticated;

create policy "read own claims" on public.offer_redemptions
  for select to authenticated using (user_id = (select auth.uid()));

-- Claiming goes through this function: no direct insert grant, so codes
-- cannot be forged and unavailable offers cannot be claimed.
create function public.claim_offer(p_listing uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_campus text;
  v_prefix text;
  v_code text;
  v_existing text;
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if v_user is null then raise exception 'sign in required'; end if;

  select code into v_existing from public.offer_redemptions
    where listing_id = p_listing and user_id = v_user;
  if found then return v_existing; end if;

  select campus into v_campus from public.listings
    where id = p_listing
      and approved and not paused and not blocked
      and student_discount is not null
      and owner_id <> v_user;
  if not found then raise exception 'offer unavailable'; end if;

  v_prefix := case v_campus
    when '4 Kilo' then '4K'
    when '5 Kilo' then '5K'
    when '6 Kilo' then '6K'
    when 'FBE' then 'FBE'
    else 'ALL'
  end;

  for i in 1..5 loop
    v_code := 'UNI-' || v_prefix || '-' || (
      select string_agg(substr(v_alphabet, 1 + floor(random() * 32)::int, 1), '')
      from generate_series(1, 4)
    );
    begin
      insert into public.offer_redemptions (listing_id, user_id, code)
        values (p_listing, v_user, v_code);
      return v_code;
    exception when unique_violation then
      select code into v_existing from public.offer_redemptions
        where listing_id = p_listing and user_id = v_user;
      if found then return v_existing; end if;
    end;
  end loop;

  raise exception 'could not generate code';
end $$;

-- Sellers see counts for their own listings, never who claimed.
create function public.my_listing_claim_counts()
returns table (listing_id uuid, claims bigint)
language sql stable security definer set search_path = '' as $$
  select l.id, count(r.id)
  from public.listings l
  left join public.offer_redemptions r on r.listing_id = l.id
  where l.owner_id = (select auth.uid())
  group by l.id;
$$;

-- Deleting the auth user cascades to profile, affiliation, business,
-- listings, claims, reports and saved items.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in required'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.claim_offer(uuid) from public, anon;
revoke execute on function public.my_listing_claim_counts() from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.claim_offer(uuid) to authenticated;
grant execute on function public.my_listing_claim_counts() to authenticated;
grant execute on function public.delete_my_account() to authenticated;

commit;
