#!/usr/bin/env bash
# Ramas sin merge-base con main (historia previa/reescrita). Compara por CONTENIDO:
# un archivo cuenta como "contenido unico" si su blob no existe en NINGUNA ruta del arbol de main
# ni en la historia de main (blobs alcanzables), descartando asi copias renombradas o ya integradas.
set -euo pipefail
BASE=${1:-origin/main}; D=${2:-docs/audit/recuperacion-patrimonial/data}
source <(sed -n '/^categorize()/,/^}/p' scripts/audit/census-branches.sh)
git rev-list --objects "$BASE" | awk '{print $1}' | sort -u > /tmp/main-objs.$$ 
export -f categorize; export MAINOBJS=/tmp/main-objs.$$ D
one() { b=$1
  git ls-tree -r "$b" | awk '$2=="blob"{print $3"\t"$4}' | sort -k1,1 | join -t$'\t' -v1 - "$MAINOBJS" |
   while IFS=$'\t' read -r h f; do printf '%s\t%s\t%s\t%s\n' "$b" "$f" "$(categorize "$f")" "${h:0:9}"; done > "$D/uq.$BASHPID.${b//\//_}"; }
export -f one
awk -F'\t' '$7=="NO_MERGE_BASE"{print $1}' "$D/branches.tsv" | xargs -P 8 -I{} bash -c 'one "$@"' _ {}
cat "$D"/uq.* | sort > "$D/unrelated-unique-files.tsv"; rm -f "$D"/uq.* "$MAINOBJS"
