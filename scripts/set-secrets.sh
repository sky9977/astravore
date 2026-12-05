#!/bin/bash
# Adds Swipit's secret keys to Netlify, one at a time. Run it yourself:
#   bash scripts/set-secrets.sh
# Keys are sent only to Netlify. Nothing is printed except a short check.
set -u
cd "$(dirname "$0")/.." || exit 1

valid () { [ ${#1} -ge 30 ] && [[ "$1" != *" "* ]] && [[ "$1" != *"…"* ]] && [[ "$1" != *"..."* ]] && [[ "$1" == $2* || "$1" == eyJ* ]]; }
mask () { printf '%s…(%d characters)' "${1:0:12}" "${#1}"; }

ask_key () { # $1 = Netlify name, $2 = expected prefix, $3 = label
  while true; do
    echo
    echo "----------------------------------------------"
    echo " STEP: $3"
    echo " In Supabase click the Copy button next to it,"
    echo " then press Cmd+V here and press Enter."
    echo " (Press Enter on an empty line to skip.)"
    echo "----------------------------------------------"
    read -rsp "> " KEY; echo
    KEY="${KEY//[$'\t\r\n ']/}"
    if [ -z "$KEY" ]; then echo "  Skipped."; return; fi
    if valid "$KEY" "$2"; then
      echo "  Received $(mask "$KEY")"
      if npx --yes netlify-cli env:set "$1" "$KEY" >/dev/null 2>&1; then echo "  ✓ $1 saved to Netlify"; else echo "  ✗ Could not save. Check: npx netlify-cli status"; fi
      return
    fi
    echo "  ✗ That doesn't look like the $3 (got $(mask "$KEY"))."
    echo "    It should start with $2 and be long, with no '…'. Try again."
  done
}

echo "Swipit: save Supabase keys to Netlify"
echo "Open Supabase -> Project Settings (gear icon) -> API Keys."
ask_key SUPABASE_ANON_KEY sb_publishable_ "Publishable key (sb_publishable_...)"
ask_key SUPABASE_SERVICE_ROLE_KEY sb_secret_ "Secret key (sb_secret_..., click Reveal first)"

VP=$(grep '^VAPID_PRIVATE_KEY=' .env 2>/dev/null | cut -d= -f2-)
[ -n "$VP" ] && npx --yes netlify-cli env:set VAPID_PRIVATE_KEY "$VP" >/dev/null 2>&1 && echo && echo "  ✓ Push key saved"
unset KEY VP
echo
echo "All done. Go back to the chat and type: done"
