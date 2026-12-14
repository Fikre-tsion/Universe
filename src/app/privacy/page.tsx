export const metadata = { title: "Privacy notice | Universe (prototype)" };

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <article className="max-w-2xl space-y-6 rounded-3xl border border-sand bg-white p-6 text-sm leading-relaxed text-ink-muted shadow-xs sm:p-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-ink">Privacy notice</h1>
        <p className="text-xs text-ink-muted">
          Prototype notice, last updated 14 December 2026.
        </p>
      </header>

      <Section title="What this is">
        <p>
          Universe is a student-built prototype. It is not an official service
          of Addis Ababa University. Many listings are sample data, so do not
          rely on them. This notice explains what the prototype stores about
          you.
        </p>
      </Section>

      <Section title="What we store">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Account:</strong> your email address and password. The
            password is stored in hashed form by our sign-in provider, Supabase.
          </li>
          <li>
            <strong>Profile (optional):</strong> display name, faculty and a
            short bio. Only you can see it today.
          </li>
          <li>
            <strong>University affiliation (optional):</strong> the university
            email you type in and its status. It is not proof of enrollment and
            is confirmed by hand.
          </li>
          <li>
            <strong>Business and offers (if you sell):</strong> business name,
            public contact, and the title, description, price, area, optional
            image link and student discount of each offer. Your business name,
            contact and approved offers are public.
          </li>
          <li>
            <strong>Student offer claims:</strong> when you claim an offer we
            store the code, which offer it belongs to, and whether the seller
            marked it redeemed. The seller sees only totals, never who made the
            claims.
          </li>
          <li>
            <strong>Reports:</strong> reports you send about a listing (reason,
            details and which listing). You and moderators can see them.
          </li>
          <li>
            <strong>Saved opportunities:</strong> kept in this browser for
            guests, or in our database while signed in (browser saves before
            sign-in stay local to this browser).
          </li>
          <li>
            <strong>Language choice:</strong> kept in this browser only.
          </li>
        </ul>
      </Section>

      <Section title="Who can see it">
        <p>
          Anyone can see approved offers and published opportunities, including
          the seller contact shown on an offer. Moderators can see offers waiting
          for review, reports and decision records. Our providers process data
          on our behalf: Supabase (database and sign-in) and Vercel (hosting).
          They may keep standard server logs.
        </p>
      </Section>

      <Section title="Cookies and browser storage">
        <p>
          We use cookies to keep you signed in, and browser storage for saved
          items and language. We have not added advertising or analytics
          trackers.
        </p>
      </Section>

      <Section title="Moderation records">
        <p>
          When a moderator approves, hides or dismisses something, we keep a
          record of the decision and the reason. These records are kept for
          safety and do not include your email address.
        </p>
      </Section>

      <Section title="Deleting your data">
        <p>
          Sign in, open your profile and choose Delete my account &amp; data.
          This removes your account, profile, affiliation, business, offers,
          claims, reports you sent and saved opportunities from our database.
          Moderation records may remain. Items saved in this browser stay until
          you clear your browser data.
        </p>
      </Section>

      <Section title="Not in place yet">
        <p>
          This prototype has not had a legal review, and it has no terms of use
          or data-retention schedule yet. These are needed before any real
          student pilot.
        </p>
      </Section>

      <Section title="Contact">
        {CONTACT_EMAIL ? (
          <p>
            Questions or requests:{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-brand underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        ) : (
          <p>
            Team contact email has not been configured for this prototype
            deployment yet.
          </p>
        )}
      </Section>
    </article>
  );
}
