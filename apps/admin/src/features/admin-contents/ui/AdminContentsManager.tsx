"use client";

import { Archive, CheckCircle2, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type {
  ContentSummary,
  ContentType,
  PublishStatus,
  VerificationStatus,
} from "@alkok/core";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  type DataTableColumn,
} from "@alkok/ui";
import {
  useAdminContentsList,
  useArchiveAdminContent,
  useCreateAdminContent,
  useDeleteAdminContent,
  useVerifyAdminContent,
} from "../model/useAdminContents";
import { formatContentTitle } from "../model/format-content-title";
import { AdminContentFormDialog } from "./AdminContentFormDialog";

const VERIFICATION_FILTER_LABELS: Record<VerificationStatus | "ALL", string> = {
  ALL: "전체 유효성",
  VALID: "유효",
  NEEDS_REVIEW: "확인 필요",
  EXPIRED: "만료",
};

const VERIFICATION_LABEL: Record<
  VerificationStatus,
  { label: string; variant: "valid" | "review" | "expired" }
> = {
  VALID: { label: "유효", variant: "valid" },
  NEEDS_REVIEW: { label: "확인 필요", variant: "review" },
  EXPIRED: { label: "만료", variant: "expired" },
};

export const AdminContentsManager = () => {
  const [typeFilter, setTypeFilter] = useState<ContentType | "ALL">("ALL");
  const [publishFilter, setPublishFilter] = useState<PublishStatus | "ALL">("ALL");
  const [verificationFilter, setVerificationFilter] = useState<
    VerificationStatus | "ALL"
  >("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useAdminContentsList({
    type: typeFilter === "ALL" ? "" : typeFilter,
    publishStatus: publishFilter === "ALL" ? "" : publishFilter,
    verificationStatus: verificationFilter === "ALL" ? "" : verificationFilter,
    page,
  });

  const createMutation = useCreateAdminContent();
  const verifyMutation = useVerifyAdminContent();
  const archiveMutation = useArchiveAdminContent();
  const deleteMutation = useDeleteAdminContent();

  const rows = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  const columns: DataTableColumn<ContentSummary>[] = [
    {
      key: "type",
      header: "유형",
      cell: (row) => <Badge variant="secondary">{row.type}</Badge>,
    },
    {
      key: "title",
      header: "제목",
      cell: (row) => (
        <div className="max-w-56">
          <p className="truncate font-medium text-foreground">{formatContentTitle(row.title)}</p>
          <p className="truncate text-xs text-muted-foreground">{row.slug}</p>
        </div>
      ),
    },
    {
      key: "publishStatus",
      header: "발행",
      cell: (row) => <Badge variant="outline">{row.publishStatus}</Badge>,
    },
    {
      key: "verificationStatus",
      header: "유효성",
      cell: (row) => {
        const meta = VERIFICATION_LABEL[row.verificationStatus];
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: "verifiedAt",
      header: "확인일",
      cell: (row) => (
        <span className="tabular-nums text-xs text-muted-foreground">
          {row.verifiedAt ? row.verifiedAt.slice(0, 10) : "-"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "작업",
      cell: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => verifyMutation.mutate(row.id)}
            disabled={verifyMutation.isPending}
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            확인 완료
          </Button>
          {row.publishStatus !== "ARCHIVED" ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => archiveMutation.mutate(row.id)}
              disabled={archiveMutation.isPending}
              aria-label={`${formatContentTitle(row.title)} 보관`}
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => deleteMutation.mutate(row.id)}
            disabled={deleteMutation.isPending}
            aria-label={`${formatContentTitle(row.title)} 삭제`}
          >
            <Trash2 className="h-3.5 w-3.5 text-destructive" strokeWidth={1.75} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">콘텐츠 통합 관리</h1>
          <p className="text-sm text-muted-foreground">
            가이드·도구·소식 수동 등록, 확인 완료(verifiedAt 갱신), 보관 상태를 관리합니다.
          </p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          새 콘텐츠 작성
        </Button>
      </div>

      <FilterBar>
        <Select
          value={typeFilter}
          onValueChange={(v) => {
            setTypeFilter(v as ContentType | "ALL");
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="유형 필터" className="h-9 w-32">
            <SelectValue placeholder="유형">
              {typeFilter === "ALL" ? "전체 유형" : typeFilter}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 유형</SelectItem>
            <SelectItem value="GUIDE">GUIDE</SelectItem>
            <SelectItem value="TOOL">TOOL</SelectItem>
            <SelectItem value="SKILL">SKILL</SelectItem>
            <SelectItem value="NEWS">NEWS</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={publishFilter}
          onValueChange={(v) => {
            setPublishFilter(v as PublishStatus | "ALL");
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="발행 상태 필터" className="h-9 w-36">
            <SelectValue placeholder="발행 상태">
              {publishFilter === "ALL" ? "전체 발행 상태" : publishFilter}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 발행 상태</SelectItem>
            <SelectItem value="DRAFT">DRAFT</SelectItem>
            <SelectItem value="IN_REVIEW">IN_REVIEW</SelectItem>
            <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
            <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={verificationFilter}
          onValueChange={(v) => {
            setVerificationFilter(v as VerificationStatus | "ALL");
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="유효성 필터" className="h-9 w-36">
            <SelectValue placeholder="유효성">
              {VERIFICATION_FILTER_LABELS[verificationFilter]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(VERIFICATION_FILTER_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      <div className="min-h-[180px]">
        {isLoading ? (
          <div
            role="status"
            aria-label="콘텐츠 목록 불러오는 중"
            className="space-y-2 rounded-lg border border-border bg-card p-3"
          >
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <span className="sr-only">콘텐츠 목록을 불러오고 있습니다.</span>
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <DataTable
            compact
            columns={columns}
            rows={rows}
            getRowKey={(r) => r.id}
            emptyState={
              <EmptyState
                title="등록된 콘텐츠가 없습니다."
                description="새 콘텐츠 작성 버튼으로 가이드·도구·소식을 추가해 보세요."
              />
            }
          />
        )}
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label="콘텐츠 목록 페이지"
          className="flex items-center justify-end gap-2"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            이전
          </Button>
          <span className="tabular-nums text-xs text-muted-foreground" aria-live="polite">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
          >
            다음
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </nav>
      ) : null}

      <AdminContentFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        isPending={createMutation.isPending}
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
};
