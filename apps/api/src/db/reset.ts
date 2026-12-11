import { SEED_ITEMS } from "@app/shared";
import type { Db } from "./client";
import { items } from "./schema";

/**
 * デモデータを初期状態に戻す（全削除 → シードを投入）。
 * neon-http の batch は1トランザクションで実行されるので、途中失敗で中途半端な状態にならない。
 */
export async function resetDemoData(db: Db) {
  await db.batch([db.delete(items), db.insert(items).values(SEED_ITEMS)]);
  return { items: SEED_ITEMS.length };
}
