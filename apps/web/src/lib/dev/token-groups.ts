/** /dev でトークンを並べるときのグループ分けと、コントラストを確かめる組み合わせ */

export type TokenGroup = { id: string; label: string; note?: string };

export const TOKEN_GROUPS: TokenGroup[] = [
  { id: "brand", label: "Primary", note: "アプリの印象を決める色" },
  { id: "base", label: "ベース", note: "背景・文字・面・線" },
  { id: "state", label: "状態" },
  { id: "ai", label: "AI", note: "Primary と別系統にして AI の関与を見分ける" },
  { id: "warning", label: "注意" },
  { id: "domain", label: "アプリ固有", note: "業務上の意味を持つ色（theme.css に足すとここに出る）" },
  { id: "chart", label: "チャート" },
  { id: "shape", label: "形" },
];

const BASE = new Set([
  "--background", "--foreground", "--card", "--card-foreground", "--popover", "--popover-foreground",
  "--secondary", "--secondary-foreground", "--muted", "--muted-foreground", "--accent", "--accent-foreground",
  "--border", "--input",
]);

export function groupOf(name: string): string {
  if (name === "--radius") return "shape";
  if (["--primary", "--primary-foreground", "--ring"].includes(name)) return "brand";
  if (BASE.has(name)) return "base";
  if (name === "--destructive") return "state";
  if (name.startsWith("--chart-")) return "chart";
  if (name === "--ai" || name.startsWith("--ai-")) return "ai";
  if (name === "--warning" || name.startsWith("--warning-")) return "warning";
  return "domain";
}

/** [背景, 文字, 用途]。文字を読ませる組み合わせはコントラスト 4.5 以上が目安 */
export const CONTRAST_PAIRS: [string, string, string][] = [
  ["--background", "--foreground", "本文"],
  ["--background", "--muted-foreground", "補足テキスト"],
  ["--card", "--card-foreground", "カード"],
  ["--primary", "--primary-foreground", "Primary ボタン"],
  ["--secondary", "--secondary-foreground", "Secondary"],
  ["--muted", "--muted-foreground", "muted 面の補足"],
  ["--background", "--destructive", "エラー文"],
  ["--ai-subtle", "--ai-foreground", "AI の提案"],
  ["--background", "--ai-foreground", "AI のラベル"],
  ["--warning", "--warning-foreground", "注意"],
];
