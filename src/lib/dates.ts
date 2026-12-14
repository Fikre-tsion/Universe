const DAY_MS = 24 * 60 * 60 * 1000;

export function todayEAT() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Addis_Ababa",
  });
}

export function middayEAT() {
  return new Date(`${todayEAT()}T12:00:00+03:00`).getTime();
}

// Deadlines close at the end of the day, East Africa Time (UTC+3).
function endOfDeadline(iso: string) {
  return new Date(iso + "T23:59:59+03:00").getTime();
}

export function formatDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** -1 means closed, null means today's date is not known yet */
export function daysLeft(iso: string, now: number | null): number | null {
  if (now === null) return null;
  const diff = endOfDeadline(iso) - now;
  return diff < 0 ? -1 : Math.ceil(diff / DAY_MS);
}

export function deadlineLabel(
  iso: string,
  days: number | null,
  lang: "en" | "am" = "en",
) {
  if (lang === "am") {
    if (days === null) return "መዝጊያ " + formatDate(iso);
    if (days < 0) return "ተዘግቷል";
    if (days <= 1) return "ዛሬ/ነገ ያበቃል";
    return `${days} ቀን ቀረው`;
  }
  if (days === null) return "Deadline " + formatDate(iso);
  if (days < 0) return "Closed";
  if (days <= 1) return "Closes within a day";
  return days + " days left";
}
