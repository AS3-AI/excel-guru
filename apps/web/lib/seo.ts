import type { Metadata, MetadataRoute } from "next";

export const SITE_NAME = "Excel Eazy";
/** Production custom domain: www is the primary domain in Vercel (the bare domain redirects to it). */
export const SITE_ORIGIN = "https://www.exceleazy.com";
export const DEFAULT_TAGLINE = "Learn Excel by typing real formulas";
/** One-sentence answer to "what is Excel Eazy?" — reused by JSON-LD and llms.txt so search engines and LLMs see the same claim. */
export const SITE_SUMMARY =
  "Excel Eazy is an interactive online Excel course: you learn Excel by typing real formulas into a spreadsheet in your browser and get instant feedback on every answer, from SUM and IF to VLOOKUP, XLOOKUP, pivot tables and dynamic arrays.";

export const STATIC_METADATA = {
  landing: {
    title: `Learn Excel Online: Interactive Course & Practice Exercises | ${SITE_NAME}`,
    description:
      "Learn Excel online by typing real formulas. 80+ interactive lessons and practice exercises with instant feedback, from SUM to VLOOKUP and pivot tables. Start free.",
  },
  course: {
    title: "Excel Course for Beginners to Advanced: Full Syllabus",
    description:
      "A complete online Excel course, beginner to advanced: formulas, IF, XLOOKUP, VLOOKUP, pivot tables, dynamic arrays and Power Query, practised in a live spreadsheet.",
  },
  exercises: {
    title: "Excel Practice Exercises with Instant Answers",
    description:
      "Free Excel practice exercises you solve in your browser. Type the formula, get it checked instantly. SUM, IF, COUNTIF, VLOOKUP, XLOOKUP, pivot tables and more.",
  },
  pricing: {
    title: "Pricing & Plans",
    description: "Unlock all 80+ interactive Excel lessons. Choose monthly or annual billing.",
  },
  help: {
    title: "Help & FAQ",
    description:
      "Find answers to frequently asked questions about lessons, spreadsheet formulas, keyboard shortcuts, billing, and your account.",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "Learn how Excel Eazy handles and protects your data, including Supabase authentication, Razorpay payments, Gemini AI, and cookies.",
  },
  terms: {
    title: "Terms of Service",
    description:
      "Terms and conditions for using Excel Eazy interactive spreadsheet lessons, subscriptions, and AI explanations.",
  },
  login: {
    title: "Log in",
    description:
      "Log in to your Excel Eazy account to continue your interactive spreadsheet lessons.",
  },
  signup: {
    title: "Sign up",
    description:
      "Create your free Excel Eazy account to track your progress and learn Excel with real formulas.",
  },
  onboarding: {
    title: "Finish your profile",
    description: "Complete your Excel Eazy learner profile.",
  },
  sandbox: {
    title: "Sandbox",
    description: "Practice spreadsheet formulas freely in the Excel Eazy sandbox.",
  },
  learn: {
    title: "Excel Formulas & Functions: Guides with Examples",
    description:
      "Step-by-step guides to the most used Excel functions — VLOOKUP, XLOOKUP, IF, SUMIF, COUNTIF, INDEX MATCH and more — with worked examples and practice.",
  },
} as const;

export function siteUrl(path = "", customBase?: string): string {
  // Production always uses the custom domain, so a stale NEXT_PUBLIC_BASE_URL (e.g. the
  // vercel.app URL) can never leak into the sitemap, robots.txt or llms.txt.
  const envBase =
    process.env.VERCEL_ENV === "production" ? SITE_ORIGIN : process.env.NEXT_PUBLIC_BASE_URL;
  const rawBase = customBase ?? (envBase || SITE_ORIGIN);
  const base = rawBase.replace(/\/+$/, "");
  if (!path) return base;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function pageTitle(prefix?: string): string {
  if (!prefix || prefix.trim() === "") {
    return `${SITE_NAME} — ${DEFAULT_TAGLINE}`;
  }
  return `${prefix.trim()} — ${SITE_NAME}`;
}

export type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  baseUrl?: string;
  noIndex?: boolean;
};

export function buildMetadata(options: PageMetadataOptions): Metadata {
  const fullTitle = pageTitle(options.title === STATIC_METADATA.landing.title ? "" : options.title);
  const url = options.path ? siteUrl(options.path, options.baseUrl) : undefined;
  const meta: Metadata = {
    title: fullTitle,
    description: options.description,
    openGraph: {
      title: fullTitle,
      description: options.description,
      ...(url ? { url } : {}),
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
    },
  };
  if (url) {
    meta.alternates = { canonical: url };
  }
  if (options.noIndex) {
    meta.robots = { index: false, follow: false };
  }
  return meta;
}

export function lessonMetadata(
  lesson: { id?: string; title: string; module: string } | null,
  baseUrl?: string,
): Metadata {
  if (!lesson) {
    return {
      title: pageTitle("Lesson not found"),
      description: "The requested Excel lesson could not be found.",
      robots: { index: false, follow: false },
    };
  }
  return buildMetadata({
    title: lesson.title,
    description: `Practice ${lesson.title} in Excel with interactive browser-based spreadsheet exercises, real-time formula evaluation, and instant grading.`,
    path: lesson.id ? `/lesson/${lesson.id}` : undefined,
    baseUrl,
  });
}

export function moduleMetadata(
  module: { slug: string; title: string; total: number } | null,
  baseUrl?: string,
): Metadata {
  if (!module) {
    return {
      title: pageTitle("Module not found"),
      description: "The requested Excel module could not be found.",
      robots: { index: false, follow: false },
    };
  }
  return buildMetadata({
    title: `${module.title} Excel Lessons`,
    description: `Master Excel ${module.title} functions and techniques with ${module.total} interactive hands-on lessons with real spreadsheet practice.`,
    path: `/modules/${module.slug}`,
    baseUrl,
  });
}

