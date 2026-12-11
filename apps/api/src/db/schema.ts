import { sql } from "drizzle-orm";
import { check, date, integer, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

/**
 * サンプルのテーブル。アプリの題材に合わせて差し替える。
 * 値の制約は zod（入力検証）だけでなく DB の check 制約でも持つ。
 */
export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 100 }).notNull(),
    body: text("body").notNull().default(""),
    createdBy: varchar("created_by", { length: 16 }).notNull().default("manual"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [check("items_created_by_valid", sql`${t.createdBy} in ('manual', 'ai')`)],
);

/**
 * AI の日別利用量（共通。消さない）。
 * Anthropic 側の上限とは別に、アプリ側でも1日のリクエスト数・トークン数に上限を設けるために使う。
 */
export const aiUsage = pgTable("ai_usage", {
  /** アプリのタイムゾーンでの日付 */
  day: date("day", { mode: "string" }).primaryKey(),
  requests: integer("requests").notNull().default(0),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});
