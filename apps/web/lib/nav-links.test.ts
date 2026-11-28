import { describe, expect, it } from "vitest";
import {
  LESSONS_HREF,
  MARKETING_LINKS,
  MODULES_HREF,
  PROFILE_HREF,
  REVIEW_HREF,
  SANDBOX_HREF,
  filterLessonItems,
  levelSlug,
  moduleHref,
} from "./nav-links";
import { MODULES } from "./modules";

describe("nav-links", () => {
  describe("PROFILE_HREF", () => {
    it("points to /profile", () => {
      expect(PROFILE_HREF).toBe("/profile");
    });
  });

  describe("LESSONS_HREF & MARKETING_LINKS", () => {
    it("points LESSONS_HREF to /lessons and includes Lessons in topbar links", () => {
      expect(LESSONS_HREF).toBe("/lessons");
      expect(MODULES_HREF).toBe("/modules");
      expect(REVIEW_HREF).toBe("/review");
      expect(SANDBOX_HREF).toBe("/sandbox");
      expect(MARKETING_LINKS[0]).toEqual({ key: "lessons", href: "/lessons", label: "Lessons" });
    });
  });

  describe("levelSlug", () => {
    it("turns syllabus level titles into clean anchor slugs", () => {
      expect(levelSlug("Start here")).toBe("start-here");
      expect(levelSlug("Text & dates")).toBe("text-dates");
      expect(levelSlug("Excel + AI")).toBe("excel-ai");
    });
  });

  describe("filterLessonItems", () => {
    const items = [
      { id: "intro", title: "Excel Basics", level: "Start here" },
      { id: "sum-total", title: "SUM: total a list" },
      { id: "tables", title: "Tables", level: "Everyday essentials" },
      { id: "sort-filter", title: "Sort & Filter" },
    ];

    it("returns all items unchanged when query is empty", () => {
      expect(filterLessonItems(items, "   ")).toEqual(items);
    });

    it("preserves level heading on the first matching item even if the original first item did not match", () => {
      expect(filterLessonItems(items, "filter")).toEqual([
        { id: "sort-filter", title: "Sort & Filter", level: "Everyday essentials" },
      ]);
    });

    it("matches by level name and avoids repeating level headings", () => {
      expect(filterLessonItems(items, "start")).toEqual([
        { id: "intro", title: "Excel Basics", level: "Start here" },
        { id: "sum-total", title: "SUM: total a list" },
      ]);
    });
  });

  describe("moduleHref", () => {
    it("returns /modules/<slug> for a given slug", () => {
      expect(moduleHref("sum")).toBe("/modules/sum");
      expect(moduleHref("count")).toBe("/modules/count");
      expect(moduleHref("intro-to-shortcuts")).toBe("/modules/intro-to-shortcuts");
    });

    it("formats href correctly for every curriculum module slug", () => {
      for (const { slug } of MODULES) {
        expect(moduleHref(slug)).toBe(`/modules/${slug}`);
      }
    });
  });
});
