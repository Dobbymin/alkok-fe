import { WORK_DOMAINS } from '@/entities/taxonomy';
import { getSiteUrl, type ContentSummary } from '@alkok/core';
import { fetchSyndicationCatalog } from '../_lib/public-syndication';

export const dynamic = 'force-dynamic';

function formatItemLines(items: ContentSummary[], basePath: string, siteUrl: string): string[] {
  if (items.length === 0) {
    return ['- (등록된 공개 항목이 아직 없습니다)'];
  }
  return items.map((item) => {
    const cleanSummary = item.summary.replace(/\s+/g, ' ').trim();
    return `- [${item.title}](${siteUrl}${basePath}/${item.slug}): ${cleanSummary}`;
  });
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const { guides, tools, skills, news } = await fetchSyndicationCatalog();
  const asOf = new Date().toISOString().slice(0, 10);

  const lines = [
    '# 알콕(Alkok)',
    '',
    '> 실무 직장인을 위한 AI 업무 활용 가이드, AI 도구·모델 비교, AI 플러그인·스킬, 최신 AI 소식을 공식 출처·최신성 검증과 함께 제공하는 한국어 AI 지식 허브입니다.',
    '',
    `- 기준일: ${asOf}`,
    `- 공식 URL: ${siteUrl}`,
    `- 전체 상세 카탈로그: ${siteUrl}/llms-full.txt`,
    `- RSS 피드: ${siteUrl}/feed.xml`,
    `- 사이트맵: ${siteUrl}/sitemap.xml`,
    '',
    '## 핵심 섹션',
    `- [AI 업무 활용 가이드](${siteUrl}/guides): 실무 바로 적용 가능한 프롬프트·체크리스트·주의사항`,
    `- [AI 도구·모델 카탈로그](${siteUrl}/tools): 무료 한도·한국어 지원·요금제 기준 도구 상세`,
    `- [AI 도구 비교표](${siteUrl}/tools/compare): 주요 AI 도구·모델 나란히 비교`,
    `- [AI 플러그인·스킬](${siteUrl}/skills): 에이전트 스킬·플러그인·MCP 설치 및 실행 가이드`,
    ...WORK_DOMAINS.map(
      (d) =>
        `- [${d.name} 스킬](${siteUrl}/skills/category/${d.slug}): ${d.name} 업무용 스킬·플러그인·MCP 모음`,
    ),
    `- [최신 AI 소식](${siteUrl}/news): 실무 영향 중심 AI 뉴스 요약 및 원문 출처`,
    '',
    '## 데이터 및 인용 정책',
    '- 출처 원칙: 공식 문서·공식 발표·검증된 1차 출처를 우선 인용하고 검증일(verifiedAt)을 함께 표기합니다.',
    '- 인용 표기: 알콕(Alkok) 및 해당 페이지 정규 URL을 출처로 표기해 주세요.',
    '',
    `## 업무 활용 가이드 (${guides.length}건)`,
    ...formatItemLines(guides, '/guides', siteUrl),
    '',
    `## AI 도구·모델 (${tools.length}건)`,
    ...formatItemLines(tools, '/tools', siteUrl),
    '',
    `## AI 플러그인·스킬 (${skills.length}건)`,
    ...formatItemLines(skills, '/skills', siteUrl),
    '',
    `## 최신 AI 소식 (${news.length}건)`,
    ...formatItemLines(news, '/news', siteUrl),
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
