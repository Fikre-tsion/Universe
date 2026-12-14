import OpportunityBrowser from "@/components/OpportunityBrowser";
import T from "@/components/T";
import { middayEAT, todayEAT } from "@/lib/dates";
import { getOpportunities } from "@/lib/opportunities";

export const metadata = { title: "Opportunities | Universe (prototype)" };

export default async function OpportunitiesPage() {
  const items = await getOpportunities({ activeOnOrAfter: todayEAT() });
  const initialNow = middayEAT();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          <T en="Opportunities" am="እድሎች" />
        </h1>
        <p className="text-sm text-ink-muted">
          <T
            en="Scholarships, internships, and events. Deadlines close 11:59 pm East Africa Time."
            am="ስኮላርሺፖች፣ ልምምዶች እና ዝግጅቶች። የመጨረሻ ቀናት በኢትዮጵያ ሰዓት አቆጣጠር ናቸው።"
          />
        </p>
      </div>
      <OpportunityBrowser items={items} initialNow={initialNow} />
    </div>
  );
}
