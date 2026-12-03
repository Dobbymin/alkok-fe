// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { serverApiGet } from "@alkok/core/server";

vi.mock("@alkok/core/server", () => ({ serverApiGet: vi.fn() }));

describe("public-catalog", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.mocked(serverApiGet).mockReset();
  });

  it("fetchSkillsCatalog 와 fetchSkillsCatalogByDomain 은 validOnly=true 로 조회한다", async () => {
    vi.mocked(serverApiGet).mockResolvedValue({ data: [], meta: { total: 0 } });
    const { fetchSkillsCatalog, fetchSkillsCatalogByDomain } = await import(
      "./public-catalog"
    );

    await fetchSkillsCatalog();
    await fetchSkillsCatalogByDomain("career");

    expect(vi.mocked(serverApiGet)).toHaveBeenNthCalledWith(
      1,
      "/api/v1/skills?limit=50&sort=recommended&validOnly=true",
      { revalidate: 60 },
    );
    expect(vi.mocked(serverApiGet)).toHaveBeenNthCalledWith(
      2,
      "/api/v1/skills?limit=50&sort=recommended&validOnly=true&workDomain=career",
      { revalidate: 60 },
    );
  });

  it("스킬은 meta.hasNext 가 끝날 때까지 다중 페이지를 이어 받는다", async () => {
    vi.mocked(serverApiGet).mockImplementation(async (path) => {
      if (!path.startsWith("/api/v1/skills")) return { data: [] };
      const pageMatch = path.match(/page=(\d+)/);
      const page = pageMatch ? Number(pageMatch[1]) : 1;
      return {
        data: [{ id: `s${page}` }],
        meta: { total: 3, hasNext: page < 3 },
      };
    });

    const { fetchHomeCatalog } = await import("./public-catalog");
    const catalog = await fetchHomeCatalog();

    expect(catalog.skills?.map((s) => s.id)).toEqual(["s1", "s2", "s3"]);
    expect(catalog.skillsTotal).toBe(3);
  });

  it("fetchAllSkillsCatalog 는 MAX_SKILL_PAGES(20) 상한에서 루프를 중단한다", async () => {
    vi.mocked(serverApiGet).mockImplementation(async (path) => {
      if (!path.startsWith("/api/v1/skills")) return { data: [] };
      const pageMatch = path.match(/page=(\d+)/);
      const page = pageMatch ? Number(pageMatch[1]) : 1;
      return {
        data: [{ id: `s${page}` }],
        meta: { total: 1500, hasNext: true },
      };
    });

    const { fetchHomeCatalog } = await import("./public-catalog");
    const catalog = await fetchHomeCatalog();

    expect(catalog.skills).toHaveLength(20);
    expect(catalog.skills?.[0]?.id).toBe("s1");
    expect(catalog.skills?.[19]?.id).toBe("s20");
  });

  it("fetchAllSkillsCatalog 는 중간 페이지 실패(null) 시 break 하고 기존 수집분을 반환한다", async () => {
    vi.mocked(serverApiGet).mockImplementation(async (path) => {
      if (!path.startsWith("/api/v1/skills")) return { data: [] };
      const pageMatch = path.match(/page=(\d+)/);
      const page = pageMatch ? Number(pageMatch[1]) : 1;
      if (page === 2) return null;
      return {
        data: [{ id: `s${page}` }],
        meta: { total: 120, hasNext: true },
      };
    });

    const { fetchHomeCatalog } = await import("./public-catalog");
    const catalog = await fetchHomeCatalog();

    expect(catalog.skills?.map((s) => s.id)).toEqual(["s1"]);
  });
});
