import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SkillDetailData } from "@alkok/core";
import { formatSkillCardTitle, SkillSpecCard } from "./SkillSpecCard";

const mockSkill: SkillDetailData = {
  id: "s1",
  type: "SKILL",
  slug: "plugin-jobstack",
  title: "jobstack (한국 취업·이직 통합 코칭 플러그인)",
  summary: "16개 취업 스킬을 하나로 묶은 통합 코칭 플러그인",
  publishStatus: "PUBLISHED",
  verificationStatus: "VALID",
  verifiedAt: "2026-11-30T10:00:00.000Z",
  publishedAt: "2026-11-30T10:00:00.000Z",
  sourceType: "COMMUNITY",
  sourceUrl: "https://github.com/thesun4sky/jobstack",
  sourceName: "thesun4sky",
  helpfulCount: 0,
  skillKind: "PLUGIN",
  skillSlug: "jobstack",
  difficulty: "PRACTICAL",
  pricingModel: "FREE",
  executionVerification: "SOURCE_CHECKED",
  repositoryUrl: "https://github.com/thesun4sky/jobstack",
  compatibleAgents: ["Claude Code", "Claude.ai", "Codex", "Cursor"],
  authorName: "thesun4sky",
  license: "MIT",
  overview: "취업 준비 전 과정을 돕는 통합 플러그인",
  useCases: ["취업 준비"],
  beforeAfter: { beforeItems: [], afterItems: [] },
  prerequisites: [],
  installPrompt: "",
  installGuides: [],
  workflowSteps: [],
  expectedOutputs: [],
  postRunChecklist: [],
  tips: [],
  faq: [],
  fileStructure: [],
  examplePrompts: [],
  relatedSkills: [],
};

describe("formatSkillCardTitle", () => {
  it("extracts Korean title inside trailing parentheses", () => {
    expect(
      formatSkillCardTitle("jobstack (한국 취업·이직 통합 코칭 플러그인)"),
    ).toBe("한국 취업·이직 통합 코칭 플러그인");
  });

  it("keeps original title when parentheses do not contain Hangul", () => {
    expect(formatSkillCardTitle("Some Tool (v2.0)")).toBe("Some Tool (v2.0)");
    expect(formatSkillCardTitle("한국어 단독 제목")).toBe("한국어 단독 제목");
  });
});

describe("SkillSpecCard", () => {
  it("renders Korean title without license badge or verified date text, and places verification in footer", () => {
    render(
      <SkillSpecCard
        skill={mockSkill}
        verificationSlot={<span>유효</span>}
        bookmarkSlot={<button type="button">북마크</button>}
      />,
    );

    const titleLink = screen.getByRole("link", {
      name: "한국 취업·이직 통합 코칭 플러그인",
    });
    expect(titleLink).toHaveAttribute("href", "/skills/plugin-jobstack");
    expect(screen.queryByText(/jobstack/i)).not.toBeInTheDocument();

    expect(screen.getByText("플러그인")).toBeInTheDocument();
    expect(screen.getByText("실무")).toBeInTheDocument();
    expect(screen.queryByText("MIT")).not.toBeInTheDocument();
    expect(screen.queryByText(/확인일/)).not.toBeInTheDocument();

    const author = screen.getByText("thesun4sky");
    const footer = author.parentElement;
    expect(footer).not.toBeNull();
    expect(footer).toHaveTextContent("유효");
    expect(footer).not.toHaveTextContent("북마크");
    expect(screen.getByRole("button", { name: "북마크" })).toBeInTheDocument();
  });
});
