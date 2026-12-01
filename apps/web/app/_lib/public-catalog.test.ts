// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { serverApiGet } from "@alkok/core/server";
import { fetchHomeCatalog } from "./public-catalog";

vi.mock("@alkok/core/server", () => ({ serverApiGet: vi.fn() }));

describe("fetchHomeCatalog", () => {
  it("스킬은 meta.hasNext 가 끝날 때까지 이어 받는다", async () => {
    vi.mocked(serverApiGet).mockImplementation(async (path) => {
      if (!path.startsWith("/api/v1/skills")) return { data: [] };
      const second = path.includes("page=2");
      return {
        data: [{ id: second ? "s2" : "s1" }],
        meta: { total: 2, hasNext: !second },
      };
    });

    const catalog = await fetchHomeCatalog();

    expect(catalog.skills?.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(catalog.skillsTotal).toBe(2);
  });
});
