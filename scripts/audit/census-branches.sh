#!/usr/bin/env bash
# Censo de ramas remotas con trabajo no incorporado a main (solo lectura).
# Uso: scripts/audit/census-branches.sh [base=origin/main] [outdir]
# Salidas TSV:
#  branches.tsv: rama, sha, fecha, ahead, cherry_pendientes(+), cherry_equivalentes(-), archivos_pendientes
#  pending-files.tsv: rama, archivo, categoria  (archivo tocado por la rama tras merge-base Y aun distinto en main)
set -euo pipefail
BASE=${1:-origin/main}; OUT=${2:-docs/audit/recuperacion-patrimonial/data}
mkdir -p "$OUT"; BASESHA=$(git rev-parse "$BASE")
categorize() { # categoria por ruta
  case "$1" in
    *personas*|*persona*|*employee*|*empleado*|*founders*|*agntia-*) echo empleados;;
    *prompt*) echo prompts;;
    *rag*|*knowledge*|*embedding*) echo rag;;
    *sop*|*SOP*) echo sops;;
    *memor*) echo memorias;;
    *seed*|*fixture*|*bootstrap*|*init*) echo semillas;;
    *backup*|*export*|*import*|*restore*|*migrat*|*.sql) echo datos-persistencia;;
    *tenant*|*config*|*settings*|*.toml|*.env*) echo configuracion;;
    docs/*|*.md) echo docs;;
    tests/*|*.test.*) echo tests;;
    apps/web/*) echo web;;
    apps/server/*|packages/*) echo backend;;
    *) echo otros;;
  esac
}
export -f categorize; export BASE BASESHA OUT
one() {
  b=$1; sha=$(git rev-parse "$b"); date=$(git log -1 --format=%cs "$b")
  ahead=$(git rev-list --count "$BASESHA..$sha")
  if [ "$ahead" = 0 ]; then printf '%s\t%s\t%s\t0\t0\t0\t0\n' "$b" "${sha:0:9}" "$date"; return; fi
  ch=$(git cherry "$BASESHA" "$sha" 2>/dev/null || true)
  plus=$(grep -c '^+' <<<"$ch" || true); minus=$(grep -c '^-' <<<"$ch" || true)
  mb=$(git merge-base "$BASESHA" "$sha" 2>/dev/null || echo "")
  [ -z "$mb" ] && { printf '%s\t%s\t%s\t%s\t%s\t%s\tNO_MERGE_BASE\n' "$b" "${sha:0:9}" "$date" "$ahead" "$plus" "$minus"; return; }
  touched=$(git diff --name-only --no-renames "$mb" "$sha" | sort)
  differ=$(git diff --name-only --no-renames "$BASESHA" "$sha" | sort)
  pend=$(comm -12 <(echo "$touched") <(echo "$differ") | sed '/^$/d')
  n=$(sed '/^$/d' <<<"$pend" | wc -l)
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$b" "${sha:0:9}" "$date" "$ahead" "$plus" "$minus" "$n"
  while IFS= read -r f; do [ -n "$f" ] && printf '%s\t%s\t%s\n' "$b" "$f" "$(categorize "$f")" >> "$OUT/pf.$$.$BASHPID"; done <<<"$pend"
}
export -f one
git for-each-ref --format='%(refname:short)' refs/remotes/origin | grep -v '^origin$\|HEAD' |
  xargs -P 8 -I{} bash -c 'one "$@"' _ {} | sort > "$OUT/branches.tsv"
{ cat "$OUT"/pf.* 2>/dev/null || true; } | sort > "$OUT/pending-files.tsv"; rm -f "$OUT"/pf.*
echo "base $BASESHA" > "$OUT/BASE"
