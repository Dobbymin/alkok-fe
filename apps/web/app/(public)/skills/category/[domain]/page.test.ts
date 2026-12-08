// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { generateStaticParams } from './page';

vi.mock('../../../../_lib/public-catalog', () => ({
  fetchSkillsCatalogByDomain: vi.fn(),
}));
vi.mock('@/views/skills', () => ({ SkillsListPage: () => null }));

describe('skills category route', () => {
  it('8개 업무 도메인 slug 만 정적 생성한다', () => {
    expect(generateStaticParams()).toHaveLength(8);
    expect(generateStaticParams()).toContainEqual({ domain: 'career' });
    expect(generateStaticParams()).toContainEqual({ domain: 'legal' });
  });

  it('미지 slug 는 notFound 로 404 처리한다', async () => {
    const { default: Page } = await import('./page');
    await expect(Page({ params: Promise.resolve({ domain: 'nope' }) })).rejects.toThrow();
  });
});
