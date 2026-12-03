import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SkillDetailData } from "@alkok/core";
import { TooltipProvider } from "@alkok/ui";
import { skillApi } from "@/entities/skill";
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

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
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

  it("workDomain prop 을 API 로 고정 전달하고 도메인 제목·칩 활성 상태를 표시한다", async () => {
    const list = vi.spyOn(skillApi, "list").mockResolvedValue({
      data: [makeSkill(1)],
      meta: { page: 1, limit: 50, total: 1, totalPages: 1, hasNext: false },
    });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <SkillsListPage workDomain="career" />
        </TooltipProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "취업·이직 스킬" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "취업·이직" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "전체" })).toHaveAttribute("href", "/skills");
    expect(screen.queryByLabelText("업무 도메인 필터")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(list).toHaveBeenCalledWith(expect.objectContaining({ workDomain: "career" })),
    );
  });

  it("fetchNextPage 실패 시 오류 알림을 표시하고 기존 목록을 유지한다", async () => {
    vi.spyOn(skillApi, "list").mockImplementation(async (params) => {
      const page = params?.page ?? 1;
      if (page === 2) {
        throw new Error("network failure");
      }
      return {
        data: [makeSkill(1)],
        meta: { page: 1, limit: 50, total: 2, totalPages: 2, hasNext: true },
      };
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SkillsListPage />
        </TooltipProvider>
      </QueryClientProvider>,
    );

    await userEvent.click(await screen.findByRole("button", { name: "더 보기" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "다음 목록을 불러오지 못했습니다.",
    );
    expect(screen.getByText("스킬 1")).toBeInTheDocument();
  });

  it("모바일 도메인 칩 scrollIntoView 는 마운트·workDomain 변경 시에만 호출된다", async () => {
    const scrollIntoView = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      vi.spyOn(skillApi, "list").mockImplementation(async (params) => {
        const page = params?.page ?? 1;
        return {
          data: [makeSkill(page)],
          meta: { page, limit: 50, total: 2, totalPages: 2, hasNext: page < 2 },
        };
      });

      const { rerender } = render(
        <QueryClientProvider client={new QueryClient()}>
          <TooltipProvider>
            <SkillsListPage workDomain="career" />
          </TooltipProvider>
        </QueryClientProvider>,
      );

      expect(scrollIntoView).toHaveBeenCalledTimes(1);

      await userEvent.click(await screen.findByRole("button", { name: "더 보기" }));
      expect(await screen.findByText("스킬 2")).toBeInTheDocument();
      expect(scrollIntoView).toHaveBeenCalledTimes(1);

      rerender(
        <QueryClientProvider client={new QueryClient()}>
          <TooltipProvider>
            <SkillsListPage workDomain="research" />
          </TooltipProvider>
        </QueryClientProvider>,
      );

      expect(scrollIntoView).toHaveBeenCalledTimes(2);
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});
