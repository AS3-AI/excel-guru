import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { LEGACY_MODULE_REDIRECTS, MODULES } from "@/lib/modules";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const module = MODULES.find((item) => item.slug === slug);
  if (!module) return {};
  return {
    title: `${module.title} Excel Lessons`,
    robots: { index: false, follow: true },
  };
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const target = LEGACY_MODULE_REDIRECTS[slug];
  if (target) permanentRedirect(target);
  notFound();
}
