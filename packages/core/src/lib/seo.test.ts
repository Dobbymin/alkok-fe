import { afterEach, describe, expect, it } from "vitest";
import type {
  GuideDetailData,
  NewsDetailData,
  SkillDetailData,
  ToolDetailData,
} from "../types";
import {
  buildGuideJsonLd,
  buildNewsJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildSkillJsonLd,
  buildToolJsonLd,
  buildWebsiteJsonLd,
  serializeJsonLd,
} from "./seo";

describe("seo utilities", () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
  });

  it("escapes < characters in serializeJsonLd to prevent script injection", () => {
    const out = serializeJsonLd({ title: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c/script>");
  });

  it("reflects NEXT_PUBLIC_SITE_URL changes across canonical and JSON-LD builders", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://alkok.kr/";

    const orgLd = buildOrganizationJsonLd();
    expect(orgLd["@type"]).toBe("Organization");
    expect(orgLd["@id"]).toBe("https://alkok.kr/#organization");
    expect(orgLd.logo).toEqual({
      "@type": "ImageObject",
      url: "https://alkok.kr/icons/icon-512.png",
      width: 512,
      height: 512,
    });
    expect(orgLd.image).toBe("https://alkok.kr/icons/icon-512.png");

    const ld = buildWebsiteJsonLd();
    expect(ld["@type"]).toBe("WebSite");
    expect(ld.url).toBe("https://alkok.kr");
    expect(ld.potentialAction.target).toBe(
      "https://alkok.kr/search?q={search_term_string}",
    );

    const meta = buildPageMetadata({
      title: "테스트",
      description: "설명",
      path: "/guides",
      type: "article",
      category: "업무 활용 가이드",
    });
    expect(meta.alternates?.canonical).toBe("https://alkok.kr/guides");
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({
        url: expect.stringContaining("https://alkok.kr/api/og?"),
        width: 1200,
        height: 630,
      }),
    ]);
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "테스트",
      description: "설명",
      images: [expect.stringContaining("https://alkok.kr/api/og?")],
    });

    const guideLd = buildGuideJsonLd({
      slug: "g1",
      title: "가이드",
      summary: "요약",
      prompts: [{ id: "p1", title: "1단계", variables: [], expectedOutput: "결과" }],
      commonMistakes: [
        {
          id: "m1",
          category: "SECURITY",
          title: "보안 주의",
          mistake: "기밀 입력",
          prevention: "마스킹 후 입력",
        },
      ],
    } as unknown as GuideDetailData);
    expect(guideLd[0]?.mainEntityOfPage).toBe("https://alkok.kr/guides/g1");
    expect(guideLd[3]?.["@type"]).toBe("FAQPage");

    const toolLd = buildToolJsonLd({
      slug: "t1",
      title: "도구",
      summary: "요약",
      officialUrl: "https://example.com",
      providerName: "OpenAI",
      hasFreePlan: true,
      pricingSummary: "무료 플랜 제공",
      platforms: ["Web", "iOS"],
      gettingStartedSteps: [{ step: 1, title: "가입", description: "계정 생성" }],
      faq: [{ question: "무료인가요?", answer: "네, 무료 플랜이 있습니다." }],
    } as unknown as ToolDetailData);
    const toolBreadcrumb = toolLd[1] as { itemListElement?: Array<{ item: string }> };
    expect(toolBreadcrumb.itemListElement?.[2]?.item).toBe("https://alkok.kr/tools/t1");
    expect(toolLd[2]?.["@type"]).toBe("HowTo");
    expect(toolLd[3]?.["@type"]).toBe("FAQPage");

    const skillLd = buildSkillJsonLd({
      slug: "s1",
      title: "스킬",
      summary: "요약",
      authorName: "leopard627",
      repositoryUrl: "https://github.com/example/skill",
      workflowSteps: [{ step: 1, title: "진단", description: "curl 확인" }],
      faq: [{ question: "어디에 설치하나요?", answer: "~/.agents/skills" }],
    } as unknown as SkillDetailData);
    const skillBreadcrumb = skillLd[1] as { itemListElement?: Array<{ item: string }> };
    expect(skillLd[0]?.["@type"]).toBe("SoftwareApplication");
    expect(skillBreadcrumb.itemListElement?.[2]?.item).toBe("https://alkok.kr/skills/s1");
    expect(skillLd[2]?.["@type"]).toBe("HowTo");
    expect(skillLd[3]?.["@type"]).toBe("FAQPage");

    const newsLd = buildNewsJsonLd({
      slug: "n1",
      title: "소식",
      summary: "요약",
      sourceUrl: "https://example.com/news",
    } as unknown as NewsDetailData);
    const newsArticle = newsLd[0] as { mainEntityOfPage?: string; isBasedOn?: string };
    expect(newsArticle.mainEntityOfPage).toBe("https://alkok.kr/news/n1");
    expect(newsArticle.isBasedOn).toBe("https://example.com/news");
  });
});
