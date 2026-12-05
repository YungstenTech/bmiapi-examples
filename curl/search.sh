#!/bin/sh
# One bmiapi title search with curl. Needs curl and jq.
# Run: BMIAPI_KEY=bmi_YOUR_KEY sh curl/search.sh "STAND BY ME"
set -eu

: "${BMIAPI_KEY:?Set BMIAPI_KEY to your bmiapi key}"
command -v jq >/dev/null || { echo "Install jq first." >&2; exit 1; }

BASE_URL="https://bmiapi.com/api/v1/"
TITLE="${1:-STAND BY ME}"

tmp=$(mktemp -d)
trap 'rm -f "$tmp/body" "$tmp/headers"; rmdir "$tmp"' EXIT

# Prints the HTTP status. The body goes to $tmp/body, the headers to $tmp/headers.
request() {
  curl -sS -o "$tmp/body" -D "$tmp/headers" -w '%{http_code}' \
    -H "Authorization: Bearer $BMIAPI_KEY" "$@"
}

# Seconds from the Retry-After header, or the fallback in $1.
retry_after() {
  value=$(awk 'tolower($1) == "retry-after:" { print $2 }' "$tmp/headers" | tr -d '\r' | tail -n 1)
  case "$value" in
    '' | *[!0-9]*) echo "$1" ;;
    *) echo "$value" ;;
  esac
}

fail() {
  echo "HTTP $1" >&2
  cat "$tmp/body" >&2
  echo >&2
  exit 1
}

status=$(request -X POST "${BASE_URL}title-search" \
  -H "Content-Type: application/json" \
  -d "$(jq -nc --arg title "$TITLE" '{title: $title}')")

# 200: the answer, saved or live.
if [ "$status" = 200 ]; then
  jq . "$tmp/body"
  exit 0
fi
[ "$status" = 202 ] || fail "$status"

# 202: the lookup is queued. Wait for Retry-After, then poll the job.
poll_url=$(jq -r .pollUrl "$tmp/body")
delay=$(retry_after "$(jq -r .retryAfterSeconds "$tmp/body")")
while :; do
  sleep "$delay"
  status=$(request "$poll_url")
  if [ "$status" = 429 ]; then
    delay=$(retry_after 5)
    continue
  fi
  [ "$status" = 200 ] || fail "$status"
  case "$(jq -r .status "$tmp/body")" in
    completed)
      jq .response "$tmp/body"
      exit 0
      ;;
    failed)
      echo "Lookup failed: $(jq -r .errorCode "$tmp/body")" >&2
      exit 1
      ;;
  esac
  delay=$(retry_after "$(jq -r '.retryAfterSeconds // 3' "$tmp/body")")
done
