import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata, buildSkillJsonLd } from "@alkok/core";
import { JsonLdScript } from "@alkok/ui";
import { SkillDetailPage } from "@/views/skills";
import { fetchSkillPromptSpec } from "../../../_lib/public-ai-spec";
import { fetchSkillBySlug } from "../../../_lib/public-catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchSkillBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return buildPageMetadata({
    title: res.data.title,
    description: res.data.summary,
    path: `/skills/${slug}`,
    category: "플러그인·스킬",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [res, promptSpec] = await Promise.all([
    fetchSkillBySlug(slug),
    fetchSkillPromptSpec(slug),
  ]);
  if (!res?.data) {
    notFound();
  }
  return (
    <>
      <JsonLdScript data={buildSkillJsonLd(res.data)} />
      <SkillDetailPage skill={res.data} promptSpec={promptSpec} />
    </>
  );
}
