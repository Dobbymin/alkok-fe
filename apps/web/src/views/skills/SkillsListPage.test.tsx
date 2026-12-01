import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SkillDetailData } from "@alkok/core";
import { TooltipProvider } from "@alkok/ui";
import { skillApi } from "@/entities/skill/api/skill.api";
import SkillsListPage from "./SkillsListPage";

vi.mock("@/features/vault-save", () => ({ BookmarkAction: () => null }));

function makeSkill(n: number) {
  return {
    id: `s${n}`,
    type: "SKILL",
    slug: `skill-${n}`,
    title: `스킬 ${n}`,
    summary: "요약",
    verificationStatus: "VALID",
    sourceType: "OFFICIAL",
    skillKind: "SKILL",
    difficulty: "BEGINNER",
    pricingModel: "FREE",
    compatibleAgents: [],
  } as unknown as SkillDetailData;
}

describe("SkillsListPage", () => {
  it("meta.hasNext 이면 더 보기로 다음 페이지를 이어 붙인다", async () => {
    const list = vi.spyOn(skillApi, "list").mockImplementation(async (params) => {
      const page = params?.page ?? 1;
      return {
        data: [makeSkill(page)],
        meta: { page, limit: 50, total: 2, totalPages: 2, hasNext: page < 2 },
      };
    });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <SkillsListPage />
        </TooltipProvider>
      </QueryClientProvider>,
    );

    await userEvent.click(await screen.findByRole("button", { name: "더 보기" }));

    expect(await screen.findByText("스킬 2")).toBeInTheDocument();
    expect(screen.getByText("스킬 1")).toBeInTheDocument();
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument(),
    );
  });
});
