"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "./client";

export const queryKeys = {
  auth: ["auth"] as const,
  items: ["items"] as const,
};

export function useAuth() {
  return useQuery({ queryKey: queryKeys.auth, queryFn: () => api.me().then((r) => r.authenticated), staleTime: Infinity });
}

/**
 * ログイン状態を確定させる。
 * 初回表示では「ログイン済みか」の確認と ?code= の自動ログインが同時に走る。
 * 確認の応答（未ログイン）があとから届くと、ログイン成功を上書きしてしまうので、先に取り消す。
 */
export async function setAuthenticated(qc: QueryClient, value: boolean) {
  await qc.cancelQueries({ queryKey: queryKeys.auth });
  qc.setQueryData(queryKeys.auth, value);
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.login, onSuccess: () => setAuthenticated(qc, true) });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      qc.clear();
      return setAuthenticated(qc, false);
    },
  });
}

export function useItems() {
  return useQuery({ queryKey: queryKeys.items, queryFn: api.items });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.items }),
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function useResetDemo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.resetDemo,
    onSuccess: () => {
      toast.success("デモデータを初期状態に戻しました");
      return qc.invalidateQueries({ queryKey: queryKeys.items });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function useAiChat() {
  return useMutation({ mutationFn: api.aiChat });
}
