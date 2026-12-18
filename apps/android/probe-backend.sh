#!/usr/bin/env bash
# HTTP smoke check, no credentials, no login attempts, no deployment.
set -euo pipefail
api="${ANDROID_API_ORIGIN:-https://www.agntiapro.com}"
origin="https://android.agntiapro.local"
headers="$(mktemp)"
trap 'rm -f "$headers"' EXIT
fail=0
probe() {
  local route="$1" method="$2" code header
  : > "$headers"
  if ! code="$(curl --silent --show-error --max-time 20 --output /dev/null --dump-header "$headers" --write-out '%{http_code}' -X OPTIONS "${api}${route}" -H "Origin: $origin" -H "Access-Control-Request-Method: $method" -H 'Access-Control-Request-Headers: authorization,content-type,x-tenant-id')"; then
    echo "FAIL $route $method transport"; fail=1; return
  fi
  if [[ "$code" != 200 && "$code" != 204 ]]; then
    echo "FAIL $route $method HTTP $code"; fail=1; return
  fi
  if ! tr -d '\r' < "$headers" | grep -iqx "access-control-allow-origin: $origin"; then
    echo "FAIL $route origin"; fail=1; return
  fi
  if ! tr -d '\r' < "$headers" | grep -Ei '^access-control-allow-methods:' | grep -Eiq "(^|[ ,:])${method}([ ,]|$)"; then
    echo "FAIL $route method"; fail=1; return
  fi
  for header in authorization content-type x-tenant-id; do
    if ! tr -d '\r' < "$headers" | grep -Ei '^access-control-allow-headers:' | grep -Eiq "(^|[ ,:])${header}([ ,]|$)"; then
      echo "FAIL $route missing header $header"; fail=1; return
    fi
  done
  echo "PASS $route $method preflight"
}
probe /api/auth/login POST
probe /api/auth/me GET
probe /api/auth/switch-tenant POST
probe /api/auth/logout POST
probe /api/copilotkit/run POST
probe /api/files POST
probe /api/android/devices/enroll POST

check_health() {
  local label="$1" test_origin="$2" code
  : > "$headers"
  if ! code="$(curl --silent --show-error --max-time 20 --output /dev/null --dump-header "$headers" --write-out '%{http_code}' "$api/api/health" -H "Origin: $test_origin")"; then
    echo "FAIL health $label transport"; fail=1; return
  fi
  if [[ "$code" != 200 ]]; then
    echo "FAIL health $label HTTP $code"; fail=1; return
  fi
  if ! tr -d '\r' < "$headers" | grep -iqx "access-control-allow-origin: $test_origin"; then
    echo "FAIL health $label origin"; fail=1; return
  fi
  echo "PASS health $label"
}
check_health web "$api"
check_health android "$origin"

: > "$headers"
if code="$(curl --silent --show-error --max-time 20 --output /dev/null --dump-header "$headers" --write-out '%{http_code}' "$api/api/auth/me" -H "Origin: $origin")"; then
  if [[ "$code" == 401 ]] && tr -d '\r' < "$headers" | grep -iqx "access-control-allow-origin: $origin"; then
    echo "PASS unauthenticated /me rejects and exposes HTTP 401"
  else
    echo "FAIL unauthenticated /me: HTTP $code or invalid CORS"; fail=1
  fi
else
  echo "FAIL unauthenticated /me transport"; fail=1
fi

# An unrelated web origin must not receive access.
: > "$headers"
if code="$(curl --silent --show-error --max-time 20 --output /dev/null --dump-header "$headers" --write-out '%{http_code}' "$api/api/auth/me" -H "Origin: https://untrusted.invalid")"; then
  if [[ "$code" == 403 ]] && ! grep -qi '^access-control-allow-origin:' "$headers"; then
    echo "PASS unrelated origin denied"
  else
    echo "FAIL unrelated origin HTTP $code"; fail=1
  fi
else
  echo "FAIL unrelated origin transport"; fail=1
fi

if (( fail )); then exit 1; fi
echo "PASS backend HTTP smoke; positive authentication still requires a real test account and device."
