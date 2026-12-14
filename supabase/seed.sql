-- Idempotent demo seed data (fictional/sample listings for prototype demonstration).
-- Run after migrations 001 through 009.

begin;

-- 1. Publish Sample Career Fair from 004_opportunities.sql
update public.opportunities
  set published = true
  where title = 'Sample Career Fair';

-- 2. Insert sample opportunities across AAU faculties (if not already present)
insert into public.opportunities
  (title, type, provider, provider_reviewed, summary, eligibility, deadline, mode, location, faculties, apply_url, published)
select v.title, v.type, v.provider, v.provider_reviewed, v.summary, v.eligibility,
       v.deadline::date, v.mode, v.location, v.faculties, v.apply_url, true
from (values
  (
    'Sample Merit Scholarship',
    'scholarship',
    'Sample Education Foundation',
    true,
    'Fictional demo scholarship covering partial semester tuition and study materials.',
    'Year 2 or Year 3 undergraduate students.',
    '2027-02-20',
    'online',
    'Online',
    array['Engineering', 'Natural Sciences'],
    'https://example.com/apply-scholarship'
  ),
  (
    'Sample Software Engineering Internship',
    'internship',
    'Sample Addis Tech Studio',
    true,
    'Fictional 12-week summer internship for web and mobile engineering students.',
    'Year 3 or above in Computing or Engineering.',
    '2027-01-31',
    'hybrid',
    'Addis Ababa (4 Kilo / Remote)',
    array['Engineering', 'Natural Sciences'],
    'https://example.com/apply-internship'
  ),
  (
    'Sample Campus Case Competition',
    'competition',
    'Sample Business Student Club',
    false,
    'Fictional team business case challenge on sustainable campus retail.',
    'Teams of 2–4 students from any year.',
    '2027-01-15',
    'onsite',
    'FBE Campus Hall',
    array['Business & Economics'],
    'https://example.com/apply-competition'
  ),
  (
    'Sample Data & AI Bootcamp',
    'training',
    'Sample Skills Academy',
    true,
    'Fictional weekend Python and SQL workshop series for university learners.',
    'Open to all students with a laptop.',
    '2027-01-10',
    'online',
    'Online',
    array['All faculties'],
    'https://example.com/apply-training'
  ),
  (
    'Sample Civic Research Fellowship',
    'scholarship',
    'Sample Urban Policy Lab',
    false,
    'Fictional part-time research assistant stipend on Addis urban mobility.',
    'Social Sciences or Economics undergraduates.',
    '2027-04-12',
    'hybrid',
    '6 Kilo Main Campus',
    array['Social Sciences', 'Business & Economics'],
    'https://example.com/apply-fellowship'
  )
) as v(title, type, provider, provider_reviewed, summary, eligibility, deadline, mode, location, faculties, apply_url)
where not exists (
  select 1 from public.opportunities o where o.title = v.title
);

-- 3. Seed sample business & approved market offers if an auth user exists
do $$
declare
  v_owner uuid;
  v_biz uuid;
begin
  select id into v_owner from auth.users order by created_at asc limit 1;
  if v_owner is null then
    return;
  end if;

  insert into public.businesses (owner_id, name, contact)
  values (v_owner, 'Sample Campus Collective', '+251900000000')
  on conflict (owner_id) do nothing;

  select id into v_biz from public.businesses where owner_id = v_owner;

  insert into public.listings
    (business_id, owner_id, title, category, description, price_etb, location_label, campus, student_discount, promoted, approved)
  select
    v_biz, v_owner, v.title, v.category, v.description, v.price_etb,
    v.location_label, v.campus, v.student_discount, v.promoted, true
  from (values
    (
      'Sample Injera & Shiro Lunch Box',
      'Food',
      'Fictional sample listing: daily hot student lunch box near 6 Kilo gate.',
      140.00,
      '6 Kilo Main Gate',
      '6 Kilo',
      15,
      true
    ),
    (
      'Sample Laptop Diagnostics & Cleaning',
      'Services',
      'Fictional sample listing: thermal paste replacement, SSD upgrade check, and OS cleanup.',
      null::numeric,
      '5 Kilo Engineering Gate',
      '5 Kilo',
      20,
      true
    ),
    (
      'Sample Used Calculus & Linear Algebra Set',
      'Books & Supplies',
      'Fictional sample listing: clean second-hand engineering math textbooks with problem sets.',
      320.00,
      '4 Kilo Book Corner',
      '4 Kilo',
      10,
      false
    ),
    (
      'Sample USB-C Hub & SSD Enclosure',
      'Electronics',
      'Fictional sample listing: 5-in-1 USB-C adapter tested for student laptops.',
      1850.00,
      '4 Kilo Tech Kiosk',
      '4 Kilo',
      null::int,
      false
    ),
    (
      'Sample Academic Printing & Spiral Binding',
      'Services',
      'Fictional sample listing: black-and-white thesis/assignment printing and spiral binding.',
      45.00,
      'FBE Gate Copy Shop',
      'FBE',
      25,
      false
    ),
    (
      'Sample Espresso & Study Table Pass',
      'Food',
      'Fictional sample listing: morning coffee and quiet Wi-Fi study seat near FBE.',
      85.00,
      'FBE Courtyard',
      'FBE',
      15,
      false
    )
  ) as v(title, category, description, price_etb, location_label, campus, student_discount, promoted)
  where not exists (
    select 1 from public.listings l where l.title = v.title
  );
end $$;

commit;
