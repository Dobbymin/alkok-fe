import Link from 'next/link';
import { cn } from '@alkok/core';
import { BrandSymbol } from '@alkok/ui';

export const BrandLogo = ({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) => (
  <Link
    href="/"
    className={cn(
      'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm font-bold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      className,
    )}
    aria-label="알콕 Alkok 홈으로 이동"
  >
    <BrandSymbol />
    {!compact ? (
      <>
        <span className="whitespace-nowrap text-base font-bold">알콕</span>
        <span
          translate="no"
          className="whitespace-nowrap text-xs font-medium text-muted-foreground"
        >
          Alkok
        </span>
      </>
    ) : null}
  </Link>
);
