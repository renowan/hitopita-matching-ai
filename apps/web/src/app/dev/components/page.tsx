import type { Metadata } from "next";
import { ComponentCatalog } from "./component-catalog";

export const metadata: Metadata = { title: "コンポーネント" };

export default function ComponentsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">コンポーネント</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        shadcn/ui（radix-nova）とアプリ共通パターンの見本。右の「調整」の変更がそのまま反映される
      </p>
      <ComponentCatalog />
    </div>
  );
}
