// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentSummary } from "@alkok/core";
import { fetchSyndicationCatalog } from "../_lib/public-syndication";
import { GET } from "./route";

vi.mock("../_lib/public-syndication", () => ({
  fetchSyndicationCatalog: vi.fn(),
}));

function makeItem(id: string, slug: string, title: string): ContentSummary {
  return {
    id,
    type: "GUIDE",
    slug,
    title,
    summary: "실무 요약   테스트",
    publishStatus: "PUBLISHED",
    verificationStatus: "VALID",
    sourceType: "OFFICIAL",
    sourceUrl: "https://alkok.dobbymin.cloud",
    helpfulCount: 0,
  };
}

describe("GET /llms.txt", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders markdown sections and published items with utf-8 plain text header", async () => {
    vi.mocked(fetchSyndicationCatalog).mockResolvedValue({
      guides: [makeItem("g1", "mcp-guide", "MCP 실무 가이드")],
      tools: [makeItem("t1", "chatgpt", "ChatGPT")],
      skills: [],
      news: [],
    });

    const response = await GET();
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(body).toContain("# 알콕(Alkok)");
    expect(body).toContain("[MCP 실무 가이드]");
    expect(body).toContain("/guides/mcp-guide): 실무 요약 테스트");
    expect(body).toContain("[ChatGPT]");
    expect(body).toContain("/skills/category/career): 취업·이직 업무용");
  });

  it("handles empty catalog gracefully", async () => {
    vi.mocked(fetchSyndicationCatalog).mockResolvedValue({
      guides: [],
      tools: [],
      skills: [],
      news: [],
    });

    const response = await GET();
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("(등록된 공개 항목이 아직 없습니다)");
  });
});
