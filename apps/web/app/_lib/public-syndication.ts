import type { ApiEnvelope, ContentSummary } from "@alkok/core";
import { serverApiGet } from "@alkok/core/server";

const MAX_PAGES = 10;
const PAGE_LIMIT = 50;

export interface SyndicationCatalog {
  guides: ContentSummary[];
  tools: ContentSummary[];
  skills: ContentSummary[];
  news: ContentSummary[];
}

async function fetchPublishedByEndpoint(endpoint: string): Promise<ContentSummary[]> {
  try {
    const first = await serverApiGet<ApiEnvelope<ContentSummary[]>>(endpoint, {
      params: { page: 1, limit: PAGE_LIMIT },
      revalidate: 300,
    });
    if (!first?.data?.length) return [];

    const collected: ContentSummary[] = [...first.data];
    if (!first.meta?.hasNext) {
      return collected.filter((item) => item.publishStatus === "PUBLISHED");
    }

    const totalPages =
      first.meta.totalPages ??
      (typeof first.meta.total === "number" && first.meta.total > 0
        ? Math.ceil(first.meta.total / (first.meta.limit || PAGE_LIMIT))
        : 0);

    if (totalPages >= 2) {
      const lastPage = Math.min(MAX_PAGES, totalPages);
      const pages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
      const rest = await Promise.all(
        pages.map((page) =>
          serverApiGet<ApiEnvelope<ContentSummary[]>>(endpoint, {
            params: { page, limit: PAGE_LIMIT },
            revalidate: 300,
          }),
        ),
      );
      for (const res of rest) {
        if (res?.data?.length) collected.push(...res.data);
      }
    } else {
      for (let page = 2; page <= MAX_PAGES; page += 1) {
        const res = await serverApiGet<ApiEnvelope<ContentSummary[]>>(endpoint, {
          params: { page, limit: PAGE_LIMIT },
          revalidate: 300,
        });
        if (!res?.data?.length) break;
        collected.push(...res.data);
        if (!res.meta?.hasNext) break;
      }
    }

    return collected.filter((item) => item.publishStatus === "PUBLISHED");
  } catch {
    return [];
  }
}

export async function fetchSyndicationCatalog(): Promise<SyndicationCatalog> {
  const [guides, tools, skills, news] = await Promise.all([
    fetchPublishedByEndpoint("/api/v1/guides"),
    fetchPublishedByEndpoint("/api/v1/tools"),
    fetchPublishedByEndpoint("/api/v1/skills"),
    fetchPublishedByEndpoint("/api/v1/news"),
  ]);
  return { guides, tools, skills, news };
}
