// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serverApiGet } from '@alkok/core/server';
import { fetchSyndicationCatalog } from './public-syndication';

vi.mock('@alkok/core/server', () => ({ serverApiGet: vi.fn() }));

describe('fetchSyndicationCatalog', () => {
  beforeEach(() => {
    vi.mocked(serverApiGet).mockReset();
  });

  it('totalPages 없이 hasNext=true 면 2페이지 이후를 순차 조회하고 PUBLISHED 만 남긴다', async () => {
    vi.mocked(serverApiGet).mockImplementation(async (endpoint, options) => {
      if (endpoint !== '/api/v1/skills') {
        return { data: [] };
      }
      const page = (options?.params as { page?: number } | undefined)?.page ?? 1;
      if (page === 1) {
        return {
          data: [
            { id: 's1', slug: 's1', publishStatus: 'PUBLISHED' },
            { id: 's-draft', slug: 's-draft', publishStatus: 'DRAFT' },
          ],
          meta: { hasNext: true },
        };
      }
      if (page === 2) {
        return {
          data: [{ id: 's2', slug: 's2', publishStatus: 'PUBLISHED' }],
          meta: { hasNext: true },
        };
      }
      return {
        data: [{ id: 's3', slug: 's3', publishStatus: 'PUBLISHED' }],
        meta: { hasNext: false },
      };
    });

    const result = await fetchSyndicationCatalog();

    expect(result.skills.map((item) => item.id)).toEqual(['s1', 's2', 's3']);
  });
});
