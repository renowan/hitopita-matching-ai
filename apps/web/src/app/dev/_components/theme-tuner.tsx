"use client";

import { ChevronRight, Copy, RotateCcw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { formatOklch, parseOklch, type Oklch } from "@/lib/dev/oklch";
import { toCssSnippet, type ThemeTokens } from "@/lib/dev/theme-css";
import { groupOf, TOKEN_GROUPS } from "@/lib/dev/token-groups";
import { changeCount, effectiveValue, tokenNames, useTuner } from "@/lib/dev/tuner-store";
import { cn } from "@/lib/utils";

async function themeFile(init?: RequestInit): Promise<ThemeTokens> {
  const res = await fetch("/dev/theme-file", { ...init, headers: { "content-type": "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return ((await res.json()) as { tokens: ThemeTokens }).tokens;
}

/**
 * 右側の調整パネル。theme.css の値を読み込み、スライダーで試した変更を
 * 画面全体に即時反映する（DevShell の <style>）。「theme.css に保存」で書き戻す。
 */
export function ThemeTuner() {
  const { mode, base, overrides, setBase, resetAll } = useTuner();
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    themeFile()
      .then(setBase)
      .catch(() => setLoadError(true));
  }, [setBase]);

  const count = changeCount(overrides);

  const save = async () => {
    setSaving(true);
    try {
      const next = await themeFile({ method: "POST", body: JSON.stringify(overrides) });
      setBase(next);
      resetAll();
      toast.success(`theme.css に保存しました（${count}件）`);
    } catch {
      toast.error("保存できませんでした", { description: "開発サーバー（pnpm dev）で開いているか確認してください" });
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(toCssSnippet(overrides));
    toast("変更分の CSS をコピーしました");
  };

  if (loadError) {
    return <p className="p-4 text-sm text-muted-foreground">theme.css を読み込めませんでした（開発サーバーでのみ使えます）</p>;
  }
  if (!base) return <p className="p-4 text-sm text-muted-foreground">読み込み中…</p>;

  const names = tokenNames(base);

  return (
    <>
      <div className="border-b px-4 py-3">
        <p className="text-sm font-semibold">テーマ調整</p>
        <p className="text-xs text-muted-foreground">
          {mode === "light" ? "ライト（:root）" : "ダーク（.dark）"}の値を編集中。保存するまで theme.css は変わりません
        </p>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-5 p-4">
          <QuickControls />
          {TOKEN_GROUPS.map((g) => {
            const items = names.filter((n) => groupOf(n) === g.id);
            if (items.length === 0) return null;
            return (
              <div key={g.id} className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground">{g.label}</p>
                {items.map((n) => (
                  <TokenRow key={n} name={n} />
                ))}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="space-y-2 border-t p-3">
        <p className="text-xs text-muted-foreground tabular">
          {count > 0 ? `未保存の変更 ${count}件（ライト ${Object.keys(overrides.light).length} / ダーク ${Object.keys(overrides.dark).length}）` : "変更はありません"}
        </p>
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" disabled={count === 0 || saving} onClick={save}>
            <Save /> theme.css に保存
          </Button>
          <Button size="sm" variant="outline" disabled={count === 0} onClick={copy} aria-label="変更分の CSS をコピー">
            <Copy />
          </Button>
          <Button size="sm" variant="outline" disabled={count === 0} onClick={resetAll} aria-label="すべて戻す">
            <RotateCcw />
          </Button>
        </div>
      </div>
    </>
  );
}

/** よく触る値: 角丸と、Primary / AI の色相（同じ色相のトークンも連動） */
function QuickControls() {
  const state = useTuner();
  const { mode, setToken, shiftHue } = state;
  const radius = Number.parseFloat(effectiveValue(state, "light", "--radius") ?? "0.375");
  const hueOf = (name: string) => parseOklch(effectiveValue(state, mode, name) ?? "")?.h;
  const primaryHue = hueOf("--primary");
  const aiHue = hueOf("--ai");

  return (
    <div className="space-y-3 rounded-lg border bg-background p-3">
      <SliderField
        label="角丸（--radius）"
        value={radius}
        display={`${radius}rem`}
        min={0}
        max={1.25}
        step={0.025}
        onChange={(v) => setToken("light", "--radius", `${v}rem`)}
      />
      {primaryHue !== undefined && (
        <SliderField
          label="Primary の色相"
          hint="同じ系統（±12°）のトークンも同じ角度だけ回す（ライト/ダーク両方）"
          value={primaryHue}
          display={`${Math.round(primaryHue)}°`}
          min={0}
          max={360}
          step={1}
          hue
          onChange={(v) => shiftHue("--primary", v)}
        />
      )}
      {aiHue !== undefined && (
        <SliderField
          label="AI の色相"
          value={aiHue}
          display={`${Math.round(aiHue)}°`}
          min={0}
          max={360}
          step={1}
          hue
          onChange={(v) => shiftHue("--ai", v)}
        />
      )}
    </div>
  );
}

const HUE_TRACK = "linear-gradient(to right in oklch longer hue, oklch(0.65 0.15 0), oklch(0.65 0.15 0))";

function SliderField(props: {
  label: string;
  hint?: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  hue?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium">{props.label}</span>
        <span className="font-mono text-muted-foreground tabular">{props.display}</span>
      </div>
      <div className="relative">
        {/* 色相は虹色の帯をトラックにする（標準のトラックと範囲の色は消す） */}
        {props.hue && <div aria-hidden className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full" style={{ background: HUE_TRACK }} />}
        <Slider
          value={[props.value]}
          min={props.min}
          max={props.max}
          step={props.step}
          onValueChange={([v]) => v !== undefined && props.onChange(v)}
          aria-label={props.label}
          className={cn(props.hue && "**:data-[slot=slider-range]:bg-transparent **:data-[slot=slider-track]:bg-transparent")}
        />
      </div>
      {props.hint && <p className="text-[11px] text-muted-foreground">{props.hint}</p>}
    </div>
  );
}

/** 1トークン分の行。クリックで L / C / H のスライダーと値の直接入力を開く */
function TokenRow({ name }: { name: string }) {
  const state = useTuner();
  const { mode, overrides, base, setToken, resetToken } = state;
  const [open, setOpen] = useState(false);
  const value = effectiveValue(state, mode, name) ?? "";
  const changed = name in overrides[mode];
  const inherited = mode === "dark" && !(name in (base?.dark ?? {})) && !changed;
  const color = parseOklch(value);

  return (
    <div className={cn("rounded-md", open && "bg-background ring-1 ring-border")}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-muted"
        aria-expanded={open}
      >
        <ChevronRight className={cn("size-3 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
        <span
          aria-hidden
          className="size-4 shrink-0 rounded-sm border bg-[conic-gradient(#ccc_25%,#fff_0_50%,#ccc_0_75%,#fff_0)] bg-size-[8px_8px]"
        >
          {color && <span className="block size-full rounded-[inherit]" style={{ background: value }} />}
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-xs">{name}</span>
        {inherited && <span className="text-[10px] text-muted-foreground">ライトを継承</span>}
        {changed && <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="変更あり" />}
      </button>

      {open && (
        <div className="space-y-2.5 px-2 pt-1 pb-2.5">
          {color && <ColorSliders color={color} onChange={(c) => setToken(mode, name, formatOklch(c))} />}
          <ValueInput key={value} value={value} onCommit={(v) => setToken(mode, name, v)} />
          {changed && (
            <Button size="xs" variant="ghost" onClick={() => resetToken(mode, name)}>
              <RotateCcw /> 元に戻す（{base?.[mode][name] ?? "未定義"}）
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function ColorSliders({ color, onChange }: { color: Oklch; onChange: (c: Oklch) => void }) {
  return (
    <>
      <SliderField label="L 明度" value={color.l} display={color.l.toFixed(3)} min={0} max={1} step={0.005} onChange={(l) => onChange({ ...color, l })} />
      <SliderField label="C 彩度" value={color.c} display={color.c.toFixed(3)} min={0} max={0.37} step={0.001} onChange={(c) => onChange({ ...color, c })} />
      <SliderField label="H 色相" value={color.h} display={`${Math.round(color.h)}°`} min={0} max={360} step={1} hue onChange={(h) => onChange({ ...color, h })} />
    </>
  );
}

/** 値を直接書く（oklch 以外や透明度付きも可）。Enter かフォーカスが外れたら反映 */
function ValueInput({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  const commit = () => {
    const v = draft.trim();
    if (v && v !== value && /^[^;{}]+$/.test(v)) onCommit(v);
    else setDraft(value);
  };
  return (
    <Input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
      className="h-7 font-mono text-xs"
      aria-label="値"
    />
  );
}

