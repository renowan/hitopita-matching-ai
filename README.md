# HitoPita

<!-- 1〜2文でアプリの説明。何の業務を、AI がどう手伝うか -->

**デモ**: https://hitopita.vercel.app/ （ログイン方法は面談時にお伝えします）

## できること

- <!-- 主な機能 -->
- AI アシスタント: <!-- 例 -->

## 構成

```
ブラウザ → Vercel（Next.js）→ /api/* を転送 → Cloudflare Workers（Hono）→ Neon（Postgres）
                                                                └→ Claude API（Tool Use）
```

| 領域 | 技術 |
|---|---|
| Web | Next.js 16・React 19・Tailwind CSS v4・shadcn/ui（Radix）・TanStack Query・Zustand |
| API | Hono on Cloudflare Workers・zod |
| DB | Neon（Postgres）・Drizzle ORM |
| AI | Claude API（Tool Use） |

## 設計の意図

- **単一ユーザーの簡易認証**: 面談用のショーケースのため、会員登録やマルチテナントは持たない。パスコードを照合して署名付き HttpOnly Cookie を発行する
- **API キーの保護**: Claude API は Workers からだけ呼ぶ。ブラウザには API キーも DB の接続情報も渡らない
- **利用制限**: セッションごと・全体の短時間レート制限、1日のリクエスト数・トークン数の上限、Anthropic 側の月額上限
- **AI は提案だけ**: <!-- 書き込みをどう扱うか -->

## ローカル開発

```bash
pnpm install
mkdir -p .local && cp secrets.env.example .local/secrets.env   # 値を入れる
pnpm env:sync
pnpm db:migrate && pnpm db:seed
pnpm dev   # api: 8787 / web: 3000
```

`pnpm dev` は起動前に `scripts/check-env.sh` で `apps/api/.dev.vars` を確かめる（古ければ作り直し、必須の値が空なら止まる）。

`http://localhost:3000/?code=<DEMO_PASSCODE>` でログイン。

デザイントークンとコンポーネントの調整は `http://localhost:3000/dev`（開発サーバーのみ）。スライダーで試した値を theme.css に保存できる。確認は `pnpm typecheck && pnpm test && pnpm lint`。
