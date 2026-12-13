"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { formatOklch, parseOklch } from "./oklch";
import type { ThemeMode, ThemeTokens } from "./theme-css";

/**
 * /dev の調整パネルの状態。
 * base は theme.css の現在の値、overrides は画面で試している変更（保存するまで theme.css には書かない）。
 * overrides は localStorage に残すので、リロードやページ移動で消えない。
 */
type TunerState = {
  mode: ThemeMode;
  panelOpen: boolean;
  base: ThemeTokens | null;
  overrides: ThemeTokens;
  setMode: (mode: ThemeMode) => void;
  togglePanel: () => void;
  setBase: (base: ThemeTokens) => void;
  setToken: (mode: ThemeMode, name: string, value: string) => void;
  resetToken: (mode: ThemeMode, name: string) => void;
  resetAll: () => void;
  /** 同じ色相のトークンをまとめて回す（Primary の色相を変えると ring やチャートも追従する） */
  shiftHue: (anchor: string, hue: number) => void;
};

const empty = (): ThemeTokens => ({ light: {}, dark: {} });
const hueDistance = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/** 画面に効いている値。ダークで .dark に無いトークンはライトの値を継承する（CSS と同じ） */
export function effectiveValue(s: Pick<TunerState, "base" | "overrides">, mode: ThemeMode, name: string): string | undefined {
  const light = s.overrides.light[name] ?? s.base?.light[name];
  if (mode === "light") return light;
  return s.overrides.dark[name] ?? s.base?.dark[name] ?? light;
}

/** 一覧に出すトークン名（theme.css の並び順。ダーク専用のものは後ろ） */
export function tokenNames(base: ThemeTokens | null): string[] {
  if (!base) return [];
  return [...new Set([...Object.keys(base.light), ...Object.keys(base.dark)])];
}

export const useTuner = create<TunerState>()(
  persist(
    (set, get) => ({
      mode: "light",
      panelOpen: true,
      base: null,
      overrides: empty(),
      setMode: (mode) => set({ mode }),
      togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
      setBase: (base) => set({ base }),
      setToken: (mode, name, value) =>
        set((s) => {
          const next = { ...s.overrides[mode] };
          // 元の値に戻したら「変更なし」として扱う
          if (s.base?.[mode][name] === value) delete next[name];
          else next[name] = value;
          return { overrides: { ...s.overrides, [mode]: next } };
        }),
      resetToken: (mode, name) =>
        set((s) => {
          const next = { ...s.overrides[mode] };
          delete next[name];
          return { overrides: { ...s.overrides, [mode]: next } };
        }),
      resetAll: () => set({ overrides: empty() }),
      shiftHue: (anchor, hue) => {
        const s = get();
        // 連動させる組は theme.css の値で決める（動かしている途中で別の色と色相が重なっても巻き込まない）。
        // Radix のスケールは段ごとに色相が数度ずれるので、基準から ±12° 以内を「同じ系統」とみなし、同じ角度だけ回す
        const saved = (mode: ThemeMode, name: string) => effectiveValue({ base: s.base, overrides: empty() }, mode, name);
        const anchorLight = parseOklch(saved("light", anchor) ?? "");
        if (!anchorLight) return;
        const delta = hue - anchorLight.h;
        for (const mode of ["light", "dark"] as const) {
          const anchorColor = parseOklch(saved(mode, anchor) ?? "");
          if (!anchorColor) continue;
          for (const name of tokenNames(s.base)) {
            // ダークで .dark に無いトークンはライト側の変更が継承されるので触らない
            if (mode === "dark" && !(name in (s.base?.dark ?? {}))) continue;
            const savedColor = parseOklch(saved(mode, name) ?? "");
            if (!savedColor || savedColor.c < 0.015 || hueDistance(savedColor.h, anchorColor.h) > 12) continue;
            const current = parseOklch(effectiveValue(get(), mode, name) ?? "") ?? savedColor;
            get().setToken(mode, name, formatOklch({ ...current, h: (savedColor.h + delta + 360) % 360 }));
          }
        }
      },
    }),
    {
      name: "dev-theme-tuner",
      // SSR と食い違わないよう、復元はマウント後に DevShell から行う
      skipHydration: true,
      partialize: (s) => ({ mode: s.mode, panelOpen: s.panelOpen, overrides: s.overrides }),
    },
  ),
);

export const changeCount = (o: ThemeTokens) => Object.keys(o.light).length + Object.keys(o.dark).length;

/**
 * 試している変更を当てる CSS。theme.css（:root / .dark、詳細度 0,1,0）に必ず勝つよう 0,2,0 にする。
 * ライトの変更は、.dark に同名がある（=ダークは別の値）ときだけ :not(.dark) に限定する。
 */
export function overrideCss(base: ThemeTokens | null, overrides: ThemeTokens): string {
  const decl = (entries: [string, string][]) => entries.map(([n, v]) => `${n}: ${v};`).join(" ");
  const light = Object.entries(overrides.light);
  const inDark = (n: string) => n in (base?.dark ?? {});
  const lightAll = light.filter(([n]) => !inDark(n));
  const lightOnly = light.filter(([n]) => inDark(n));
  return [
    lightAll.length ? `:root:root { ${decl(lightAll)} }` : "",
    lightOnly.length ? `:root:not(.dark) { ${decl(lightOnly)} }` : "",
    Object.keys(overrides.dark).length ? `:root.dark { ${decl(Object.entries(overrides.dark))} }` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
