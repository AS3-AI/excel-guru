import { describe, expect, it, vi } from "vitest";
import {
  STATIC_METADATA,
  articleLd,
  breadcrumbLd,
  buildLlmsTxt,
  courseLd,
  faqLd,
  organizationLd,
  buildMetadata,
  buildRobots,
  buildSitemap,
  lessonMetadata,
  moduleMetadata,
  pageTitle,
  siteUrl,
} from "./seo";

describe("siteUrl", () => {
  it("uses the custom domain in production even if NEXT_PUBLIC_BASE_URL is stale", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_BASE_URL", "https://excel-guru.vercel.app");
    expect(siteUrl("/sitemap.xml")).toBe("https://www.exceleazy.com/sitemap.xml");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(siteUrl("/sitemap.xml")).toBe("https://excel-guru.vercel.app/sitemap.xml");
    vi.unstubAllEnvs();
  });

  it("uses provided base URL or defaults to exceleazy.com", () => {
    expect(siteUrl("/pricing", "https://excelguru.dev")).toBe("https://excelguru.dev/pricing");
    expect(siteUrl("pricing", "https://excelguru.dev")).toBe("https://excelguru.dev/pricing");
    expect(siteUrl("/", "https://excelguru.dev/")).toBe("https://excelguru.dev/");
  });

  it("handles empty path", () => {
    expect(siteUrl("", "https://excelguru.dev")).toBe("https://excelguru.dev");
  });
});

describe("pageTitle", () => {
  it("formats title with site suffix", () => {
    expect(pageTitle("Pricing & Plans")).toBe("Pricing & Plans — Excel Eazy");
    expect(pageTitle("SUM Function")).toBe("SUM Function — Excel Eazy");
  });

  it("returns default brand title when empty", () => {
    expect(pageTitle()).toBe("Excel Eazy — Learn Excel by typing real formulas");
    expect(pageTitle("")).toBe("Excel Eazy — Learn Excel by typing real formulas");
  });
});

describe("buildMetadata", () => {
  it("constructs full metadata object including OpenGraph, Twitter, and canonical", () => {
    const meta = buildMetadata({
      title: "Help & FAQ",
      description: "Get answers to frequently asked questions.",
      path: "/help",
      baseUrl: "https://excelguru.dev",
    });

    expect(meta.title).toBe("Help & FAQ — Excel Eazy");
    expect(meta.description).toBe("Get answers to frequently asked questions.");
    expect(meta.openGraph).toEqual({
      title: "Help & FAQ — Excel Eazy",
      description: "Get answers to frequently asked questions.",
      url: "https://excelguru.dev/help",
      siteName: "Excel Eazy",
      type: "website",
    });
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "Help & FAQ — Excel Eazy",
      description: "Get answers to frequently asked questions.",
    });
    expect(meta.alternates?.canonical).toBe("https://excelguru.dev/help");
    expect(meta.robots).toBeUndefined();
  });

  it("adds robots noindex when specified", () => {
    const meta = buildMetadata({
      title: "Log in",
      description: "Log in to your account.",
      noIndex: true,
    });

    expect(meta.title).toBe("Log in — Excel Eazy");
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("supports private pages with noIndex and without canonical alternates", () => {
    const meta = buildMetadata({
      title: "Learning Dashboard",
      description: "Track your completed Excel lessons.",
      noIndex: true,
    });

    expect(meta.title).toBe("Learning Dashboard — Excel Eazy");
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates).toBeUndefined();
    expect(meta.openGraph?.url).toBeUndefined();
  });
});

