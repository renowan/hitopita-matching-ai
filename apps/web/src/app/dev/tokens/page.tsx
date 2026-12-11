import type { Metadata } from "next";
import { TokenPreview } from "./token-preview";

export const metadata: Metadata = { title: "トークン" };

export default function TokensPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">デザイントークン</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        theme.css の値の一覧。右の「調整」で値を試し、よければ theme.css に保存する
      </p>
      <TokenPreview />
    </div>
  );
}
