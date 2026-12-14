const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;
const TELEGRAM_RE = /^@([a-zA-Z0-9_]{5,32})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

export function isUuid(value: string) {
  return UUID_RE.test(value);
}

/** Accepts public https:// domain URLs only; rejects userinfo, IPs, localhost, and whitespace. */
export function safeHttpsUrl(raw: string, maxLength = 500): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLength || /\s/.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.includes(":") ||
      IPV4_RE.test(host) ||
      !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/** Validates relative internal redirect targets, preventing protocol-relative // open redirects. */
export function safeNextPath(raw: string | null | undefined, fallback = "/profile") {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}

/** Derives a safe clickable href for a public seller contact string, or null if plain text. */
export function contactHref(contact: string): string | null {
  const trimmed = contact.trim();
  const tg = TELEGRAM_RE.exec(trimmed);
  if (tg) return `https://t.me/${tg[1]}`;
  if (EMAIL_RE.test(trimmed)) return `mailto:${trimmed}`;
  if (PHONE_RE.test(trimmed)) {
    const digits = trimmed.replace(/[^\d+]/g, "");
    return digits.length >= 7 ? `tel:${digits}` : null;
  }
  return null;
}
