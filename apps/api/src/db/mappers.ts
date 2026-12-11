import type { Item } from "@app/shared";
import type { items } from "./schema";

/** DB の行 → API で返す形（日時は ISO 文字列に揃える） */
export function toItem(row: typeof items.$inferSelect): Item {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdBy: row.createdBy === "ai" ? "ai" : "manual",
    createdAt: row.createdAt.toISOString(),
  };
}
