begin;

create extension if not exists pgcrypto with schema extensions;

-- 1. Lock search_path on reset_approval() and never let sellers clear blocked
create or replace function public.reset_approval() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.title, new.category, new.description, new.price_etb, new.location_label,
      new.student_discount, new.campus, new.image_url)
     is distinct from
     (old.title, old.category, old.description, old.price_etb, old.location_label,
      old.student_discount, old.campus, old.image_url)
  then
    new.approved := false;
    new.blocked := old.blocked;
    new.version := old.version + 1;
  end if;
  return new;
end $$;

-- 2. Block sellers from editing or deleting blocked / reported listings
drop policy if exists "update own listings" on public.listings;
create policy "update own listings" on public.listings
  for update to authenticated
  using (owner_id = (select auth.uid()) and not blocked)
  with check (owner_id = (select auth.uid()) and not blocked);

drop policy if exists "delete own listings" on public.listings;
create policy "delete own listings" on public.listings
  for delete to authenticated
  using (
    owner_id = (select auth.uid())
    and not blocked
    and not exists (
      select 1 from public.reports r
      where r.listing_id = id and r.status in ('open', 'actioned')
    )
  );

-- 3. Allow sellers to update their own business name and contact
grant update (name, contact) on public.businesses to authenticated;
drop policy if exists "update own business" on public.businesses;
create policy "update own business" on public.businesses
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- 4. Strict HTTPS domain checks (rejects userinfo @, IPs, localhost, whitespace)
alter table public.listings
  drop constraint if exists listings_image_url_check,
  add constraint listings_image_url_check check (
    image_url is null or (
      char_length(image_url) <= 500
      and image_url ~* '^https://([a-z0-9-]+\.)+[a-z]{2,}(:[0-9]{1,5})?([/?#][^[:space:]]*)?$'
    )
  );

alter table public.opportunities
  drop constraint if exists opportunities_apply_url_check,
  add constraint opportunities_apply_url_check check (
    char_length(apply_url) <= 500
    and apply_url ~* '^https://([a-z0-9-]+\.)+[a-z]{2,}(:[0-9]{1,5})?([/?#][^[:space:]]*)?$'
  );

-- 5. CSPRNG + 8-char claim codes + seller redemption verification
alter table public.offer_redemptions
  add column if not exists redeemed_at timestamptz;

create or replace function public.claim_offer(p_listing uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_campus text;
  v_prefix text;
  v_code text;
  v_existing text;
  v_bytes bytea;
  v_chars text := '';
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
    v_bytes := extensions.gen_random_bytes(8);
    v_chars := '';
    for j in 0..7 loop
      v_chars := v_chars || substr(v_alphabet, 1 + (get_byte(v_bytes, j) & 31), 1);
    end loop;
    v_code := 'UNI-' || v_prefix || '-' || v_chars;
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

create or replace function public.redeem_offer_code(p_code text)
returns table (listing_title text, already_redeemed boolean)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_clean text := upper(trim(coalesce(p_code, '')));
  v_id uuid;
  v_title text;
  v_redeemed timestamptz;
begin
  if v_user is null then raise exception 'sign in required'; end if;
  if v_clean = '' then raise exception 'code required'; end if;

  select r.id, l.title, r.redeemed_at
    into v_id, v_title, v_redeemed
  from public.offer_redemptions r
  join public.listings l on l.id = r.listing_id
  where r.code = v_clean and l.owner_id = v_user;

  if not found then raise exception 'code not found'; end if;

  if v_redeemed is null then
    update public.offer_redemptions set redeemed_at = now() where id = v_id;
    return query select v_title, false;
  else
    return query select v_title, true;
  end if;
end $$;

create or replace function public.my_listing_redemption_counts()
returns table (listing_id uuid, claims bigint, redeemed bigint)
language sql stable security definer set search_path = '' as $$
  select l.id, count(r.id), count(r.redeemed_at)
  from public.listings l
  left join public.offer_redemptions r on r.listing_id = l.id
  where l.owner_id = (select auth.uid())
  group by l.id;
$$;

revoke execute on function public.redeem_offer_code(text) from public, anon;
revoke execute on function public.my_listing_redemption_counts() from public, anon;
grant execute on function public.redeem_offer_code(text) to authenticated;
grant execute on function public.my_listing_redemption_counts() to authenticated;

-- 6. Moderator controls for Promoted & Provider Reviewed
create or replace function public.set_listing_promoted(
  p_listing uuid, p_promoted boolean, p_reason text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then raise exception 'forbidden'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'reason required';
  end if;
  update public.listings set promoted = p_promoted where id = p_listing;
  if not found then raise exception 'listing missing'; end if;
  insert into public.moderation_actions (moderator_id, listing_id, action, reason)
    values (auth.uid(), p_listing, case when p_promoted then 'promote' else 'unpromote' end, trim(p_reason));
end $$;

create or replace function public.set_opportunity_reviewed(
  p_id uuid, p_reviewed boolean, p_reason text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then raise exception 'forbidden'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'reason required';
  end if;
  update public.opportunities set provider_reviewed = p_reviewed where id = p_id;
  if not found then raise exception 'missing'; end if;
  insert into public.moderation_actions (moderator_id, opportunity_id, action, reason)
    values (auth.uid(), p_id, case when p_reviewed then 'review_ok' else 'review_clear' end, trim(p_reason));
end $$;

revoke execute on function public.set_listing_promoted(uuid, boolean, text) from public, anon;
revoke execute on function public.set_opportunity_reviewed(uuid, boolean, text) from public, anon;
grant execute on function public.set_listing_promoted(uuid, boolean, text) to authenticated;
grant execute on function public.set_opportunity_reviewed(uuid, boolean, text) to authenticated;
grant insert (provider_reviewed) on public.opportunities to authenticated;

-- 7. DB-level spam / quota triggers for authenticated PostgREST callers
create or replace function public.enforce_listing_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_total int;
  v_recent int;
begin
  if auth.uid() is null then
    return new;
  end if;
  select count(*), count(*) filter (where created_at > now() - interval '1 hour')
    into v_total, v_recent
  from public.listings where owner_id = new.owner_id;
  if v_total >= 20 or v_recent >= 10 then
    raise exception 'listing quota exceeded';
  end if;
  return new;
end $$;

drop trigger if exists listings_quota on public.listings;
create trigger listings_quota before insert on public.listings
  for each row execute function public.enforce_listing_quota();

create or replace function public.enforce_report_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_open int;
  v_recent_same int;
begin
  if auth.uid() is null then
    return new;
  end if;
  select count(*) into v_open
    from public.reports where reporter_id = new.reporter_id and status = 'open';
  if v_open >= 10 then
    raise exception 'too many open reports';
  end if;

  select count(*) into v_recent_same
    from public.reports
    where reporter_id = new.reporter_id
      and listing_id = new.listing_id
      and created_at > now() - interval '24 hours';
  if v_recent_same > 0 then
    raise exception 'recently reported';
  end if;
  return new;
end $$;

drop trigger if exists reports_quota on public.reports;
create trigger reports_quota before insert on public.reports
  for each row execute function public.enforce_report_quota();

-- 8. Tighten affiliation email local-part validation
create or replace function public.validate_affiliation_email()
returns trigger language plpgsql set search_path = '' as $$
declare
  domain text := lower(split_part(new.email, '@', 2));
begin
  if new.email !~* '^[a-z0-9._%+-]+@([a-z0-9-]+[.])+[a-z]{2,}$'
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

commit;
