import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection, NextResponse } from "next/server";
import { isSafeToken, parseThemeCss, updateThemeCss, type ThemeTokens } from "@/lib/dev/theme-css";

/**
 * 開発サーバー専用: /dev の調整パネルから theme.css を読み書きする。
 * 本番（next build 後）は 404。書き込めるのは :root / .dark ブロックの --name: value; だけ。
 */
const THEME_PATH = path.join(process.cwd(), "src/app/theme.css");
const isDev = process.env.NODE_ENV === "development";

export async function GET() {
  await connection();
  if (!isDev) return new NextResponse(null, { status: 404 });
  return NextResponse.json({ tokens: parseThemeCss(await readFile(THEME_PATH, "utf8")) });
}

function parseChanges(body: unknown): ThemeTokens | null {
  if (typeof body !== "object" || body === null) return null;
  const out: ThemeTokens = { light: {}, dark: {} };
  for (const mode of ["light", "dark"] as const) {
    const map = (body as Record<string, unknown>)[mode];
    if (map === undefined) continue;
    if (typeof map !== "object" || map === null) return null;
    for (const [name, value] of Object.entries(map)) {
      if (typeof value !== "string" || !isSafeToken(name, value)) return null;
      out[mode][name] = value;
    }
  }
  return out;
}

export async function POST(req: Request) {
  if (!isDev) return new NextResponse(null, { status: 404 });
  // JSON 以外は受けない（他サイトからのフォーム送信などで書き換えられないように。JSON はプリフライトが必要になる）
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "unsupported_media_type" }, { status: 415 });
  }
  const changes = parseChanges(await req.json().catch(() => null));
  if (!changes) return NextResponse.json({ error: "invalid_tokens" }, { status: 400 });
  const next = updateThemeCss(await readFile(THEME_PATH, "utf8"), changes);
  await writeFile(THEME_PATH, next);
  return NextResponse.json({ tokens: parseThemeCss(next) });
}
