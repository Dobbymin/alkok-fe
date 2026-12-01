"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Folder, FolderPlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateVaultFolderMutation,
  useDeleteVaultFolderMutation,
  useRenameVaultFolderMutation,
  type VaultFolder,
} from "@/entities/vault";
import { cn } from "@alkok/core";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  toast,
} from "@alkok/ui";
import {
  vaultFolderNameSchema,
  type VaultFolderNameFormValues,
} from "../model/vault-manage.schema";

const ALL_FOLDERS_VALUE = "__ALL__";

export interface VaultFolderSidebarProps {
  folders: VaultFolder[];
  selectedFolderId: string;
  onSelectFolder: (folderId: string) => void;
  isLoading?: boolean;
}

export const VaultFolderSidebar = ({
  folders,
  selectedFolderId,
  onSelectFolder,
  isLoading = false,
}: VaultFolderSidebarProps) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  const createFolder = useCreateVaultFolderMutation();
  const renameFolder = useRenameVaultFolderMutation();
  const deleteFolder = useDeleteVaultFolderMutation();

  const createForm = useForm<VaultFolderNameFormValues>({
    resolver: zodResolver(vaultFolderNameSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { name: "" },
  });

  const renameForm = useForm<VaultFolderNameFormValues>({
    resolver: zodResolver(vaultFolderNameSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { name: "" },
  });

  const handleCreate = async (values: VaultFolderNameFormValues) => {
    try {
      await createFolder.mutateAsync(values.name.trim());
      createForm.reset();
      toast.success("폴더를 만들었어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "폴더를 만들지 못했어요.");
    }
  };

  const handleRename = async (values: VaultFolderNameFormValues) => {
    if (!editingId) return;
    try {
      await renameFolder.mutateAsync({
        id: editingId,
        name: values.name.trim(),
      });
      setEditingId(null);
      renameForm.reset();
      toast.success("폴더 이름을 변경했어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "폴더 이름을 변경하지 못했어요.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFolder.mutateAsync(id);
      if (selectedFolderId === id) {
        onSelectFolder("");
      }
      toast.success("폴더를 삭제했어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "폴더를 삭제하지 못했어요.");
    }
  };

  return (
    <aside className="flex flex-col gap-3 rounded-xl border border-transparent bg-surface-sunken p-3 dark:border-border">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-muted-foreground">
          폴더
        </h2>
      </div>

      <div className="flex flex-col gap-1">
        <form
          noValidate
          onSubmit={createForm.handleSubmit(handleCreate)}
          className="flex gap-2"
        >
          <Input
            placeholder="새 폴더 이름"
            aria-label="새 폴더 이름"
            aria-invalid={Boolean(createForm.formState.errors.name)}
            aria-describedby={
              createForm.formState.errors.name ? "vault-folder-create-error" : undefined
            }
            className="min-w-0 flex-1"
            {...createForm.register("name")}
          />
          <Button
            type="submit"
            variant="outline"
            size="icon"
            disabled={createFolder.isPending}
            aria-label="폴더 추가"
            className="shrink-0"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </form>
        {createForm.formState.errors.name ? (
          <p
            id="vault-folder-create-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {createForm.formState.errors.name.message}
          </p>
        ) : null}
      </div>

      {/* Mobile selector */}
      <div className="md:hidden">
        <Select
          value={selectedFolderId || ALL_FOLDERS_VALUE}
          onValueChange={(v) =>
            onSelectFolder(v === ALL_FOLDERS_VALUE ? "" : v)
          }
        >
          <SelectTrigger aria-label="폴더 선택">
            <SelectValue>
              {selectedFolderId ? folders.find((f) => f.id === selectedFolderId)?.name : "전체 항목"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FOLDERS_VALUE}>전체 항목</SelectItem>
            {folders.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Desktop list */}
      <nav aria-label="보관함 폴더" className="hidden flex-col gap-1 md:flex">
        <button
          type="button"
          onClick={() => onSelectFolder("")}
          className={cn(
            "flex items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring",
            selectedFolderId === ""
              ? "bg-accent font-medium text-accent-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2">
            <Folder className="h-4 w-4" aria-hidden="true" />
            전체 항목
          </span>
        </button>

        {isLoading && folders.length === 0 ? (
          <div role="status" aria-label="폴더 목록 불러오는 중" className="flex flex-col gap-1">
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
            <span className="sr-only">폴더 목록을 불러오고 있어요.</span>
          </div>
        ) : (
          folders.map((folder) =>
            editingId === folder.id ? (
              <div key={folder.id} className="flex flex-col gap-1 py-1">
                <form
                  noValidate
                  onSubmit={renameForm.handleSubmit(handleRename)}
                  className="flex items-center gap-1"
                >
                  <Input
                    aria-label="폴더 이름 수정"
                    aria-invalid={Boolean(renameForm.formState.errors.name)}
                    aria-describedby={
                      renameForm.formState.errors.name
                        ? `vault-folder-rename-error-${folder.id}`
                        : undefined
                    }
                    autoFocus
                    {...renameForm.register("name")}
                  />
                  <Button type="submit" className="shrink-0">
                    확인
                  </Button>
                </form>
                {renameForm.formState.errors.name ? (
                  <p
                    id={`vault-folder-rename-error-${folder.id}`}
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {renameForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>
            ) : (
              <div
                key={folder.id}
                className={cn(
                  "group flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors",
                  selectedFolderId === folder.id
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  className="flex flex-1 items-center gap-2 truncate rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                >
                  <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{folder.name}</span>
                </button>
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    aria-label={`${folder.name} 이름 변경`}
                    onClick={() => {
                      setEditingId(folder.id);
                      renameForm.reset({ name: folder.name });
                    }}
                    className="rounded-sm p-1 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${folder.name} 삭제`}
                    onClick={() => handleDelete(folder.id)}
                    className="rounded-sm p-1 text-destructive hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ),
          )
        )}
      </nav>
    </aside>
  );
};
