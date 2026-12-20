#!/usr/bin/env bash
# Deploys the Mat Buddies save service to Cloudflare Workers and points the page at it.
# Needs a Cloudflare API token (Edit Cloudflare Workers template); the agent proxy injects it.
set -euo pipefail
cd "$(dirname "$0")"
API=https://api.cloudflare.com/client/v4
AUTH=(-H "Authorization: Bearer placeholder")
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);if(j.success===false){console.error(JSON.stringify(j.errors));process.exit(1)}const v=('"$1"');console.log(v==null?"":v)})'; }
ACC=$(curl -s "${AUTH[@]}" "$API/accounts" | j 'j.result[0].id')
SUB=$(curl -s "${AUTH[@]}" "$API/accounts/$ACC/workers/subdomain" | j '(j.result&&j.result.subdomain)||""' || true)
if [ -z "$SUB" ]; then
  SUB="${1:-matbuddies-$RANDOM}"
  curl -s "${AUTH[@]}" -H 'Content-Type: application/json' -X PUT "$API/accounts/$ACC/workers/subdomain" -d "{\"subdomain\":\"$SUB\"}" | j 'j.result.subdomain' >/dev/null
fi
NS=$(curl -s "${AUTH[@]}" "$API/accounts/$ACC/storage/kv/namespaces?per_page=100" | j '((j.result||[]).find(x=>x.title==="mat-buddies")||{}).id||""')
[ -n "$NS" ] || NS=$(curl -s "${AUTH[@]}" -H 'Content-Type: application/json' -X POST "$API/accounts/$ACC/storage/kv/namespaces" -d '{"title":"mat-buddies"}' | j 'j.result.id')
printf '{"main_module":"worker.js","compatibility_date":"2024-09-23","bindings":[{"type":"kv_namespace","name":"KV","namespace_id":"%s"}]}' "$NS" > /tmp/mb-meta.json
curl -s "${AUTH[@]}" -X PUT "$API/accounts/$ACC/workers/scripts/mat-buddies" -F "metadata=@/tmp/mb-meta.json;type=application/json" -F "worker.js=@worker.js;type=application/javascript+module" | j '"uploaded"'
curl -s "${AUTH[@]}" -H 'Content-Type: application/json' -X POST "$API/accounts/$ACC/workers/scripts/mat-buddies/subdomain" -d '{"enabled":true}' >/dev/null
sed -i "s/__CF_SUBDOMAIN__/$SUB/" ../index.html
echo "LIVE: https://mat-buddies.$SUB.workers.dev"
