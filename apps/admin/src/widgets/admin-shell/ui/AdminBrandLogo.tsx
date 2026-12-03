import Link from "next/link";
import { cn } from "@alkok/core";
import { BrandSymbol } from "@alkok/ui";

export const AdminBrandLogo = ({
  className,
  symbolClassName,
  onClick,
}: {
  className?: string;
  symbolClassName?: string;
  onClick?: () => void;
}) => (
  <Link
    href="/"
    onClick={onClick}
    className={cn(
      "inline-flex shrink-0 items-center gap-2 rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      className,
    )}
  >
    <BrandSymbol className={symbolClassName} />
    {/* 링크의 접근 가능한 이름은 보이는 텍스트("알콕 운영 콘솔")에서 온다. */}
    <span className="flex flex-col leading-tight">
      <span className="whitespace-nowrap text-base font-bold tracking-tight">알콕</span>
      <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
        운영 콘솔
      </span>
    </span>
  </Link>
);
