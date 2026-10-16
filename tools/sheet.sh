#!/usr/bin/env bash
# tools/sheet.sh <nome> t1 t2 ... -> build/review/<nome>.png
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
name=${1:-}
[[ "$name" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo 'Use um nome simples: letras, números, _ ou -.' >&2; exit 2; }
shift
(( $# > 0 )) || { echo 'Informe pelo menos um tempo em segundos.' >&2; exit 2; }
mkdir -p "$root/build/review"
frames=$(mktemp -d "$root/build/review/sheet-XXXXXX")
trap 'rm -rf -- "$frames"' EXIT
node "$root/tools/shot.mjs" "$frames" "$@"
# Preserva a ordem solicitada, inclusive 2 s antes de 10 s e tempos repetidos.
node --input-type=module - "$frames" "$@" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
const [dir,...times]=process.argv.slice(2);
times.forEach((t,i)=>fs.copyFileSync(path.join(dir,`t${Number(t).toFixed(2)}.png`),path.join(dir,`frame-${String(i).padStart(4,'0')}.png`)));
JS
rows=$(( ($# + 3) / 4 ))
ffmpeg -v error -y -framerate 1 -i "$frames/frame-%04d.png" -vf "scale=270:480,tile=4x$rows" -frames:v 1 "$root/build/review/$name.png"
echo "$root/build/review/$name.png"
