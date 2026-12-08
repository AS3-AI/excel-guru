import { getArticles } from "@/lib/learn";
import { getSyllabus } from "@/lib/lessons";
import { buildLlmsTxt } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt({ articles: getArticles(), levels: getSyllabus() }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
