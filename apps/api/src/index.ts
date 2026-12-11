import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { logger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import type { AppEnv } from "./env";
import { requireSession } from "./lib/auth";
import { aiRoutes } from "./routes/ai";
import { authRoutes } from "./routes/auth";
import { demoRoutes } from "./routes/demo";
import { itemRoutes } from "./routes/items";

/**
 * ブラウザからは Next.js の rewrite 経由（同一オリジン）でアクセスされる前提。
 * そのため CORS は設定せず、Cookie は SameSite=Lax のファーストパーティとして扱える。
 */
const app = new Hono<AppEnv>().basePath("/api");

app.use(logger());
app.use(secureHeaders());
// 巨大なリクエストは早期に弾く
app.use(bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.json({ error: "payload_too_large" }, 413) }));

app.get("/health", (c) => c.json({ ok: true }));

// 認証に必要なシークレットが空だと、どのパスコードも「違う」扱いになり原因が見えない。設定の不備として返す
app.use("*", async (c, next) => {
  const missing = (["DEMO_PASSCODE", "SESSION_SECRET"] as const).filter((key) => !c.env[key]);
  if (missing.length > 0) {
    console.error(`server misconfigured: missing ${missing.join(", ")} (local: pnpm env:sync / prod: wrangler secret put)`);
    return c.json({ error: "server_misconfigured" }, 500);
  }
  await next();
});

app.route("/auth", authRoutes);

// ここから下は要ログイン
app.use("*", requireSession);
app.route("/items", itemRoutes);
app.route("/demo", demoRoutes);
app.route("/ai", aiRoutes);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "internal_error" }, 500);
});

export default app;