describe("lessonMetadata", () => {
  it("creates rich metadata for existing lesson", () => {
    const meta = lessonMetadata(
      { id: "count-1", title: "COUNT Function", module: "COUNT" },
      "https://excelguru.dev",
    );

    expect(meta.title).toBe("COUNT Function — Excel Eazy");
    expect(meta.description).toContain("COUNT Function");
    expect(meta.openGraph?.title).toBe("COUNT Function — Excel Eazy");
    expect(meta.openGraph?.url).toBe("https://excelguru.dev/lesson/count-1");
  });

  it("returns noindex metadata when lesson is not found", () => {
    const meta = lessonMetadata(null);
    expect(meta.title).toBe("Lesson not found — Excel Eazy");
    expect(meta.robots).toEqual({ index: false, follow: false });
  });
});

describe("moduleMetadata", () => {
  it("creates rich metadata for curriculum module", () => {
    const meta = moduleMetadata({ slug: "sum", title: "SUM", total: 9 }, "https://excelguru.dev");

    expect(meta.title).toBe("SUM Excel Lessons — Excel Eazy");
    expect(meta.description).toContain("9 interactive hands-on lessons");
    expect(meta.openGraph?.url).toBe("https://excelguru.dev/modules/sum");
  });

  it("returns noindex metadata when module is not found", () => {
    const meta = moduleMetadata(null);
    expect(meta.title).toBe("Module not found — Excel Eazy");
    expect(meta.robots).toEqual({ index: false, follow: false });
  });
});

describe("buildSitemap", () => {
  it("includes only public, indexable pages", () => {
    const sitemap = buildSitemap({
      baseUrl: "https://excelguru.dev",
      learnSlugs: ["sum", "count"],
      lessonIds: ["intro"],
      now: new Date("2026-11-16T00:00:00Z"),
    });

    const urls = sitemap.map((item) => item.url);
    expect(urls).toEqual([
      "https://excelguru.dev/",
      "https://excelguru.dev/modules",
      "https://excelguru.dev/excel-exercises",
      "https://excelguru.dev/pricing",
      "https://excelguru.dev/learn",
      "https://excelguru.dev/lesson/intro",
      "https://excelguru.dev/learn/sum",
      "https://excelguru.dev/learn/count",
      "https://excelguru.dev/help",
      "https://excelguru.dev/privacy",
      "https://excelguru.dev/terms",
    ]);

    // Only the lesson ids passed in (public previews) are listed
    expect(urls).not.toContain("https://excelguru.dev/lesson/sum-1");

    // Private and unindexed routes should NOT be in sitemap
    expect(urls).not.toContain("https://excelguru.dev/dashboard");
    expect(urls).not.toContain("https://excelguru.dev/profile");
    expect(urls).not.toContain("https://excelguru.dev/admin");
    expect(urls).not.toContain("https://excelguru.dev/onboarding");
    expect(urls).not.toContain("https://excelguru.dev/sandbox");
    expect(urls).not.toContain("https://excelguru.dev/review");
    expect(urls).not.toContain("https://excelguru.dev/login");
    expect(urls).not.toContain("https://excelguru.dev/signup");
    expect(urls).not.toContain("https://excelguru.dev/api/progress");

    // Homepage has priority 1.0
    const home = sitemap.find((entry) => entry.url === "https://excelguru.dev/");
    expect(home?.priority).toBe(1.0);
    expect(home?.changeFrequency).toBe("weekly");
  });
});

describe("buildRobots", () => {
  it("returns rules that allow public crawling and disallow private routes", () => {
    const robots = buildRobots({ baseUrl: "https://excelguru.dev" });
    expect(robots.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/onboarding", "/sandbox", "/profile", "/review"],
    });
    expect(robots.sitemap).toBe("https://excelguru.dev/sitemap.xml");
  });
});

