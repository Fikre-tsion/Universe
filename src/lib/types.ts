export type OpportunityType =
  | "scholarship"
  | "internship"
  | "competition"
  | "training"
  | "event";

export type Faculty =
  | "All faculties"
  | "Engineering"
  | "Natural Sciences"
  | "Business & Economics"
  | "Social Sciences";

export const FACULTIES: Faculty[] = [
  "All faculties",
  "Engineering",
  "Natural Sciences",
  "Business & Economics",
  "Social Sciences",
];

export const PROFILE_FACULTIES = FACULTIES.filter(
  (f): f is Exclude<Faculty, "All faculties"> => f !== "All faculties",
);

export const TYPE_LABELS: Record<OpportunityType, string> = {
  scholarship: "Scholarship",
  internship: "Internship",
  competition: "Competition",
  training: "Training",
  event: "Event",
};

export const TYPE_LABELS_AM: Record<OpportunityType, string> = {
  scholarship: "ስኮላርሺፕ",
  internship: "ልምምድ",
  competition: "ውድድር",
  training: "ስልጠና",
  event: "ዝግጅት",
};

export const REPORT_REASONS = [
  "Scam or fraud",
  "Misleading",
  "Prohibited item",
  "Other",
] as const;

export function normalizeText(value: unknown) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export type Opportunity = {
  id: string;
  title: string;
  type: OpportunityType;
  provider: string;
  providerReviewed: boolean;
  summary: string;
  eligibility: string;
  deadline: string;
  mode: "onsite" | "online" | "hybrid";
  location: string;
  faculties: Faculty[];
  applyUrl: string;
  published?: boolean;
};
