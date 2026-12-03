import { getSiteUrl, type ContentSummary } from '@alkok/core';
import { fetchSyndicationCatalog } from '../_lib/public-syndication';

export const dynamic = 'force-dynamic';

function renderDetailedSection(
  heading: string,
  items: ContentSummary[],
  basePath: string,
  siteUrl: string,
): string[] {
  const lines: string[] = [`## ${heading} (${items.length}건)`, ''];
  if (items.length === 0) {
    lines.push('- (등록된 공개 항목이 아직 없습니다)', '');
    return lines;
  }

  for (const item of items) {
    const url = `${siteUrl}${basePath}/${item.slug}`;
    const summary = item.summary.replace(/\s+/g, ' ').trim();
    const verified = item.verifiedAt ? item.verifiedAt.slice(0, 10) : '미기재';
    const updated = (item.updatedAt ?? item.publishedAt ?? '').slice(0, 10) || '미기재';
    const categories = item.categories?.map((c) => c.name).join(', ') || '일반';
    const tags = item.tags?.map((t) => t.name).join(', ');
    const source = item.sourceName ? `${item.sourceName} (${item.sourceUrl})` : item.sourceUrl;

    lines.push(`### ${item.title}`);
    lines.push(`- URL: ${url}`);
    lines.push(`- 요약: ${summary}`);
    lines.push(`- 분류: ${categories}${tags ? ` | 태그: ${tags}` : ''}`);
    lines.push(
      `- 검증 상태: ${item.verificationStatus} (검증일: ${verified}, 최종 갱신: ${updated})`,
    );
    if (source) {
      lines.push(`- 원출처: ${source}`);
    }
    lines.push('');
  }

  return lines;
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const { guides, tools, skills, news } = await fetchSyndicationCatalog();
  const asOf = new Date().toISOString().slice(0, 10);

  const lines = [
    '# 알콕(Alkok) — 전체 공개 카탈로그 인덱스',
    '',
    '> 실무 직장인을 위한 AI 업무 활용 가이드, AI 도구·모델 비교, AI 플러그인·스킬, 최신 AI 소식',
    '',
    `- 기준일: ${asOf}`,
    `- 정규 도메인: ${siteUrl}`,
    `- 요약 안내서: ${siteUrl}/llms.txt`,
    `- RSS 피드: ${siteUrl}/feed.xml`,
    `- 총 공개 문서: ${guides.length + tools.length + skills.length + news.length}건`,
    '',
    ...renderDetailedSection('업무 활용 가이드', guides, '/guides', siteUrl),
    ...renderDetailedSection('AI 도구·모델', tools, '/tools', siteUrl),
    ...renderDetailedSection('AI 플러그인·스킬', skills, '/skills', siteUrl),
    ...renderDetailedSection('최신 AI 소식', news, '/news', siteUrl),
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
