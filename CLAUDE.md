# 作業ルール

面談で見せるショーケース用の個人開発。公開リポジトリ。

## 構成
- pnpm モノレポ: `apps/web`（Next.js）/ `apps/api`（Hono on Cloudflare Workers）/ `packages/shared`（zod スキーマ・純粋関数）
- web → `/api/*` を Next の rewrite で Workers に転送（同一オリジン）。Claude API は Workers からだけ呼ぶ
- テーマ・トークンは `apps/web/src/app/theme.css`。色はコンポーネントに直書きせずトークン経由で使う

## 守ること
- シークレット（`.env*` / `.dev.vars` / `.local/`）はコミットしない。値を画面やログに出さない
- コミット前に `git diff --cached | grep -E 'sk-ant|postgres(ql)?://|DEMO_PASSCODE=|SESSION_SECRET='` で確認
- AI に DB を直接書き換えさせない。変更は提案として返し、人が適用する
- 入力の上限・検証は `packages/shared` に置き、web と API で同じものを使う
- 本番（Workers のシークレット・Neon production）の操作は、ユーザーの指示があるときだけ

## 進め方
- issue → ブランチ → PR。PR のタイトル・説明は日本語、コミットメッセージは英語
- 変更後は `pnpm typecheck && pnpm test && pnpm lint`。画面の変更はブラウザでも確かめる
