import type { Metadata } from "next";
import { env } from "../config";
import type {
  FaqItem,
  GuideDetailData,
  NewsDetailData,
  SkillDetailData,
  ToolDetailData,
} from "../types";

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function getOrganizationId(siteUrl: string): string {
  return `${siteUrl}/#organization`;
}

function buildFaqPageJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOgImageUrl(options?: {
  title?: string;
  description?: string;
  category?: string;
}): string {
  const baseUrl = env.siteUrl.replace(/\/$/, "");
  const params = new URLSearchParams();
  const title = options?.title?.replace(/\s+/g, " ").trim();
  const description = options?.description?.replace(/\s+/g, " ").trim();
  const category = options?.category?.replace(/\s+/g, " ").trim();

  if (title) params.set("title", title.slice(0, 90));
  if (description) params.set("description", description.slice(0, 140));
  if (category) params.set("category", category.slice(0, 30));

  const qs = params.toString();
  return qs ? `${baseUrl}/api/og?${qs}` : `${baseUrl}/api/og`;
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  category?: string;
  ogImageUrl?: string;
}): Metadata {
  const baseUrl = env.siteUrl.replace(/\/$/, "");
  const canonical = `${baseUrl}${options.path.startsWith("/") ? options.path : `/${options.path}`}`;
  const imageUrl =
    options.ogImageUrl ??
    buildOgImageUrl({
      title: options.title,
      description: options.description,
      category: options.category,
    });

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical,
      types: {
        "application/rss+xml": "/feed.xml",
      },
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonical,
      siteName: "알콕(Alkok)",
      locale: "ko_KR",
      type: options.type ?? "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: options.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [imageUrl],
    },
  };
}

export function buildOrganizationJsonLd() {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  const logoUrl = `${siteUrl}/icons/icon-512.png`;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": getOrganizationId(siteUrl),
    name: "알콕(Alkok)",
    alternateName: "Alkok",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
      width: 512,
      height: 512,
    },
    image: logoUrl,
  };
}

export function buildWebsiteJsonLd() {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "알콕(Alkok)",
    alternateName: "Alkok",
    inLanguage: "ko-KR",
    url: siteUrl,
    publisher: {
      "@id": getOrganizationId(siteUrl),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildGuideJsonLd(guide: GuideDetailData) {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  const url = `${siteUrl}/guides/${guide.slug}`;
  const promptSteps =
    guide.prompts?.map((prompt, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: prompt.title,
      text: prompt.expectedOutput || prompt.tips || prompt.title,
    })) ?? [];
  const checklistSteps =
    guide.verificationChecklist?.map((item, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: item,
      text: item,
    })) ?? [];
  const steps = promptSteps.length > 0 ? promptSteps : checklistSteps;

  const nodes: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.summary,
      image: buildOgImageUrl({ title: guide.title, category: "업무 활용 가이드" }),
      inLanguage: "ko-KR",
      datePublished: guide.publishedAt ?? guide.createdAt ?? undefined,
      dateModified: guide.verifiedAt ?? guide.updatedAt ?? guide.publishedAt ?? undefined,
      publisher: { "@id": getOrganizationId(siteUrl) },
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: guide.title,
      description: guide.summary,
      ...(steps.length > 0 ? { step: steps } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "업무 가이드", item: `${siteUrl}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];

  if (guide.commonMistakes?.length) {
    nodes.push(
      buildFaqPageJsonLd(
        guide.commonMistakes.map((item) => ({
          question: `${item.title}: ${item.mistake}`,
          answer: item.prevention,
        })),
      ),
    );
  }

  return nodes;
}

export function buildToolJsonLd(tool: ToolDetailData) {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  const url = `${siteUrl}/tools/${tool.slug}`;
  const nodes: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: tool.title,
      description: tool.summary,
      image: buildOgImageUrl({ title: tool.title, category: "AI 도구·모델" }),
      applicationCategory: "BusinessApplication",
      inLanguage: "ko-KR",
      url: tool.officialUrl,
      ...(tool.platforms?.length ? { operatingSystem: tool.platforms.join(", ") } : {}),
      ...(tool.providerName ? { brand: { "@type": "Brand", name: tool.providerName } } : {}),
      ...(tool.hasFreePlan || tool.pricingSummary
        ? {
            offers: {
              "@type": "Offer",
              ...(tool.hasFreePlan ? { price: "0", priceCurrency: "KRW" } : {}),
              ...(tool.pricingSummary ? { description: tool.pricingSummary } : {}),
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "AI 도구·모델", item: `${siteUrl}/tools` },
        { "@type": "ListItem", position: 3, name: tool.title, item: url },
      ],
    },
  ];

  if (tool.gettingStartedSteps?.length) {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `${tool.title} 시작하기`,
      description: tool.summary,
      step: tool.gettingStartedSteps.map((s) => ({
        "@type": "HowToStep",
        position: s.step,
        name: s.title,
        text: s.description,
      })),
    });
  }

  if (tool.faq?.length) {
    nodes.push(buildFaqPageJsonLd(tool.faq));
  }

  return nodes;
}

export function buildSkillJsonLd(skill: SkillDetailData) {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  const url = `${siteUrl}/skills/${skill.slug}`;
  const nodes: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: skill.title,
      description: skill.summary,
      image: buildOgImageUrl({ title: skill.title, category: "플러그인·스킬" }),
      applicationCategory: "DeveloperApplication",
      inLanguage: "ko-KR",
      url,
      ...(skill.repositoryUrl ? { codeRepository: skill.repositoryUrl } : {}),
      ...(skill.authorName ? { author: { "@type": "Person", name: skill.authorName } } : {}),
      ...(skill.license ? { license: skill.license } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "플러그인·스킬", item: `${siteUrl}/skills` },
        { "@type": "ListItem", position: 3, name: skill.title, item: url },
      ],
    },
  ];

  if (skill.workflowSteps?.length) {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `${skill.title} 실행 워크플로`,
      description: skill.summary,
      step: skill.workflowSteps.map((s) => ({
        "@type": "HowToStep",
        position: s.step,
        name: s.title,
        text: s.description,
      })),
    });
  }

  if (skill.faq?.length) {
    nodes.push(buildFaqPageJsonLd(skill.faq));
  }

  return nodes;
}

export function buildNewsJsonLd(news: NewsDetailData) {
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  const url = `${siteUrl}/news/${news.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: news.title,
      description: news.summary,
      image: buildOgImageUrl({ title: news.title, category: "최신 AI 소식" }),
      inLanguage: "ko-KR",
      datePublished: news.publishedAt ?? news.createdAt ?? undefined,
      dateModified: news.verifiedAt ?? news.updatedAt ?? undefined,
      publisher: { "@id": getOrganizationId(siteUrl) },
      ...(news.sourceUrl ? { isBasedOn: news.sourceUrl } : {}),
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "AI 소식", item: `${siteUrl}/news` },
        { "@type": "ListItem", position: 3, name: news.title, item: url },
      ],
    },
  ];
}
