import { z } from "zod";

/**
 * サンプルのドメインモデル。アプリごとに差し替える。
 * スキーマ（zod）と型はここに置き、web と API の両方で同じものを使う。
 */
export const ITEM_LIMITS = { title: 100, body: 2000 } as const;

export const createItemSchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください").max(ITEM_LIMITS.title),
  body: z.string().trim().max(ITEM_LIMITS.body).default(""),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;

export type Item = {
  id: string;
  title: string;
  body: string;
  createdBy: "manual" | "ai";
  createdAt: string;
};

/** デモデータ（初期状態）。リセットのたびにこれを入れ直す */
export const SEED_ITEMS: CreateItemInput[] = [
  { title: "サンプル 1", body: "雛形のサンプルデータです" },
  { title: "サンプル 2", body: "アプリの題材に合わせて差し替えてください" },
];
