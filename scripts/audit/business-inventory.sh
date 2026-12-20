#!/usr/bin/env bash
# Inventario de activos empresariales (empleados, prompts, RAG, SOPs, memorias, semillas, persistencia, config)
# pendientes, deduplicado por ruta, con ramas portadoras y si la ruta existe en main.
set -euo pipefail
BASE=${1:-origin/main}; D=${2:-docs/audit/recuperacion-patrimonial/data}
CATS='empleados|prompts|rag|sops|memorias|semillas|datos-persistencia|configuracion'
git ls-tree -r --name-only "$BASE" | sort > /tmp/main-paths.$$
{ awk -F'\t' -v OFS='\t' '{print $1,$2,$3,"merge-base"}' "$D/pending-files.tsv"
  awk -F'\t' -v OFS='\t' '{print $1,$2,$3,"sin-merge-base"}' "$D/unrelated-unique-files.tsv"; } |
 awk -F'\t' -v c="^($CATS)$" '$3 ~ c' |
 awk -F'\t' -v OFS='\t' -v mp=/tmp/main-paths.$$ 'BEGIN{while((getline l<mp)>0)inmain[l]=1}
  {k=$2; cat[k]=$3; n[k]++; br[k]=br[k] (br[k]?",":"") $1; t[k]=t[k] ~ $4 ? t[k] : t[k] (t[k]?"+":"") $4}
  END{for(k in n) print cat[k],k,(k in inmain)?"modificado":"ausente-en-main",n[k],t[k],br[k]}' |
 sort -t$'\t' -k1,1 -k4,4nr > "$D/business-assets.tsv"
rm -f /tmp/main-paths.$$
# Ramas por volumen de activos empresariales unicos
cut -f6 "$D/business-assets.tsv" | tr ',' '\n' | sort | uniq -c | sort -rn > "$D/branches-by-business-assets.txt"
# Mecanismos de export/import/backup/seed en main (codigo y scripts)
git grep -nIiE '(export|import|backup|restore|seed|bootstrap|snapshot|dump)[A-Za-z]*(Tenant|Workspace|Business|Data|Records|Personas?|Employees?|Knowledge|Sops?|Memor)' "$BASE" -- apps packages scripts | sed "s|^$BASE:||" | cut -c1-220 > "$D/main-data-mechanisms.txt" || true
git ls-tree -r --name-only "$BASE" | grep -iE 'seed|fixture|backup|restore|export|import|migrat|bootstrap|\.sql$' | grep -vE '^docs/|node_modules' > "$D/main-data-files.txt" || true
