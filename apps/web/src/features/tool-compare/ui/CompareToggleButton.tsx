"use client";

import { Check, Scale } from "lucide-react";
import { useEffect } from "react";
import { trackEvent } from "@/shared/lib/analytics";
import { Button, toast } from "@alkok/ui";
import { getCompareMaxLimit, useCompareStore } from "../model/compare.store";

export const CompareToggleButton = ({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) => {
  const isSelected = useCompareStore((s) =>
    s.selectedItems.some((i) => i.slug === slug),
  );
  const toggle = useCompareStore((s) => s.toggle);

  useEffect(() => {
    void useCompareStore.persist.rehydrate();
  }, []);

  const handleToggle = () => {
    const wasSelected = isSelected;
    const ok = toggle({ slug, title });
    if (ok) {
      trackEvent("tool_compare_toggle", {
        tool_slug: slug,
        action: wasSelected ? "remove" : "add",
      });
      return;
    }
    const max = getCompareMaxLimit();
    toast.info(`비교함에는 최대 ${max}개까지 담을 수 있어요.`);
  };

  return (
    <Button
      variant={isSelected ? "default" : "outline"}
      size="sm"
      onClick={handleToggle}
      aria-pressed={isSelected}
      className="h-11 gap-1 px-2 text-xs md:h-7"
    >
      {isSelected ? (
        <>
          <Check className="h-3 w-3" strokeWidth={1.75} />
          비교 담김
        </>
      ) : (
        <>
          <Scale className="h-3 w-3" strokeWidth={1.75} />
          비교 담기
        </>
      )}
    </Button>
  );
};
