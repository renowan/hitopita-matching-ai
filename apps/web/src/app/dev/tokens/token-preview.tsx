"use client";

import { Section } from "../_components/dev-shell";
import { contrastRatio, parseOklch } from "@/lib/dev/oklch";
import { CONTRAST_PAIRS, groupOf, TOKEN_GROUPS } from "@/lib/dev/token-groups";
import { effectiveValue, tokenNames, useTuner } from "@/lib/dev/tuner-store";
import { cn } from "@/lib/utils";

/** 背景に敷く色ではない（文字色・線）トークン。見本は文字で見せる */
const isForeground = (name: string) => /-foreground$|^--foreground$/.test(name);

export function TokenPreview() {
  const state = useTuner();
  const { mode, base, overrides } = state;
  const names = tokenNames(base).filter((n) => n !== "--radius");

  if (!base) return <p className="text-sm text-muted-foreground">theme.css を読み込み中…</p>;

  return (
    <div className="space-y-12">
      {TOKEN_GROUPS.map((g) => {
        const items = names.filter((n) => groupOf(n) === g.id);
        if (items.length === 0) return null;
        return (
          <Section key={g.id} title={g.label} description={g.note}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {items.map((n) => (
                <div key={n} className="space-y-1">
                  <div
                    className="flex h-14 items-center justify-center rounded-md border text-lg font-bold"
                    style={isForeground(n) ? { color: `var(${n})` } : { background: `var(${n})` }}
                  >
                    {isForeground(n) && "Aa あ"}
                  </div>
                  <p className="flex items-center gap-1 font-mono text-[11px] leading-tight">
                    {n.slice(2)}
                    {n in overrides[mode] && <span className="size-1.5 rounded-full bg-primary" aria-label="変更あり" />}
                  </p>
                  <p className="font-mono text-[10px] leading-tight text-muted-foreground">{effectiveValue(state, mode, n)}</p>
                </div>
              ))}
            </div>
          </Section>
        );
      })}

      <Section title="コントラスト" description="文字を読ませる組み合わせ。WCAG AA は 4.5 以上（大きな文字は 3 以上）">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CONTRAST_PAIRS.map(([bg, fg, label]) => {
            const a = parseOklch(effectiveValue(state, mode, bg) ?? "");
            const b = parseOklch(effectiveValue(state, mode, fg) ?? "");
            if (!a || !b) return null;
            const ratio = contrastRatio(a, b);
            const level = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "NG";
            return (
              <div key={`${bg}${fg}`} className="flex items-center gap-3 rounded-xl border bg-card p-2">
                <div
                  className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md border text-sm font-medium"
                  style={{ background: `var(${bg})`, color: `var(${fg})` }}
                >
                  テキスト
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <p className="font-medium">{label}</p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    {fg.slice(2)} / {bg.slice(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold tabular">{ratio.toFixed(2)}</p>
                  <p className={cn("text-[10px] font-semibold", level === "NG" ? "text-destructive" : level === "AA Large" ? "text-warning-foreground" : "text-muted-foreground")}>
                    {level}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="角丸" description="--radius（= Radix の radius-2）を基準に、Radix Themes と同じ段階を作る（globals.css）">
        <div className="flex flex-wrap items-end gap-4">
          {["sm", "md", "lg", "xl", "2xl", "3xl", "4xl"].map((r) => (
            <div key={r} className="space-y-1 text-center">
              <div className="size-16 border-2 border-primary bg-primary/10" style={{ borderRadius: `var(--radius-${r})` }} />
              <p className="font-mono text-[11px]">{r}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="タイポグラフィ" description="Radix Themes と同じシステムフォント（日本語は OS の標準書体）。数字の桁を揃えるときは tabular">
        <div className="space-y-2 rounded-xl border bg-card p-4">
          <p className="text-2xl font-bold">HitoPita 24px Bold</p>
          <p className="text-lg font-bold">セクション見出し 18px Bold</p>
          <p className="text-base">本文 16px：条件に合う候補を AI が探して、理由と一緒に提案します。</p>
          <p className="text-sm">本文 14px：条件に合う候補を AI が探して、理由と一緒に提案します。</p>
          <p className="text-xs text-muted-foreground">補足 12px：最終更新 18:45</p>
          <p className="text-sm tabular">tabular: 0123456789 / 98% / 1,280,000円</p>
          <p className="font-mono text-sm">mono: --primary: oklch(0.42 0.12 258);</p>
        </div>
      </Section>
    </div>
  );
}
