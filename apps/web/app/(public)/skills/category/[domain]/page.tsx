import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORK_DOMAINS } from "@/entities/taxonomy";
import { SkillsListPage } from "@/views/skills";
import { buildPageMetadata } from "@alkok/core";
import { fetchSkillsCatalogByDomain } from "../../../../_lib/public-catalog";

export const dynamicParams = false;

export const generateStaticParams = () =>
  WORK_DOMAINS.map((d) => ({ domain: d.slug }));

const findDomain = (slug: string) => WORK_DOMAINS.find((d) => d.slug === slug);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain } = await params;
  const found = findDomain(domain);
  if (!found) notFound();
  return buildPageMetadata({
    title: `${found.name} 스킬`,
    description: `${found.name} 업무에 바로 쓰는 AI 스킬·플러그인·MCP의 설치 방법과 예시 요청을 비교하세요.`,
    path: `/skills/category/${domain}`,
    category: "플러그인·스킬",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  if (!findDomain(domain)) notFound();
  const res = await fetchSkillsCatalogByDomain(domain);
  return <SkillsListPage initialSkills={res?.data ?? []} workDomain={domain} />;
}