export type BuildSitemapInput = {
  baseUrl: string;
  learnSlugs?: readonly string[];
  /** Lesson ids: signed-out visitors get a public preview at /lesson/<id>. */
  lessonIds?: readonly string[];
  articles?: readonly { slug: string }[];
  order?: readonly string[];
  now?: Date;
};

export function buildSitemap(input: BuildSitemapInput): MetadataRoute.Sitemap {
  const lastModified = input.now ?? new Date();
  const learnSlugs = input.learnSlugs ?? input.articles?.map((a) => a.slug) ?? [];

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl("/", input.baseUrl),
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: siteUrl("/modules", input.baseUrl),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: siteUrl("/excel-exercises", input.baseUrl),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: siteUrl("/pricing", input.baseUrl),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: siteUrl("/learn", input.baseUrl),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  for (const id of input.lessonIds ?? []) {
    entries.push({
      url: siteUrl(`/lesson/${id}`, input.baseUrl),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const slug of learnSlugs) {
    entries.push({
      url: siteUrl(`/learn/${slug}`, input.baseUrl),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  entries.push(
    {
      url: siteUrl("/help", input.baseUrl),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: siteUrl("/privacy", input.baseUrl),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: siteUrl("/terms", input.baseUrl),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  );

  return entries;
}

export function buildRobots(input: { baseUrl: string }): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/onboarding", "/sandbox", "/profile", "/review"],
    },
    sitemap: siteUrl("/sitemap.xml", input.baseUrl),
  };
}

// ---------------------------------------------------------------------------
// Structured data (schema.org JSON-LD). Pure builders; pages render them with <JsonLd>.

type Crumb = { name: string; path: string };

export function organizationLd(baseUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": siteUrl("/#org", baseUrl),
        name: SITE_NAME,
        url: siteUrl("/", baseUrl),
        logo: siteUrl("/icon.svg", baseUrl),
        description: SITE_SUMMARY,
      },
      {
        "@type": "WebSite",
        "@id": siteUrl("/#website", baseUrl),
        name: SITE_NAME,
        url: siteUrl("/", baseUrl),
        publisher: { "@id": siteUrl("/#org", baseUrl) },
        inLanguage: "en",
      },
    ],
  };
}

export function breadcrumbLd(crumbs: readonly Crumb[], baseUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: siteUrl(c.path, baseUrl),
    })),
  };
}

export function faqLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export type CourseLevel = { title: string; topics: readonly { title: string }[] };

/** Course rich result: needs name, description and provider; the syllabus becomes `syllabusSections`. */
export function courseLd(levels: readonly CourseLevel[], baseUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": siteUrl("/modules#course", baseUrl),
    name: "Excel Course: Beginner to Advanced",
    description: STATIC_METADATA.course.description,
    url: siteUrl("/modules", baseUrl),
    inLanguage: "en",
    educationalLevel: "Beginner to Advanced",
    teaches: levels.map((l) => l.title),
    provider: { "@type": "Organization", name: SITE_NAME, sameAs: siteUrl("/", baseUrl) },
    syllabusSections: levels.map((l) => ({
      "@type": "Syllabus",
      name: l.title,
      description: l.topics.map((t) => t.title).join("; "),
    })),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: "PT10H",
    },
    offers: { "@type": "Offer", category: "Partially Free", url: siteUrl("/pricing", baseUrl) },
  };
}

export function articleLd(
  article: { slug: string; title: string; description: string; fn: string },
  baseUrl?: string,
) {
  const url = siteUrl(`/learn/${article.slug}`, baseUrl);
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    about: `Excel ${article.fn} function`,
    proficiencyLevel: "Beginner",
    inLanguage: "en",
    author: { "@type": "Organization", name: SITE_NAME, url: siteUrl("/", baseUrl) },
    publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl("/", baseUrl) },
  };
}

// ---------------------------------------------------------------------------
// llms.txt (https://llmstxt.org): a plain-markdown map of the site for LLM crawlers.

export function buildLlmsTxt(input: {
  baseUrl?: string;
  articles: readonly { slug: string; title: string; description: string }[];
  levels: readonly CourseLevel[];
}): string {
  const u = (path: string) => siteUrl(path, input.baseUrl);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_SUMMARY}`,
    "",
    "Use it to learn Excel online, take a structured Excel course, or practise Excel exercises with instant answers. Lessons run in the browser (no Excel install needed), work on desktop and phone, and the first lessons are free. The formulas taught work the same in Google Sheets for almost every lesson.",
    "",
    "## Start here",
    `- [Excel Eazy home](${u("/")}): learn Excel by typing real formulas, with instant feedback`,
    `- [Excel course syllabus](${u("/modules")}): ${STATIC_METADATA.course.description}`,
    `- [Excel practice exercises](${u("/excel-exercises")}): ${STATIC_METADATA.exercises.description}`,
    `- [Pricing](${u("/pricing")}): free lessons, then monthly or annual plans`,
    "",
    "## Course outline",
    ...input.levels.map((l) => `- ${l.title}: ${l.topics.map((t) => t.title).join("; ")}`),
    "",
    "## Excel function guides",
    `- [All guides](${u("/learn")}): ${STATIC_METADATA.learn.description}`,
    ...input.articles.map((a) => `- [${a.title}](${u(`/learn/${a.slug}`)}): ${a.description}`),
    "",
    "## Optional",
    `- [Help & FAQ](${u("/help")}): ${STATIC_METADATA.help.description}`,
    `- [Privacy](${u("/privacy")})`,
    `- [Terms](${u("/terms")})`,
    "",
  ];
  return lines.join("\n");
}
