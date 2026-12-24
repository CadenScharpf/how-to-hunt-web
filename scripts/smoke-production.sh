#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
base=${1:-http://127.0.0.1:${HUNT_WEB_PORT:-18470}}
base=${base%/}
get=(curl --silent --show-error --fail --location --max-time 20)
health=$("${get[@]}" "$base/healthz")
grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"' <<<"$health"
html=$("${get[@]}" "$base/")
grep -Fq 'aria-label="How to Hunt"' <<<"$html"
grep -Fq 'Download for Windows' <<<"$html"
for shot in camp lucky-hare; do
  mime=$("${get[@]}" --head --output /dev/null --write-out '%{content_type}' "$base/gallery/$shot.png")
  [[ $mime == image/png* ]]
done
bundle=$(grep -Eo '/assets/[a-zA-Z0-9_./-]+\.js' <<<"$html" | sed -n '1p')
mime=$("${get[@]}" --output /dev/null --write-out '%{content_type}' "$base$bundle")
[[ $mime == *javascript* ]]
read -r digest file < public/downloads/SHA256SUMS
url="$base/downloads/$file?v=${digest:0:12}"
grep -Fq "/downloads/$file?v=${digest:0:12}" <<<"$html"
manifest=$("${get[@]}" "$base/downloads/SHA256SUMS")
[[ $manifest == "$(cat public/downloads/SHA256SUMS)" ]]
headers=$("${get[@]}" --head "$url")
grep -Eiq '^content-disposition: attachment' <<<"$headers"
actual=$("${get[@]}" --max-time 75 "$url" | sha256sum)
[[ ${actual%% *} == "$digest" ]] || { echo 'Downloaded archive has the wrong SHA-256' >&2; exit 1; }
echo "Verified $base including the rendered page, client bundle and full playtest ZIP."
