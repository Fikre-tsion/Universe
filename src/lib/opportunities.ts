import { createClient } from "@/lib/supabase/server";
import type { Opportunity } from "./types";
import { isUuid } from "./url";

const COLUMNS =
  "id, title, type, provider, providerReviewed:provider_reviewed, summary, eligibility, deadline, mode, location, faculties, applyUrl:apply_url, published";

export async function getOpportunities(opts?: {
  limit?: number;
  activeOnOrAfter?: string;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("opportunities")
    .select(COLUMNS)
    .eq("published", true);

  if (opts?.activeOnOrAfter) {
    query = query.gte("deadline", opts.activeOnOrAfter);
  }

  const { data, error } = await query
    .order("deadline")
    .limit(opts?.limit ?? 200);

  if (error) throw new Error("Could not load opportunities");
  return data as unknown as Opportunity[];
}

export async function getOpportunity(id: string) {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("opportunities")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error("Could not load opportunity");
  return data as unknown as Opportunity | null;
}
