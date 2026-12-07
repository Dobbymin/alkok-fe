import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildGuideJsonLd, buildPageMetadata } from '@alkok/core';
import { JsonLdScript } from '@alkok/ui';
import { GuideDetailPage } from '@/views/guides';
import { fetchGuidePromptSpec } from '../../../_lib/public-ai-spec';
import { fetchGuideBySlug } from '../../../_lib/public-catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchGuideBySlug(slug);
  if (!res?.data) {
    notFound();
  }
  return buildPageMetadata({
    title: res.data.title,
    description: res.data.summary,
    path: `/guides/${slug}`,
    type: 'article',
    category: '업무 활용 가이드',
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [res, promptSpec] = await Promise.all([fetchGuideBySlug(slug), fetchGuidePromptSpec(slug)]);
  if (!res?.data) {
    notFound();
  }
  return (
    <>
      <JsonLdScript data={buildGuideJsonLd(res.data)} />
      <GuideDetailPage guide={res.data} promptSpec={promptSpec} />
    </>
  );
}
