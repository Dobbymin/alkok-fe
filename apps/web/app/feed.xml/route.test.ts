// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentSummary } from "@alkok/core";
import { fetchSyndicationCatalog } from "../_lib/public-syndication";
import { GET } from "./route";

vi.mock("../_lib/public-syndication", () => ({
  fetchSyndicationCatalog: vi.fn(),
}));

function makeItem(
  id: string,
  slug: string,
  title: string,
  publishedAt: string,
): ContentSummary {
  return {
    id,
    type: "NEWS",
    slug,
    title,
    summary: "요약 <script> & 테스트",
    publishStatus: "PUBLISHED",
    verificationStatus: "VALID",
    sourceType: "OFFICIAL",
    sourceUrl: "https://alkok.dobbymin.cloud",
    helpfulCount: 0,
    publishedAt,
  };
}

describe("GET /feed.xml", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders valid RSS 2.0 XML sorted newest first with escaped characters", async () => {
    vi.mocked(fetchSyndicationCatalog).mockResolvedValue({
      guides: [makeItem("g1", "older-guide", "이전 가이드", "2026-11-01T00:00:00.000Z")],
      tools: [],
      skills: [],
      news: [makeItem("n1", "newer-news", "최신 <AI> 소식 & 분석", "2026-12-01T00:00:00.000Z")],
    });

    const response = await GET();
    const xml = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain("최신 &lt;AI&gt; 소식 &amp; 분석");
    expect(xml).toContain("요약 &lt;script&gt; &amp; 테스트");
    expect(xml.indexOf("newer-news")).toBeLessThan(xml.indexOf("older-guide"));
  });
});
