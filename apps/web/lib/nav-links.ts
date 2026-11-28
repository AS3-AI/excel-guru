export const PROFILE_HREF = "/profile";
export const LESSONS_HREF = "/lessons";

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
