import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "./env";

describe("AI API env", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(["", "  "])("falls back to default URL for %j", (value) => {
    vi.stubEnv("NEXT_PUBLIC_AI_API_BASE_URL", value);
    vi.stubEnv("INTERNAL_AI_API_BASE_URL", value);
    expect(env.aiApiBaseUrl).toBe("https://ai.dobbymin.cloud");
    expect(env.internalAiApiBaseUrl).toBe("https://ai.dobbymin.cloud");
  });

  it("internal falls back to public URL when empty", () => {
    vi.stubEnv("NEXT_PUBLIC_AI_API_BASE_URL", "https://ai.example.test/");
    vi.stubEnv("INTERNAL_AI_API_BASE_URL", "");
    expect(env.internalAiApiBaseUrl).toBe("https://ai.example.test");
  });
});
