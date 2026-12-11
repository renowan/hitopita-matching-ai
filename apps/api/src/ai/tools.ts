import type Anthropic from "@anthropic-ai/sdk";
import { desc } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "../db/client";
import { items } from "../db/schema";

/**
 * AI に渡すツール。アプリの題材に合わせて差し替える。
 *
 * 方針:
 * - 事実（DB の中身）はツールで取らせる。プロンプトにデータを丸ごと入れない
 * - 重い判定・集計はサーバー（packages/shared の純粋関数）で行い、AI には結果だけ渡す
 * - 書き込みは「提案」にとどめ、保存は人が画面で確認してから通常の API で行う
 * - 入力は strict なスキーマで宣言し、実行前に zod でも検証する
 */
export const AI_TOOLS: Anthropic.Beta.BetaToolUnion[] = [
  {
    name: "list_items",
    description: "登録されているアイテムを新しい順に返す。件数を聞かれたときや、内容を確認するときに使う。",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        limit: { type: "integer", description: "最大件数（1〜50）" },
      },
      required: ["limit"],
      additionalProperties: false,
    },
  },
];

/** 画面に出す「AI が何をしたか」の表示名 */
export const TOOL_ACTIVITY: Record<string, string> = {
  list_items: "アイテムの一覧を確認",
};

export type ToolContext = { db: Db };
export type ToolOutput = { content: string; isError?: boolean };

const listInput = z.object({ limit: z.number().int().min(1).max(50) });

export async function executeTool(name: string, input: unknown, ctx: ToolContext): Promise<ToolOutput> {
  try {
    switch (name) {
      case "list_items": {
        const { limit } = listInput.parse(input);
        const rows = await ctx.db.select().from(items).orderBy(desc(items.createdAt)).limit(limit);
        // トークン節約のため、AI に必要な項目だけを短い形で返す
        return { content: JSON.stringify(rows.map((r) => ({ title: r.title, body: r.body }))) };
      }
      default:
        return { content: `不明なツールです: ${name}`, isError: true };
    }
  } catch (e) {
    if (e instanceof z.ZodError) {
      return { content: `入力が不正です: ${e.issues.map((i) => `${i.path.join(".")} ${i.message}`).join(" / ")}`, isError: true };
    }
    throw e;
  }
}
