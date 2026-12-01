import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildNewsJsonLd, buildPageMetadata } from "@alkok/core";
import { JsonLdScript } from "@alkok/ui";
import { NewsDetailPage } from "@/views/news";
import { fetchNewsBySlug } from "../../../_lib/public-catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchNewsBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return buildPageMetadata({
    title: res.data.title,
    description: res.data.summary,
    path: `/news/${slug}`,
    type: "article",
    category: "최신 AI 소식",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await fetchNewsBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return (
    <>
      <JsonLdScript data={buildNewsJsonLd(res.data)} />
      <NewsDetailPage news={res.data} />
    </>
  );
}
