import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetAuthStore } from "@alkok/core";
import SearchPage from "./SearchPage";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams("q=회의록"),
}));

vi.mock("@/features/quick-search", () => ({
  useUnifiedSearch: () => ({
    isLoading: false,
    isError: false,
    data: { data: { items: [], vaultItems: [] } },
    refetch: vi.fn(),
  }),
}));

describe("SearchPage", () => {
  beforeEach(() => {
    resetAuthStore();
    push.mockClear();
  });

  const renderPage = () =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SearchPage />
      </QueryClientProvider>,
    );

  it("필터 초기화 clears ?q= and returns to the default search screen", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "필터 초기화" }));
    expect(push).toHaveBeenCalledWith("/search");
    expect(screen.getByLabelText("통합 검색어")).toHaveValue("");
  });

  it("submitting an empty query clears ?q=", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("통합 검색어"), { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "검색" }));
    expect(push).toHaveBeenCalledWith("/search");
  });

  it("hides 내 보관함 tab for unauthenticated users", () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <SearchPage />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("tab", { name: "업무 가이드" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "내 보관함" })).not.toBeInTheDocument();
  });
});
