"use client";

import { useMutation } from "@tanstack/react-query";
import { ThumbsUp } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { trackEvent } from "@/shared/lib/analytics";
import { selectIsAuthenticated, useAuthStore } from "@alkok/core";
import { Button, toast } from "@alkok/ui";
import { helpfulApi } from "../api/helpful.api";

export interface HelpfulButtonProps {
  contentId: string;
  initialCount?: number;
  initialHelpful?: boolean;
}

export const HelpfulButton = ({
  contentId,
  initialCount = 0,
  initialHelpful = false,
}: HelpfulButtonProps) => {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  const [isHelpful, setIsHelpful] = useState(initialHelpful);
  const [count, setCount] = useState(initialCount);

  const mutation = useMutation({
    mutationFn: (nextHelpful: boolean) =>
      nextHelpful
        ? helpfulApi.markHelpful(contentId)
        : helpfulApi.unmarkHelpful(contentId),
    onSuccess: (res, nextHelpful) => {
      setIsHelpful(res.data.isHelpful);
      setCount(res.data.helpfulCount);
      trackEvent("content_helpful", {
        content_type: "CONTENT",
        content_id: contentId,
        action: nextHelpful ? "like" : "unlike",
      });
    },
    onError: (err, nextHelpful) => {
      setIsHelpful(!nextHelpful);
      setCount((c) => (nextHelpful ? Math.max(0, c - 1) : c + 1));
      toast.error(
        err instanceof Error ? err.message : "요청 처리에 실패했어요.",
      );
    },
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      toast.info("로그인 후 도움이 되었어요를 남길 수 있어요.", {
        action: {
          label: "로그인",
          onClick: () =>
            router.push(`/login?next=${encodeURIComponent(pathname)}`),
        },
      });
      return;
    }

    const next = !isHelpful;
    setIsHelpful(next);
    setCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
    mutation.mutate(next);
  };

  return (
    <Button
      type="button"
      variant={isHelpful ? "secondary" : "outline"}
      size="sm"
      onClick={handleClick}
      disabled={mutation.isPending}
      aria-pressed={isHelpful}
    >
      <ThumbsUp
        className="h-3.5 w-3.5"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>도움이 되었어요</span>
      <span className="tabular-nums text-xs text-muted-foreground">
        {count}
      </span>
    </Button>
  );
};
