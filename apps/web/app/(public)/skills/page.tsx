import type { Metadata } from "next";
import { buildPageMetadata } from "@alkok/core";
import { SkillsListPage } from "@/views/skills";
import { fetchSkillsCatalog } from "../../_lib/public-catalog";

export const metadata: Metadata = buildPageMetadata({
  title: "플러그인 · 스킬 · MCP 디렉터리",
  description:
    "AI 에이전트용 스킬·플러그인·MCP의 설치 방법, 예시 요청, 비개발자 웹 AI 대안을 비교하세요.",
  path: "/skills",
  category: "플러그인·스킬",
});

export default async function Page() {
  const res = await fetchSkillsCatalog();
  return <SkillsListPage initialSkills={res?.data ?? []} />;
}
