import { describe, expect, it } from "vitest";
import { formatContentTitle } from "./format-content-title";

describe("formatContentTitle", () => {
  it("swaps 'English (한글)' to '한글 (English)'", () => {
    expect(
      formatContentTitle("Anthropic PPTX (프레젠테이션 생성·편집·분석 스킬)"),
    ).toBe("프레젠테이션 생성·편집·분석 스킬 (Anthropic PPTX)");
  });

  it("keeps English-only titles", () => {
    expect(formatContentTitle("ChatGPT")).toBe("ChatGPT");
  });

  it("keeps titles that already start with Korean", () => {
    expect(formatContentTitle("회의록 자동 요약 가이드 (Notion)")).toBe(
      "회의록 자동 요약 가이드 (Notion)",
    );
  });
});
