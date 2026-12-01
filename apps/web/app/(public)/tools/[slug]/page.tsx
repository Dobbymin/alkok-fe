import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata, buildToolJsonLd } from "@alkok/core";
import { JsonLdScript } from "@alkok/ui";
import { ToolDetailPage } from "@/views/tools";
import { fetchToolBySlug } from "../../../_lib/public-catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchToolBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return buildPageMetadata({
    title: res.data.title,
    description: res.data.summary,
    path: `/tools/${slug}`,
    category: "AI 도구·모델",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await fetchToolBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return (
    <>
      <JsonLdScript data={buildToolJsonLd(res.data)} />
      <ToolDetailPage tool={res.data} />
    </>
  );
}
