// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("./compare/og-font", () => ({
  loadKoreanOgFonts: vi.fn().mockResolvedValue([]),
}));

describe("GET /api/og", () => {
  it("renders default branded PNG image with cache headers", async () => {
    const req = new NextRequest("https://alkok.dobbymin.cloud/api/og");
    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(res.headers.get("cache-control")).toContain("s-maxage=86400");

    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(100);
    expect(Array.from(bytes.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("renders dynamic PNG image with title, category, and description params", async () => {
    const req = new NextRequest(
      "https://alkok.dobbymin.cloud/api/og?title=MCP+%EC%8B%A4%EB%AC%B4+%EA%B0%80%EC%9D%B4%EB%93%9C&category=%EC%97%85%EB%AC%B4+%ED%99%9C%EC%9A%A9+%EA%B0%80%EC%9D%B4%EB%93%9C&description=%EC%9A%94%EC%95%BD+%ED%85%8C%EC%8A%A4%ED%8A%B8",
    );
    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");

    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
});
