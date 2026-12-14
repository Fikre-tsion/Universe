create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  faculty text check (faculty in
    ('Engineering','Natural Sciences','Business & Economics','Social Sciences')),
  bio text not null default '' check (char_length(bio) <= 300),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

create policy "read own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "insert own" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "update own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
