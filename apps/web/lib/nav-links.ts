export const PROFILE_HREF = "/profile";
export const LESSONS_HREF = "/lessons";
export const MODULES_HREF = "/modules";
export const REVIEW_HREF = "/review";
export const SANDBOX_HREF = "/sandbox";

export type NavKey = "lessons" | "learn" | "pricing" | "help" | "profile";

export const MARKETING_LINKS: readonly { key: NavKey; href: string; label: string }[] = [
  { key: "lessons", href: LESSONS_HREF, label: "Lessons" },
  { key: "learn", href: "/learn", label: "Guides" },
  { key: "pricing", href: "/pricing", label: "Pricing" },
  { key: "help", href: "/help", label: "Help" },
];

export function moduleHref(slug: string): string {
  return `/modules/${slug}`;
}

export function levelSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Filters sidebar lessons by title or level name while preserving group headers on the first match. */
export function filterLessonItems<T extends { title: string; level?: string }>(
  items: readonly T[],
  rawQuery: string,
): T[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...items];

  let activeLevel = "";
  let emittedLevel = "";
  const result: T[] = [];

  for (const item of items) {
    if (item.level) activeLevel = item.level;
    const matches = item.title.toLowerCase().includes(q) || activeLevel.toLowerCase().includes(q);
    if (!matches) continue;
    const needsHeading = activeLevel && activeLevel !== emittedLevel;
    if (needsHeading) {
      emittedLevel = activeLevel;
      result.push({ ...item, level: activeLevel });
    } else {
      const { level: _omit, ...rest } = item;
      result.push(rest as T);
    }
  }
  return result;
}
