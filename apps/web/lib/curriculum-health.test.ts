import { describe, expect, it } from "vitest";
import { getArticle } from "./learn";
import { getLesson, getOrder, getSyllabus } from "./lessons";
import { LEGACY_MODULE_REDIRECTS, MODULES } from "./modules";
import { levelSlug } from "./nav-links";
import { buildSitemap } from "./seo";
import { HELP_SECTIONS } from "./help";
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from "./legal";

const PLACEHOLDER_RE = /\[[A-Z][A-Z\s/_-]{2,}\]/g;

describe("curriculum & SEO sprint regressions", () => {
  it("every syllabus level has at least one published lesson", () => {
    const syllabus = getSyllabus();
    expect(syllabus.length).toBe(12);
    for (const level of syllabus) {
      const published = level.topics.filter((t) => !!t.lesson && !!getLesson(t.lesson));
      expect(published.length, `Level "${level.title}" should not be empty`).toBeGreaterThan(0);
    }
  });

  it("published syllabus lesson count matches order.json", () => {
    const order = getOrder();
    const syllabusLessons = getSyllabus()
      .flatMap((l) => l.topics)
      .filter((t) => !!t.lesson && !!getLesson(t.lesson));
    expect(syllabusLessons.length).toBe(order.length);
    expect(order.length).toBe(67);
  });

  it("every legacy module slug redirects to a valid populated syllabus anchor", () => {
    const validAnchors = new Set(getSyllabus().map((l) => `/modules#${levelSlug(l.title)}`));
    for (const mod of MODULES) {
      const target = LEGACY_MODULE_REDIRECTS[mod.slug];
      expect(target, `Missing redirect for legacy slug "${mod.slug}"`).toBeDefined();
      expect(validAnchors.has(target!), `Invalid anchor "${target}" for "${mod.slug}"`).toBe(true);
    }
  });

  it("omits unreliable lastModified dates from sitemap when now is not provided", () => {
    const entries = buildSitemap({ baseUrl: "https://www.exceleazy.com", lessonIds: ["xlookup"] });
    for (const entry of entries) {
      expect(entry.lastModified).toBeUndefined();
    }
  });

  it("xlookup guide examples match the live lesson fixture", () => {
    const article = getArticle("xlookup");
    expect(article).not.toBeNull();
    const leftSection = article!.sections.find((s) =>
      s.heading.toLowerCase().includes("return a value to the left"),
    );
    expect(leftSection?.formula).toBe("=XLOOKUP(E2,B2:B7,A2:A7)");
    expect(leftSection?.result).toBe("Tom");

    const missingSection = article!.sections.find((s) => s.heading.toLowerCase().includes("#n/a"));
    expect(missingSection?.formula).toBe('=XLOOKUP(E2,B2:B7,A2:A7,"Check ID")');
    expect(missingSection?.result).toBe("Check ID");
  });

  it("detects remaining owner placeholders in Help, Privacy, and Terms", () => {
    const text = [
      ...HELP_SECTIONS.flatMap((s) => s.items.map((i) => i.a)),
      ...PRIVACY_SECTIONS.flatMap((s) => s.body),
      ...TERMS_SECTIONS.flatMap((s) => s.body),
    ].join("\n");
    const found = [...new Set(text.match(PLACEHOLDER_RE) ?? [])].sort();
    expect(found).toEqual(["[ADDRESS]", "[CITY/STATE]", "[LEGAL NAME]"]);
  });
});
