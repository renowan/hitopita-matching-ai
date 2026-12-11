/**
 * theme.css の読み書き（/dev の調整パネル用）
 * 対象は `:root { ... }`（ライト）と `.dark { ... }`（ダーク）のブロックの `--name: value;` だけ。
 * `@theme inline` など他の部分には触れない。
 */

export type ThemeMode = "light" | "dark";
export type TokenMap = Record<string, string>;
export type ThemeTokens = Record<ThemeMode, TokenMap>;

const BLOCK_RE: Record<ThemeMode, RegExp> = {
  light: /^:root\s*\{/m,
  dark: /^\.dark\s*\{/m,
};

/** ブロック本体（{ と } の間）の位置 */
function findBlock(css: string, mode: ThemeMode): { start: number; end: number } | null {
  const m = BLOCK_RE[mode].exec(css);
  if (!m) return null;
  const start = m.index + m[0].length;
  const end = css.indexOf("}", start);
  return end === -1 ? null : { start, end };
}

const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");

export function parseThemeCss(css: string): ThemeTokens {
  const tokens: ThemeTokens = { light: {}, dark: {} };
  for (const mode of ["light", "dark"] as const) {
    const block = findBlock(css, mode);
    if (!block) continue;
    for (const decl of stripComments(css.slice(block.start, block.end)).split(";")) {
      const m = /^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(decl);
      if (m) tokens[mode][m[1]!] = m[2]!;
    }
  }
  return tokens;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const TOKEN_NAME_RE = /^--[a-z0-9-]+$/;
/** 値に ; { } や改行・コメントを含めない（ブロックを壊さないため） */
export const TOKEN_VALUE_RE = /^[^;{}\n\r]+$/;

export function isSafeToken(name: string, value: string): boolean {
  return TOKEN_NAME_RE.test(name) && TOKEN_VALUE_RE.test(value) && !value.includes("/*") && value.length <= 200;
}

/** 値を書き換える。ブロックにない名前は末尾に足す。コメントや並び順はそのまま */
export function updateThemeCss(css: string, changes: Partial<ThemeTokens>): string {
  let out = css;
  for (const mode of ["light", "dark"] as const) {
    const entries = Object.entries(changes[mode] ?? {});
    if (entries.length === 0) continue;
    const block = findBlock(out, mode);
    if (!block) throw new Error(`theme.css に ${mode === "light" ? ":root" : ".dark"} のブロックがありません`);
    let body = out.slice(block.start, block.end);
    const added: string[] = [];
    for (const [name, value] of entries) {
      if (!isSafeToken(name, value)) throw new Error(`不正なトークン: ${name}`);
      const re = new RegExp(`(^|[\\s;])(${escapeRe(name)}\\s*:\\s*)([^;]*)(;)`, "m");
      if (re.test(body)) body = body.replace(re, (_, pre: string, head: string, _old: string, semi: string) => `${pre}${head}${value}${semi}`);
      else added.push(`  ${name}: ${value};`);
    }
    if (added.length > 0) body = `${body.replace(/\s*$/, "")}\n\n${added.join("\n")}\n`;
    out = out.slice(0, block.start) + body + out.slice(block.end);
  }
  return out;
}

/** コピー用の差分 CSS（theme.css に手で貼る場合） */
export function toCssSnippet(changes: ThemeTokens): string {
  const parts: string[] = [];
  const block = (selector: string, map: TokenMap) => {
    const lines = Object.entries(map).map(([n, v]) => `  ${n}: ${v};`);
    if (lines.length) parts.push(`${selector} {\n${lines.join("\n")}\n}`);
  };
  block(":root", changes.light);
  block(".dark", changes.dark);
  return parts.join("\n\n");
}
