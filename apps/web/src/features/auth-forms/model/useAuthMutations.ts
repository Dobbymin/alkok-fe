"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncLocalVaultToServer, useLocalVaultStore } from "@/entities/vault";
import { trackEvent } from "@/shared/lib/analytics";
import { useAuthStore } from "@alkok/core";
import { toast } from "@alkok/ui";
import { authApi } from "../api/auth.api";

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      authApi.login(payload),
    onSuccess: async (res) => {
      setSession(res.data.accessToken, res.data.user);
      trackEvent("login", { method: "email" });
      toast.success("로그인했어요.");

      try {
        await useLocalVaultStore.persist.rehydrate();
        if (useLocalVaultStore.getState().items.length > 0) {
          const result = await syncLocalVaultToServer(queryClient);
          if (result.syncedCount > 0) {
            toast.success(
              `로컬 보관함 ${result.syncedCount}건을 서버 보관함에 동기화했어요.`,
            );
          }
        }
      } catch {
        // Keep local items intact if sync fails transiently
      }
    },
  });
}

export function useSignupMutation() {
  return useMutation({
    mutationFn: (payload: { email: string; password: string; nickname: string }) =>
      authApi.signup(payload),
    onSuccess: () => {
      trackEvent("sign_up", { method: "email" });
      toast.success("인증 메일을 보냈어요.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "회원가입에 실패했어요.");
    },
  });
}

export function useResendVerificationMutation() {
  return useMutation({
    mutationFn: (email: string) => authApi.resendVerification(email),
    onSuccess: () => {
      toast.success("인증 메일을 다시 보냈어요.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "메일 재발송에 실패했어요.");
    },
  });
}

export function useDeleteAccountMutation() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: () => authApi.deleteAccount(),
    onSuccess: () => {
      clearSession();
      toast.success("회원 탈퇴를 마쳤어요.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "회원 탈퇴에 실패했어요.");
    },
  });
}
