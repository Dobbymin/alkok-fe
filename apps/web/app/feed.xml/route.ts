import { getSiteUrl, type ContentSummary } from "@alkok/core";
import { fetchSyndicationCatalog } from "../_lib/public-syndication";

export const dynamic = "force-dynamic";

const MAX_FEED_ITEMS = 50;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getItemDate(item: ContentSummary): Date {
  const raw = item.publishedAt ?? item.updatedAt ?? item.createdAt;
  const parsed = raw ? new Date(raw) : new Date(0);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const { guides, tools, skills, news } = await fetchSyndicationCatalog();

  const merged = [
    ...guides.map((item) => ({ item, prefix: "/guides", category: "업무 가이드" })),
    ...tools.map((item) => ({ item, prefix: "/tools", category: "AI 도구·모델" })),
    ...skills.map((item) => ({ item, prefix: "/skills", category: "플러그인·스킬" })),
    ...news.map((item) => ({ item, prefix: "/news", category: "AI 소식" })),
  ]
    .sort((a, b) => getItemDate(b.item).getTime() - getItemDate(a.item).getTime())
    .slice(0, MAX_FEED_ITEMS);

  const lastBuildDate =
    merged.length > 0 ? getItemDate(merged[0]!.item).toUTCString() : new Date().toUTCString();

  const itemsXml = merged
    .map(({ item, prefix, category }) => {
      const link = `${siteUrl}${prefix}/${item.slug}`;
      const pubDate = getItemDate(item).toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <description>${escapeXml(item.summary)}</description>`,
        `      <category>${escapeXml(category)}</category>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>알콕(Alkok) · AI 정보, 알맹이만 콕.</title>",
    `    <link>${escapeXml(siteUrl)}</link>`,
    "    <description>실무 직장인을 위한 AI 업무 활용 가이드, AI 도구·모델 비교, AI 플러그인·스킬, 최신 AI 소식</description>",
    "    <language>ko</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
