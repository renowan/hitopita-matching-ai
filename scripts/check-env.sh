#!/usr/bin/env bash
# pnpm dev の前に、API のローカル用シークレット（apps/api/.dev.vars）が揃っているか確かめる
# - .dev.vars がない / .local/secrets.env より古い → sync-env.sh で作り直す
# - 必須の値が空 → 止める。ANTHROPIC_API_KEY は AI 以外の作業ができるよう警告だけ（値はここで表示しない）
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=.local/secrets.env
DEST=apps/api/.dev.vars

if [ ! -f "$SRC" ]; then
  echo "✗ $SRC がありません。次を実行して値を入れてください:" >&2
  echo "    mkdir -p .local && cp secrets.env.example $SRC" >&2
  exit 1
fi

if [ ! -f "$DEST" ] || [ "$SRC" -nt "$DEST" ]; then
  echo "→ $DEST が古いかないので作り直します"
  bash scripts/sync-env.sh
fi

missing=()
for key in DATABASE_URL DEMO_PASSCODE SESSION_SECRET; do
  if ! grep -qE "^${key}=.+" "$DEST"; then missing+=("$key"); fi
done
if [ ${#missing[@]} -gt 0 ]; then
  echo "✗ $SRC で次の値が空です: ${missing[*]}" >&2
  exit 1
fi

if ! grep -qE '^ANTHROPIC_API_KEY=sk-ant-' "$DEST"; then
  echo "⚠ ANTHROPIC_API_KEY が空か sk-ant- で始まっていません（AI チャットは失敗します）" >&2
fi
