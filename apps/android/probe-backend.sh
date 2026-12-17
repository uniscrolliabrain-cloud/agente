#!/usr/bin/env bash
# Read-only deployment probe. No credentials or mutations.
set -euo pipefail
api="${ANDROID_API_ORIGIN:-https://www.agntiapro.com}"
origin="https://android.agntiapro.local"
headers="$(mktemp)"
trap 'rm -f "$headers"' EXIT
for route in /api/auth/login /api/copilotkit/run /api/files; do
  code="$(curl --silent --show-error --max-time 20 --output /dev/null --dump-header "$headers" --write-out '%{http_code}' -X OPTIONS "${api}${route}" -H "Origin: $origin" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,content-type,x-tenant-id')"
  [[ "$code" == 200 || "$code" == 204 ]] || { echo "FAIL $route HTTP $code"; exit 1; }
  tr -d '\r' < "$headers" | grep -iqx "access-control-allow-origin: $origin" || { echo "FAIL $route origin"; exit 1; }
  tr -d '\r' < "$headers" | grep -Ei '^access-control-allow-headers:' | grep -qi 'authorization' || exit 1
  tr -d '\r' < "$headers" | grep -Ei '^access-control-allow-headers:' | grep -qi 'content-type' || exit 1
  tr -d '\r' < "$headers" | grep -Ei '^access-control-allow-headers:' | grep -qi 'x-tenant-id' || exit 1
  echo "PASS $route preflight"
done
code="$(curl --silent --show-error --max-time 20 --output /dev/null --write-out '%{http_code}' "$api/api/health" -H "Origin: $origin")"
[[ "$code" == 200 ]] || { echo "FAIL health HTTP $code"; exit 1; }
echo "PASS health; authenticated flows still require device tests"
