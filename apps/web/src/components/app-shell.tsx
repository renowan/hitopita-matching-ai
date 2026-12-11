"use client";

import { LogOut, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import { AiChat } from "@/components/ai-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateItem, useItems, useLogout, useResetDemo } from "@/lib/api/queries";

/**
 * 画面の骨組み: ヘッダー / メイン（業務 UI）/ 右側の AI パネル。
 * メインの中身はアプリの題材に合わせて差し替える。
 */
export function AppShell() {
  const logout = useLogout();
  const reset = useResetDemo();

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b bg-card px-4">
        <p className="text-lg font-bold">HitoPita</p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => reset.mutate()} disabled={reset.isPending}>
            <RotateCcw /> デモをリセット
          </Button>
          <Button variant="ghost" size="sm" onClick={() => logout.mutate()}>
            <LogOut /> ログアウト
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-auto bg-muted/40 p-6">
          <ItemList />
        </main>
        <aside className="flex w-96 shrink-0 flex-col border-l bg-card">
          <AiChat />
        </aside>
      </div>
    </div>
  );
}

function ItemList() {
  const items = useItems();
  const create = useCreateItem();
  const [title, setTitle] = useState("");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate({ title, body: "" }, { onSuccess: () => setTitle("") });
        }}
      >
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="タイトル" aria-label="タイトル" />
        <Button type="submit" disabled={!title.trim() || create.isPending}>
          <Plus /> 追加
        </Button>
      </form>
      {items.isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : (
        <ul className="space-y-2">
          {items.data?.map((item) => (
            <li key={item.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2">
                <p className="font-medium">{item.title}</p>
                {item.createdBy === "ai" && <Badge className="bg-ai-subtle text-ai-foreground">AI</Badge>}
              </div>
              {item.body && <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
