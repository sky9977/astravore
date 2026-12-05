#!/bin/bash
# Copies Swipit's keys from Netlify to Vercel. Run it yourself in Terminal:
#   bash scripts/move-keys-to-vercel.sh
# Nothing is printed except ✓/✗ per key. Values go straight from Netlify to Vercel.
set -u
cd "$(dirname "$0")/.." || exit 1
NL="npx --yes netlify-cli"; VC="npx --yes vercel@latest"
ok=0; bad=0

put () { # $1 name, $2 value
  if [ -z "$2" ] || [[ "$2" == *"****"* ]]; then echo "  - $1: not found, skipped"; return; fi
  if printf '%s' "$2" | $VC env add "$1" production >/dev/null 2>&1 \
     || { $VC env rm "$1" production -y >/dev/null 2>&1; printf '%s' "$2" | $VC env add "$1" production >/dev/null 2>&1; }; then
    echo "  ✓ $1"; ok=$((ok+1)); else echo "  ✗ $1 (could not save)"; bad=$((bad+1)); fi
}
from_netlify () { echo n | $NL env:get "$1" --context production 2>/dev/null | tail -n 1 | tr -d '[:space:]'; }

echo "Copying Swipit keys from Netlify to Vercel…"
put SUPABASE_ANON_KEY   "$(from_netlify SUPABASE_ANON_KEY)"
put DUFFEL_ACCESS_TOKEN "$(from_netlify DUFFEL_ACCESS_TOKEN)"
put VAPID_PRIVATE_KEY   "$(grep '^VAPID_PRIVATE_KEY=' .env 2>/dev/null | cut -d= -f2-)"
put CRON_SECRET         "$(openssl rand -hex 24)"
echo
echo "Done: $ok saved, $bad failed. Go back to the chat and type: done"
