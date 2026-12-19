import type { MetadataRoute } from "next";
import { buildRobots, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  // Never advertise production sitemap or allow crawling on Vercel preview deployments.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return buildRobots({ baseUrl: siteUrl() });
}
