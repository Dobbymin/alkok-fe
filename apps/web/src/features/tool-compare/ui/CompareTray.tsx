"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Badge, Button } from "@alkok/ui";
import { useCompareStore } from "../model/compare.store";

export const CompareTray = () => {
  const items = useCompareStore((s) => s.selectedItems);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);

  useEffect(() => {
    void useCompareStore.persist.rehydrate();
  }, []);

  if (items.length === 0) return null;

  const compareHref = `/tools/compare?slugs=${items.map((i) => i.slug).join(",")}`;

  return (
    <>
      {/* 고정 트레이가 본문 마지막 콘텐츠를 가리지 않도록 같은 높이만큼 흐름 안에 여백을 둔다 */}
      <div aria-hidden="true" className="h-20" />
      <div
        role="region"
        aria-label="선택된 도구 비교 트레이"
        className="fixed inset-x-3 bottom-20 z-30 mx-auto max-w-6xl rounded-xl border border-transparent bg-surface-raised p-2 shadow-elevated md:start-64 md:end-6 md:bottom-4 md:p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="scrollbar-hidden scroll-fade-x flex min-w-0 flex-1 items-center gap-2 -my-3 overflow-x-auto py-3 pe-8">
            <span className="shrink-0 tabular-nums text-xs font-semibold text-foreground">
              비교 선택 ({items.length})
            </span>
            {items.map((item) => (
              <Badge key={item.slug} variant="secondary" className="shrink-0 gap-1 pe-1">
                <span>{item.title}</span>
                <button
                  type="button"
                  aria-label={`${item.title} 비교에서 제거`}
                  onClick={() => remove(item.slug)}
                  className="-my-3 -me-2 inline-flex size-11 items-center justify-center rounded-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:m-0 md:size-auto md:p-1"
                >
                  <X className="h-3 w-3" strokeWidth={2} absoluteStrokeWidth aria-hidden="true" />
                </button>
              </Badge>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 md:gap-2">
            <Button variant="ghost" size="sm" className="h-11 md:h-8" onClick={() => clear()}>
              초기화
            </Button>
            <Button size="sm" className="h-11 md:h-8" asChild>
              <Link href={compareHref}>비교하기</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
