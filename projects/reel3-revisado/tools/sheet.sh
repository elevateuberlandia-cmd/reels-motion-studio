#!/usr/bin/env bash
set -euo pipefail
# tools/sheet.sh <name> t1 t2 ... -> build/review/<name>.png
name=${1:?Supply a sheet name}; shift
[[ "$name" =~ ^[A-Za-z0-9_-]+$ ]] || { echo 'Use letters, digits, underscore or hyphen in the sheet name.' >&2; exit 2; }
[[ $# -gt 0 ]] || { echo 'Supply timestamps.' >&2; exit 2; }
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
out="$root/build/review/$name"
node "$root/tools/shot.mjs" "$out" "$@"
args=(); filters=''; inputs=''; i=0
for t in "$@"; do
  file=$(printf '%s/t%.2f.png' "$out" "$t")
  args+=(-i "$file"); filters+="[$i]scale=270:-1[v$i];"; inputs+="[v$i]"; i=$((i+1))
done
ffmpeg -v error -y "${args[@]}" -filter_complex "${filters}${inputs}hstack=$i" -frames:v 1 "$root/build/review/$name.png"
echo "$root/build/review/$name.png"
