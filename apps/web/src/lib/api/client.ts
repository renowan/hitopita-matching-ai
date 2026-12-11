import type { AiChatRequest, AiChatResponse, CreateItemInput, Item } from "@app/shared";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: { error?: string; message?: string; [key: string]: unknown },
  ) {
    super(body.error ?? `HTTP ${status}`);
  }
}

/** API は常に同一オリジンの /api/*（Next の rewrite で Workers に転送される） */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

export const api = {
  me: () => request<{ authenticated: boolean }>("/auth/me"),
  login: (passcode: string) => request<{ ok: true }>("/auth/login", { method: "POST", body: JSON.stringify({ passcode }) }),
  logout: () => request<{ ok: true }>("/auth/logout", { method: "POST" }),
  items: () => request<{ items: Item[] }>("/items").then((r) => r.items),
  createItem: (body: CreateItemInput) =>
    request<{ item: Item }>("/items", { method: "POST", body: JSON.stringify(body) }).then((r) => r.item),
  aiChat: (body: AiChatRequest) => request<AiChatResponse>("/ai/chat", { method: "POST", body: JSON.stringify(body) }),
  resetDemo: () => request<{ ok: true }>("/demo/reset", { method: "POST" }),
};

/** ログイン失敗の文言。パスコード違いと、サーバー側の問題（未起動・設定不備）を区別する */
export function loginErrorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 401) return "パスコードが違います";
    if (e.status === 429) return "試行が多すぎます。1分ほど待ってからお試しください";
    if (e.body.error === "server_misconfigured") return "サーバーの設定に不備があります（API のログを確認してください）";
    if (e.status < 500) return `ログインできませんでした（${e.status}）`;
  }
  // fetch 自体の失敗や、API が起動していないときのプロキシの 5xx
  return "サーバーに接続できません。時間をおいて再度お試しください";
}

/** API エラーを画面に出す文言にする。サーバーが message を返していればそれを優先する */
export function errorMessage(e: unknown): string {
  if (!(e instanceof ApiError)) return "通信に失敗しました。時間をおいて再度お試しください";
  if (typeof e.body.message === "string") return e.body.message;
  if (e.status === 400) return "入力内容に誤りがあります";
  return `エラーが発生しました（${e.status}）`;
}
