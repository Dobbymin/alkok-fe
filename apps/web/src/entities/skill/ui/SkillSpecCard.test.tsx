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
  it("renders title link, slug/kind/difficulty line, and bookmark slot without footer", () => {
    render(
      <SkillSpecCard
        skill={mockSkill}
        bookmarkSlot={<button type="button">북마크</button>}
      />,
    );

    const titleLink = screen.getByRole("link", {
      name: "한국 취업·이직 통합 코칭 플러그인",
    });
    expect(titleLink).toHaveAttribute("href", "/skills/plugin-jobstack");
    expect(screen.getByText("jobstack")).toBeInTheDocument();
    expect(screen.getByText(/플러그인 · 실무/)).toBeInTheDocument();
    expect(screen.queryByText("thesun4sky")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "북마크" })).toBeInTheDocument();
  });

  it("shows first expected output, hides block when empty", () => {
    const { rerender } = render(
      <SkillSpecCard
        skill={{
          ...mockSkill,
          expectedOutputs: [{ order: "1", title: "이력서 초안", description: "" }],
        }}
      />,
    );
    expect(screen.getByText("얻는 결과")).toBeInTheDocument();
    expect(screen.getByText("이력서 초안")).toBeInTheDocument();

    rerender(<SkillSpecCard skill={mockSkill} />);
    expect(screen.queryByText("얻는 결과")).not.toBeInTheDocument();
  });

  it("dedupes logos, merges names, caps at 4 with +N, and keeps unmapped as text badge", () => {
    render(
      <SkillSpecCard
        skill={{
          ...mockSkill,
          compatibleAgents: [
            "Claude Code",
            "claude.ai",
            "Codex",
            "Cursor",
            "Antigravity",
            "Windsurf",
            "Unknown Agent",
          ],
        }}
      />,
    );
    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.getByAltText("Claude Code, claude.ai")).toHaveAttribute(
      "src",
      "/agents/claude.svg",
    );
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByText("Unknown Agent")).toBeInTheDocument();
  });
});
