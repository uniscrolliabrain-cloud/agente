#!/usr/bin/env bash
# Verificacion por CONTENIDO de pending-files.tsv: anade columna con el blob y si ese blob
# ya existe en la historia de main (=> integrado/movido, no perdido).
set -euo pipefail
BASE=${1:-origin/main}; D=${2:-docs/audit/recuperacion-patrimonial/data}
git rev-list --objects "$BASE" | awk '{print $1}' | sort -u > /tmp/mo.$$
export D MO=/tmp/mo.$$
one() { b=$1; git ls-tree -r "$b" | awk -F'\t' '{split($1,a," "); print $2"\t"a[3]}' | sort > /tmp/lt.$$
  awk -F'\t' -v b="$b" '$1==b' "$D/pending-files.tsv" | cut -f2,3 | sort | join -t$'\t' -a1 - /tmp/lt.$$ |
   awk -F'\t' -v OFS='\t' -v b="$b" -v mo="$MO" 'BEGIN{while((getline l<mo)>0)m[l]=1}
    {h=$3; st=(h=="")?"borrado-en-rama":((h in m)?"contenido-ya-en-main":"contenido-unico"); print b,$1,$2,substr(h,1,9),st}'
  rm -f /tmp/lt.$$; }
export -f one
cut -f1 "$D/pending-files.tsv" | sort -u | xargs -P 8 -I{} bash -c 'one "$@"' _ {} | sort > "$D/pending-files-content.tsv"
rm -f "$MO"