describe("STATIC_METADATA", () => {
  it("has titles and descriptions for key static pages", () => {
    expect(STATIC_METADATA.landing.title).toBeTruthy();
    expect(STATIC_METADATA.landing.description).toBeTruthy();
    expect(STATIC_METADATA.pricing.title).toBeTruthy();
    expect(STATIC_METADATA.pricing.description).toBeTruthy();
    expect(STATIC_METADATA.help.title).toBeTruthy();
    expect(STATIC_METADATA.help.description).toBeTruthy();
    expect(STATIC_METADATA.privacy.title).toBeTruthy();
    expect(STATIC_METADATA.privacy.description).toBeTruthy();
    expect(STATIC_METADATA.terms.title).toBeTruthy();
    expect(STATIC_METADATA.terms.description).toBeTruthy();
  });

  it("describes realistic content with 80+ lessons and no unbuilt features", () => {
    expect(STATIC_METADATA.landing.description).toContain("80+");
    expect(STATIC_METADATA.landing.description).not.toContain("86");
    expect(STATIC_METADATA.pricing.description).toContain("80+");
    expect(STATIC_METADATA.pricing.description).not.toContain("86");
    expect(STATIC_METADATA.pricing.description).not.toContain("real-data projects");
    expect(STATIC_METADATA.pricing.description).not.toContain("daily challenges");
    expect(STATIC_METADATA.pricing.description).not.toContain("verifiable certificate");
  });

  it("does not claim Stripe in privacy description", () => {
    expect(STATIC_METADATA.privacy.description.toLowerCase()).not.toContain("stripe");
  });
});

describe("structured data", () => {
  it("builds breadcrumbs with absolute URLs in order", () => {
    const ld = breadcrumbLd(
      [
        { name: "Home", path: "/" },
        { name: "Guides", path: "/learn" },
      ],
      "https://excelguru.dev",
    );
    expect(ld.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://excelguru.dev/" },
      { "@type": "ListItem", position: 2, name: "Guides", item: "https://excelguru.dev/learn" },
    ]);
  });

  it("builds an FAQPage from question/answer pairs", () => {
    const ld = faqLd([{ q: "Free?", a: "Yes." }]);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity[0]).toEqual({
      "@type": "Question",
      name: "Free?",
      acceptedAnswer: { "@type": "Answer", text: "Yes." },
    });
  });

  it("builds a Course with a provider and one syllabus section per level", () => {
    const ld = courseLd(
      [{ title: "Lookups", topics: [{ title: "XLOOKUP" }, { title: "VLOOKUP" }] }],
      "https://excelguru.dev",
    );
    expect(ld["@type"]).toBe("Course");
    expect(ld.provider.name).toBe("Excel Eazy");
    expect(ld.url).toBe("https://excelguru.dev/modules");
    expect(ld.syllabusSections).toEqual([
      { "@type": "Syllabus", name: "Lookups", description: "XLOOKUP; VLOOKUP" },
    ]);
  });

  it("builds a TechArticle for a guide", () => {
    const ld = articleLd(
      { slug: "sum", title: "SUM", description: "d", fn: "SUM" },
      "https://excelguru.dev",
    );
    expect(ld.url).toBe("https://excelguru.dev/learn/sum");
    expect(ld.headline).toBe("SUM");
  });

  it("names the org and website once each", () => {
    const types = organizationLd("https://excelguru.dev")["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["Organization", "WebSite"]);
  });
});

describe("buildLlmsTxt", () => {
  it("follows the llms.txt shape: H1, summary quote, then linked sections", () => {
    const txt = buildLlmsTxt({
      baseUrl: "https://excelguru.dev",
      articles: [{ slug: "sum", title: "How to use SUM", description: "Add numbers." }],
      levels: [{ title: "Start here", topics: [{ title: "Your first total" }] }],
    });
    const lines = txt.split("\n");
    expect(lines[0]).toBe("# Excel Eazy");
    expect(lines[2]?.startsWith("> ")).toBe(true);
    expect(txt).toContain("- [How to use SUM](https://excelguru.dev/learn/sum): Add numbers.");
    expect(txt).toContain("- Start here: Your first total");
    expect(txt).toContain("https://excelguru.dev/excel-exercises");
    expect(txt).toContain("## Optional");
  });
});
