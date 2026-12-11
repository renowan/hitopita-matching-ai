import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DevShell } from "./_components/dev-shell";

export const metadata: Metadata = {
  title: { template: "%s | HitoPita dev", default: "HitoPita dev" },
  robots: { index: false },
};

/** デザイントークンとコンポーネントの調整用（開発サーバー専用。本番は 404） */
export default function DevLayout({ children }: LayoutProps<"/dev">) {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DevShell>{children}</DevShell>;
}
