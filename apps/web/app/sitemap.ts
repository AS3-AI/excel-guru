import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/learn";
import { getLesson, getOrder } from "@/lib/lessons";
import { buildSitemap, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteUrl();
  const articles = getArticles();
  return buildSitemap({
    baseUrl,
    learnSlugs: articles.map((article) => article.slug),
    lessonIds: getOrder().filter((id) => getLesson(id) !== null),
  });
}
