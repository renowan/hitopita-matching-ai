/** /dev でトークンを並べるときのグループ分けと、コントラストを確かめる組み合わせ */

export type TokenGroup = { id: string; label: string; note?: string };

export const TOKEN_GROUPS: TokenGroup[] = [
  { id: "brand", label: "Primary", note: "アプリの印象を決める色。solid / hover / 文字 / 枠 / soft（secondary）/ メニューの選択（accent）" },
  { id: "base", label: "ベース", note: "背景・文字・面・線" },
  { id: "backdrop", label: "背景グラデーション", note: "--background の上に重ねる淡い光（左上・右下）" },
  { id: "state", label: "状態" },
  { id: "ai", label: "AI", note: "Primary と別系統にして AI の関与を見分ける" },
  { id: "warning", label: "注意", note: "warning = 黄色の塗り（ボタン）/ warning-subtle = 注意書きの面" },
  { id: "domain", label: "アプリ固有", note: "業務上の意味を持つ色（theme.css に足すとここに出る）" },
  { id: "chart", label: "チャート" },
  { id: "shape", label: "形" },
];

const BASE = new Set([
  "--background", "--foreground", "--card", "--card-foreground", "--popover", "--popover-foreground",
  "--muted", "--muted-foreground",
  "--border", "--input",
]);

export function groupOf(name: string): string {
  if (name === "--radius") return "shape";
  if (/^--(primary|secondary|accent)(-|$)/.test(name) || name === "--ring") return "brand";
  if (BASE.has(name)) return "base";
  if (name.startsWith("--backdrop-")) return "backdrop";
  if (name === "--destructive" || name.startsWith("--danger")) return "state";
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
  ["--secondary", "--secondary-foreground", "soft（secondary）"],
  ["--background", "--primary-text", "outline / ghost の文字"],
  ["--accent", "--accent-foreground", "メニューの選択中"],
  ["--muted", "--muted-foreground", "muted 面の補足"],
  ["--background", "--destructive", "エラー文"],
  ["--danger", "--danger-foreground", "danger ボタン"],
  ["--ai-subtle", "--ai-foreground", "AI の提案"],
  ["--background", "--ai-foreground", "AI のラベル"],
  ["--warning-subtle", "--warning-foreground", "注意書き"],
  ["--warning", "--warning-contrast", "warning ボタン"],
];
