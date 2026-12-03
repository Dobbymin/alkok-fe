"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { WORK_DOMAINS } from "@/entities/taxonomy";
import { useAuthStore } from "@alkok/core";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FieldGroup,
  Input,
  ToggleGroup,
  ToggleGroupItem,
  toast,
} from "@alkok/ui";
import { authApi } from "../api/auth.api";
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordFormValues,
  type UpdateProfileFormValues,
} from "../model/auth-forms.schema";
import { useDeleteAccountMutation } from "../model/useAuthMutations";

export const SettingsForms = () => {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const { theme, setTheme } = useTheme();

  const [interests, setInterests] = useState<string[]>(
    user?.interestCategorySlugs ?? [],
  );
  const [deleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useDeleteAccountMutation();

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      nickname: user?.nickname ?? "",
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
    },
  });

  useEffect(() => {
    profileForm.reset({ nickname: user?.nickname ?? "" });
  }, [user?.nickname, profileForm]);

  const handleSaveProfile = async (values: UpdateProfileFormValues) => {
    try {
      const res = await authApi.updateProfile(values.nickname.trim());
      updateUser(res.data);
      toast.success("프로필을 저장했어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "프로필 저장에 실패했어요.");
    }
  };

  const handleSaveInterests = async () => {
    try {
      const res = await authApi.updateInterests(interests);
      updateUser(res.data);
      toast.success("관심 업무 도메인을 저장했어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "관심 도메인 저장에 실패했어요.");
    }
  };

  const handleChangePassword = async (values: ChangePasswordFormValues) => {
    try {
      await authApi.updatePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      toast.success("비밀번호를 변경했어요.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "비밀번호 변경에 실패했어요.");
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync();
      setDeleteOpen(false);
      router.replace("/");
    } catch {
      // onError in useDeleteAccountMutation handles toast feedback
    }
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle as="h2">프로필 설정</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            onSubmit={profileForm.handleSubmit(handleSaveProfile)}
          >
            <FieldGroup
              htmlFor="settings-nickname"
              label="닉네임"
              error={profileForm.formState.errors.nickname?.message}
              errorId="settings-nickname-error"
            >
              <div className="flex gap-2">
                <Input
                  id="settings-nickname"
                  className="min-w-0 flex-1"
                  aria-invalid={Boolean(profileForm.formState.errors.nickname)}
                  aria-describedby={
                    profileForm.formState.errors.nickname
                      ? "settings-nickname-error"
                      : undefined
                  }
                  {...profileForm.register("nickname")}
                />
                <Button
                  type="submit"
                  className="shrink-0"
                  disabled={profileForm.formState.isSubmitting}
                >
                  저장
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">관심 업무 도메인</CardTitle>
          <CardDescription>
            선택한 도메인 가이드를 홈 화면 상단에 먼저 보여드려요.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ToggleGroup
            type="multiple"
            value={interests}
            onValueChange={setInterests}
          >
            {WORK_DOMAINS.map((d) => (
              <ToggleGroupItem key={d.slug} value={d.slug}>
                {d.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div>
            <Button onClick={handleSaveInterests}>
              관심 도메인 저장
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">화면 테마</CardTitle>
        </CardHeader>
        <CardContent>
          <ToggleGroup
            type="single"
            value={theme === "dark" ? "dark" : "light"}
            onValueChange={(v) => v && setTheme(v)}
          >
            <ToggleGroupItem value="light">라이트</ToggleGroupItem>
            <ToggleGroupItem value="dark">다크</ToggleGroupItem>
          </ToggleGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">비밀번호 변경</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            onSubmit={passwordForm.handleSubmit(handleChangePassword)}
            className="flex flex-col gap-4"
          >
            <FieldGroup
              htmlFor="cur-pw"
              label="현재 비밀번호"
              required
              error={passwordForm.formState.errors.currentPassword?.message}
              errorId="cur-pw-error"
            >
              <Input
                id="cur-pw"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(
                  passwordForm.formState.errors.currentPassword,
                )}
                aria-describedby={
                  passwordForm.formState.errors.currentPassword
                    ? "cur-pw-error"
                    : undefined
                }
                {...passwordForm.register("currentPassword")}
              />
            </FieldGroup>
            <FieldGroup
              htmlFor="new-pw"
              label="새 비밀번호"
              required
              hint="8자 이상 입력해 주세요."
              error={passwordForm.formState.errors.newPassword?.message}
              errorId="new-pw-error"
            >
              <Input
                id="new-pw"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(passwordForm.formState.errors.newPassword)}
                aria-describedby={
                  passwordForm.formState.errors.newPassword
                    ? "new-pw-error"
                    : undefined
                }
                {...passwordForm.register("newPassword")}
              />
            </FieldGroup>
            <div>
              <Button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
              >
                비밀번호 변경
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border border-status-expired-border">
        <CardHeader>
          <CardTitle as="h2" className="text-status-expired-fg">
            회원 탈퇴
          </CardTitle>
          <CardDescription>
            탈퇴하면 개인 지식 보관함과 모든 개인정보가 즉시 영구 삭제돼요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            회원 탈퇴
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>정말 탈퇴할까요?</DialogTitle>
            <DialogDescription>
              보관함 폴더·태그·북마크·외부 URL 데이터가 모두 영구 삭제되고 복구할 수 없어요.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
            >
              취소
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteMutation.isPending ? "처리 중..." : "영구 탈퇴 확인"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
