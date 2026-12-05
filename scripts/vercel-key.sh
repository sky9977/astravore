#!/bin/bash
# Saves the key currently on your clipboard to Vercel, then clears the clipboard.
#   bash scripts/vercel-key.sh <NAME> <expected-prefix>
# Example: bash scripts/vercel-key.sh ANTHROPIC_API_KEY sk-ant-
set -u
cd "$(dirname "$0")/.." || exit 1
NAME="${1:?name}"; PREFIX="${2:?prefix}"
K="$(pbpaste | tr -d '[:space:]')"
if [[ "$K" != "$PREFIX"* ]] || [ ${#K} -lt 20 ]; then
  echo "✗ Your clipboard doesn't hold a $NAME (it should start with $PREFIX). Copy the key, then press ↑ and Enter here."
  exit 1
fi
VC="npx --yes vercel@latest"
if printf '%s' "$K" | $VC env add "$NAME" production >/dev/null 2>&1 \
   || { $VC env rm "$NAME" production -y >/dev/null 2>&1; printf '%s' "$K" | $VC env add "$NAME" production >/dev/null 2>&1; }; then
  echo "✓ $NAME saved to Vercel (${#K} characters). Go back to the chat and type: done"
else
  echo "✗ Could not save $NAME. Is Vercel logged in? Run: npx vercel@latest login"
fi
unset K; printf '' | pbcopy
