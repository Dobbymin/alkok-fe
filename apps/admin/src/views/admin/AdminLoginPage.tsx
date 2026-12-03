import { Suspense } from "react";
import { AdminLoginForm } from "@/features/admin-auth";
import { Skeleton } from "@alkok/ui";
import { AdminBrandLogo } from "@/widgets/admin-shell";

function AdminLoginSkeleton() {
  return (
    <div
      role="status"
      aria-label="관리자 로그인 화면 불러오는 중"
      className="w-full max-w-md space-y-4 rounded-xl border border-transparent bg-surface-sunken p-6 dark:border-border"
    >
      <div className="space-y-1.5">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-10 w-full" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-10 w-full" />
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-center justify-start bg-background px-6 pt-16 pb-12 sm:pt-[14vh]">
      <AdminBrandLogo className="mb-6" symbolClassName="h-10 w-10" />
      <Suspense fallback={<AdminLoginSkeleton />}>
        <AdminLoginForm />
      </Suspense>
    </main>
  );
}
