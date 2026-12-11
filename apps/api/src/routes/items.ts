import { createItemSchema } from "@app/shared";
import { desc } from "drizzle-orm";
import { Hono } from "hono";
import { createDb } from "../db/client";
import { toItem } from "../db/mappers";
import { items } from "../db/schema";
import type { AppEnv } from "../env";
import { validate } from "../lib/validator";

/** サンプルの CRUD。アプリの題材に合わせて差し替える */
export const itemRoutes = new Hono<AppEnv>()
  .get("/", async (c) => {
    const rows = await createDb(c.env.DATABASE_URL).select().from(items).orderBy(desc(items.createdAt)).limit(100);
    return c.json({ items: rows.map(toItem) });
  })
  .post("/", validate("json", createItemSchema), async (c) => {
    const [row] = await createDb(c.env.DATABASE_URL).insert(items).values(c.req.valid("json")).returning();
    return c.json({ item: toItem(row!) }, 201);
  });
