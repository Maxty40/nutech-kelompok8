#!/usr/bin/env sh
# Smoke test: cek /health. Pakai: sh scripts/smoke-test.sh [URL]
URL="${1:-http://localhost:3000}"

for i in 1 2 3; do
  if body=$(curl -fsS --max-time 5 "$URL/health") && echo "$body" | grep -q '"healthy"'; then
    echo "LULUS: $URL/health -> $body"
    exit 0
  fi
  echo "Percobaan $i gagal"
  [ "$i" -lt 3 ] && sleep "${DELAY:-30}"
done

echo "GAGAL: $URL/health tidak sehat"
exit 1
