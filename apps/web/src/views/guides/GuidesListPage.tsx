"use client";

import { useState } from "react";
import { ContentCard, ContentCardSkeleton } from "@/entities/content";
import { useGuidesList } from "@/entities/guide";
import { AI_USES, DIFFICULTY_LABELS, WORK_DOMAINS } from "@/entities/taxonomy";
import { BookmarkAction } from "@/features/vault-save";
import type { ContentSummary, DifficultyLevel, PricingModel } from "@alkok/core";
import {
  Button,
  EmptyState,
  ErrorState,
  FilterBar,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@alkok/ui";

const SORT_LABELS = {
  recommended: "추천순",
  latest: "최신순",
  helpful: "도움됨순",
};

const PRICING_LABELS: Record<PricingModel, string> = {
  FREE: "무료",
  FREEMIUM: "무료+유료",
  PAID: "유료",
};

export interface GuidesListPageProps {
  initialGuides?: ContentSummary[];
}

export default function GuidesListPage({
  initialGuides = [],
}: GuidesListPageProps) {
  const [workDomain, setWorkDomain] = useState("ALL");
  const [aiUse, setAiUse] = useState("ALL");
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "ALL">("ALL");
  const [pricingModel, setPricingModel] = useState<PricingModel | "ALL">("ALL");
  const [sort, setSort] = useState<"recommended" | "latest" | "helpful">("recommended");

  const isDefaultFilter =
    workDomain === "ALL" &&
    aiUse === "ALL" &&
    difficulty === "ALL" &&
    pricingModel === "ALL" &&
    sort === "recommended";

  const query = useGuidesList({
    workDomain: workDomain === "ALL" ? "" : workDomain,
    aiUse: aiUse === "ALL" ? "" : aiUse,
    difficulty: difficulty === "ALL" ? "" : difficulty,
    pricingModel: pricingModel === "ALL" ? "" : pricingModel,
    sort,
  });

  const guides = query.data?.data ?? (isDefaultFilter ? initialGuides : []);
  const showSkeleton = query.isLoading && guides.length === 0;

  const resetFilters = () => {
    setWorkDomain("ALL");
    setAiUse("ALL");
    setDifficulty("ALL");
    setPricingModel("ALL");
    setSort("recommended");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">업무 활용 가이드</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          업무 도메인·용도·난이도별로 바로 복사해 쓰는 실무 가이드를 찾아보세요.
        </p>
      </div>

      <FilterBar
        actions={
          <Select
            value={sort}
            onValueChange={(v) =>
              setSort(v as "recommended" | "latest" | "helpful")
            }
          >
            <SelectTrigger aria-label="정렬 기준" className="h-11 w-full sm:h-9 sm:w-40">
              <SelectValue>{SORT_LABELS[sort]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        <Select value={workDomain} onValueChange={setWorkDomain}>
          <SelectTrigger
            aria-label="업무 도메인 필터"
            className="h-11 w-[calc(50%-0.25rem)] sm:h-9 sm:w-40"
          >
            <SelectValue placeholder="업무 도메인">
              {WORK_DOMAINS.find((d) => d.slug === workDomain)?.name ?? "전체 업무"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 업무</SelectItem>
            {WORK_DOMAINS.map((d) => (
              <SelectItem key={d.slug} value={d.slug}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={aiUse} onValueChange={setAiUse}>
          <SelectTrigger
            aria-label="AI 용도 필터"
            className="h-11 w-[calc(50%-0.25rem)] sm:h-9 sm:w-40"
          >
            <SelectValue placeholder="AI 용도">
              {AI_USES.find((u) => u.slug === aiUse)?.name ?? "전체 용도"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 용도</SelectItem>
            {AI_USES.map((u) => (
              <SelectItem key={u.slug} value={u.slug}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={difficulty}
          onValueChange={(v) => setDifficulty(v as DifficultyLevel | "ALL")}
        >
          <SelectTrigger
            aria-label="난이도 필터"
            className="h-11 w-[calc(50%-0.25rem)] sm:h-9 sm:w-40"
          >
            <SelectValue placeholder="난이도">
              {difficulty === "ALL" ? "전체 난이도" : DIFFICULTY_LABELS[difficulty]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 난이도</SelectItem>
            {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={pricingModel}
          onValueChange={(v) => setPricingModel(v as PricingModel | "ALL")}
        >
          <SelectTrigger
            aria-label="가격 조건 필터"
            className="h-11 w-[calc(50%-0.25rem)] sm:h-9 sm:w-40"
          >
            <SelectValue placeholder="무료/유료">
              {pricingModel === "ALL" ? "전체 가격" : PRICING_LABELS[pricingModel]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 가격</SelectItem>
            {Object.entries(PRICING_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      {showSkeleton ? (
        <div
          role="status"
          aria-label="업무 가이드 불러오는 중"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ContentCardSkeleton key={i} />
          ))}
          <span className="sr-only">업무 가이드를 불러오고 있습니다.</span>
        </div>
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : guides.length === 0 ? (
        <EmptyState
          title="조건에 맞는 가이드가 없습니다."
          description="필터를 초기화해 전체 가이드를 확인해 보세요."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              필터 초기화
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <ContentCard
              key={guide.id}
              item={guide}
              hideTypeBadge
              ctaLabel="가이드 열기"
              bookmarkSlot={
                <BookmarkAction
                  iconOnly
                  contentId={guide.id}
                  title={guide.title}
                  contentType={guide.type}
                  slug={guide.slug}
                  summary={guide.summary}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
