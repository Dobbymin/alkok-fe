"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@alkok/core";
import { Button } from "../primitives/Button";
import { toast } from "../primitives/SonnerToaster";

export interface CopyableCodeBlockProps {
  title?: string;
  code: string;
  renderedCode?: ReactNode;
  copyLabel?: string;
  copiedMessage?: string;
  className?: string;
}

export const CopyableCodeBlock = ({
  title,
  code,
  renderedCode,
  copyLabel = "복사",
  copiedMessage = "프롬프트를 복사했습니다.",
  className,
}: CopyableCodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const resetTimerRef = useRef<number | undefined>(undefined);

  const handleCopy = async () => {
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setCopyFailed(false);
      toast.success(copiedMessage);
      // 연속 클릭 시 이전 타이머가 "복사됨"을 일찍 되돌리지 않게 한다.
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
      toast.error("자동 복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.");
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-prompt-border bg-prompt-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-prompt-border px-4 py-2">
        <span className="text-xs font-semibold text-foreground">
          {title ?? "코드 / 프롬프트"}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          aria-label={copied ? "복사 완료" : `${title ?? "내용"} ${copyLabel}`}
          className="h-11 gap-2 px-3 text-xs md:h-8"
        >
          {copied ? (
            <>
              <Check
                className="h-3.5 w-3.5 text-status-valid-fg"
                strokeWidth={2}
                absoluteStrokeWidth
                aria-hidden="true"
              />
              <span>복사됨</span>
            </>
          ) : (
            <>
              <Copy
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                absoluteStrokeWidth
                aria-hidden="true"
              />
              <span>{copyLabel}</span>
            </>
          )}
        </Button>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "클립보드에 복사되었습니다." : ""}
      </span>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-foreground select-all whitespace-pre-wrap break-words">
        <code>{renderedCode ?? code}</code>
      </pre>
      {copyFailed ? (
        <p className="border-t border-prompt-border bg-status-review-bg px-4 py-2 text-xs text-status-review-fg">
          브라우저 복사 권한이 제한되어 있습니다. 위 영역을 길게 눌러 직접 복사해 주세요.
        </p>
      ) : null}
    </div>
  );
};
