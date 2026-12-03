import { describe, expect, it } from "vitest";
import { formatContentTitle } from "./format-content-title";

describe("formatContentTitle", () => {
  it("swaps 'English (한글)' to '한글 (English)'", () => {
    expect(
      formatContentTitle("Anthropic PPTX (프레젠테이션 생성·편집·분석 스킬)"),
    ).toBe("프레젠테이션 생성·편집·분석 스킬 (Anthropic PPTX)");
  });

  it("swaps when the English part contains Korean", () => {
    expect(
      formatContentTitle(
        "Google 공식 GA4 MCP (로컬 실행·프라이버시 최우선 Admin/Data API MCP)",
      ),
    ).toBe("로컬 실행·프라이버시 최우선 Admin/Data API MCP (Google 공식 GA4 MCP)");
  });

  it("keeps titles with inline parentheses not at the end", () => {
    const title = "Vercel, 구조화 출력(Structured Output) 개발 패턴 공개";
    expect(formatContentTitle(title)).toBe(title);
  });

  it("keeps English-only titles", () => {
    expect(formatContentTitle("ChatGPT")).toBe("ChatGPT");
  });

  it("keeps titles that already start with Korean", () => {
    expect(formatContentTitle("뤼튼 (Wrtn)")).toBe("뤼튼 (Wrtn)");
  });
});
