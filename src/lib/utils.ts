export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** "https://www.github.com/asha/maze" → "github.com/asha/maze" */
export function prettyUrl(url: string | null | undefined) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    return (u.hostname.replace(/^www\./, "") + path).slice(0, 48);
  } catch {
    return url;
  }
}

export function normaliseUrl(input: FormDataEntryValue | null) {
  const v = String(input ?? "").trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0];
}

export function possessive(name: string) {
  return name.endsWith("s") ? `${name}’` : `${name}’s`;
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export const RESERVED_SLUGS = new Set(["admin", "api", "login", "_next", "favicon.ico"]);

export const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Student Showcase";

export function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
