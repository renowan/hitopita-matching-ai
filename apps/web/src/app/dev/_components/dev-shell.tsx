"use client";

import { Moon, PanelRight, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { changeCount, overrideCss, useTuner } from "@/lib/dev/tuner-store";
import { cn } from "@/lib/utils";
import { ThemeTuner } from "./theme-tuner";

const NAV = [
  { href: "/dev/tokens", label: "トークン" },
  { href: "/dev/components", label: "コンポーネント" },
];

/** /dev 共通の枠: 上部ナビ・ライト/ダーク切替・右の調整パネル */
export function DevShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { mode, setMode, panelOpen, togglePanel, base, overrides } = useTuner();

  useEffect(() => {
    void useTuner.persist.rehydrate();
  }, []);

  // ダークの確認は <html> に .dark を付ける（/dev を離れたら外す）
  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [mode]);

  const count = changeCount(overrides);

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      {/* 試している変更をページ全体に当てる */}
      <style>{overrideCss(base, overrides)}</style>

      <header className="flex h-12 shrink-0 items-center gap-4 border-b px-4">
        <Link href="/" className="text-sm font-bold">
          HitoPita <span className="font-mono font-normal text-muted-foreground">/dev</span>
        </Link>
        <nav className="flex gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-md px-2.5 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                pathname === n.href && "bg-muted font-medium text-foreground",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={mode}
            onValueChange={(v) => v && setMode(v as typeof mode)}
            aria-label="表示モード"
          >
            <ToggleGroupItem value="light" aria-label="ライト">
              <Sun />
            </ToggleGroupItem>
            <ToggleGroupItem value="dark" aria-label="ダーク">
              <Moon />
            </ToggleGroupItem>
          </ToggleGroup>
          <Button variant={panelOpen ? "secondary" : "outline"} size="sm" onClick={togglePanel}>
            <PanelRight /> 調整
            {count > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground tabular">{count}</span>}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
        {panelOpen && (
          <aside className="flex w-[340px] shrink-0 flex-col border-l bg-card">
            <ThemeTuner />
          </aside>
        )}
      </div>
    </div>
  );
}

/** ページ内の見出し付きブロック */
export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}
