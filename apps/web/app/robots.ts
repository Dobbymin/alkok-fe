import type { MetadataRoute } from "next";
import { getSiteUrl } from "@alkok/core";

export const dynamic = "force-dynamic";

const PUBLIC_ALLOW = [
  "/",
  "/guides",
  "/tools",
  "/skills",
  "/news",
  "/api/og/",
  "/llms.txt",
  "/llms-full.txt",
  "/feed.xml",
];

const PRIVATE_DISALLOW = ["/vault", "/settings", "/api"];

const AI_AND_SEARCH_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Yeti",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
