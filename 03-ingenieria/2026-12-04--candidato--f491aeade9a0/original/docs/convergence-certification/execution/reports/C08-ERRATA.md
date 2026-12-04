# Errata — artefacto del candidato C08

## Defecto del artefacto v1

El primer bundle entregado no era fiable como prueba de convergencia:

| Hecho | Comprobación | Resultado |
| --- | --- | --- |
| El commit llamado merge tenía un solo padre | `git rev-list --parents -n1 12c72f76` | `1 padres` |
| `main` no era ancestro | `git merge-base --is-ancestor 8257d669 12c72f76` | exit 1 |
| Los objetos de `main` no viajaban | `git cat-file -e 8257d669` en el clon | no existe |
| El clon no dejaba árbol montado | `git clone bundle` | `remote HEAD refers to nonexistent ref` |

Causa: el estado de merge no llegó al commit. Al crear la rama y commitear
después, `MERGE_HEAD` ya no existía y el commit quedó con un único padre. El
árbol contenía el trabajo de `main`, pero la genealogía no lo registraba.

El informe C08 afirmaba "el merge `12c72f76` tiene dos padres: `c8909181` y
`8257d669`". Era falso, y se escribió sin comprobarlo.

## Corrección

El árbol se conservó byte a byte; solo se reconstruyó la genealogía.

```
merge nuevo     2a17701e37819834685e8f6a805356a1452ca118
padres          c890918189766e3ab6b52e5ca85aefe41c563c25
                8257d6699eaca2b2951cefc3ac360e49405b1a7a
árbol           27375004c99853e0d6e8adbce54e8ce68aae9cfa
árbol anterior  27375004c99853e0d6e8adbce54e8ce68aae9cfa   (idéntico)
```

Los ocho commits posteriores se replicaron sobre el merge reparado. La rama
anterior se conserva en `convergence/rondaII-pre-repair` para auditoría.

## Artefacto v2

| Dato | Valor |
| --- | --- |
| Bytes | 137 565 532 |
| SHA-256 | `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5` |
| Refs | `refs/heads/convergence/rondaII` y `HEAD` |
| HEAD | `6607b0c48e36403c97cb0ec58c03678291c712ee` |
| Commits alcanzables | 1957 |

Comprobado en un clon limpio del bundle: rama montada, `main` presente como
ancestro, merge con dos padres, árbol limpio. Reproducción sobre ese clon:
`pnpm install --frozen-lockfile` 5,2 s, `tsc --noEmit` 0 errores, suites focales
38/38.

## Alcance de la corrección

La errata corrige la genealogía y el modo de entrega. No cambia ninguna
conclusión sobre el código: el árbol es el mismo, y sus problemas siguen
abiertos (suite completa roja, clúster `trans01` sin diagnosticar, capacidades
latentes sin activar).
