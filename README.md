# Universe (Prototype)

University-centered opportunities and campus offers web app (initial proposed pilot: Addis Ababa University — 4 Kilo, 5 Kilo, 6 Kilo, and FBE). Not affiliated with or endorsed by Addis Ababa University.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- Supabase (Postgres, Auth, Row Level Security)
- `lucide-react`

## Local Setup

1. Install dependencies (on Windows PowerShell, use `npm.cmd`):

```bash
npm.cmd install
```

2. Copy `.env.local.example` to `.env.local` and set your Supabase Project URL and Publishable Key (never put a secret or `service_role` key in `.env.local`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_EMAIL=
```

3. Apply migrations in order (`001` through `009`) from `supabase/migrations/` in the Supabase SQL Editor:
   - `001_profiles.sql`
   - `002_market.sql`
   - `003_moderation.sql`
   - `004_opportunities.sql`
   - `005_identity_business.sql`
   - `006_polish.sql`
   - `007_scale_and_security.sql`
   - `008_alignment.sql`
   - `009_security_hardening.sql`

4. (Optional for demo/testing) Run `supabase/seed.sql` to populate clearly labeled fictional/sample opportunities and market offers, and add your moderator user ID in SQL Editor:

```sql
insert into public.moderators (user_id)
select id from auth.users where email = 'you@example.com'
on conflict (user_id) do nothing;
```

5. In Supabase **Authentication -> URL Configuration**, add Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/recovery`
   - Plus your deployed Vercel URLs (`https://<your-app>.vercel.app/auth/callback` and `https://<your-app>.vercel.app/auth/recovery`).

6. Verify and run:

```bash
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd run dev
```
