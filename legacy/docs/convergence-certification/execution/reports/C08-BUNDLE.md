# Anclaje de entrega — candidato `convergence/rondaII` (v2)

> El artefacto v1 queda **retirado**: su merge tenía un solo padre y `main` no
era ancestro. Véase `C08-ERRATA.md`.

| Dato | Valor |
| --- | --- |
| Fichero | `convergence-rondaII.bundle` |
| Bytes | 137 565 532 |
| SHA-256 | `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5` |
| Refs | `refs/heads/convergence/rondaII` y `HEAD` |
| HEAD | `6607b0c48e36403c97cb0ec58c03678291c712ee` |
| Merge | `2a17701e37819834685e8f6a805356a1452ca118`, dos padres |
| Árbol tras reparar | `27375004c99853e0d6e8adbce54e8ce68aae9cfa`, idéntico al previo |

`git bundle verify` lo declara correcto, con historia completa y algoritmo
sha1. Incluye `HEAD`, de modo que `git clone` monta la rama directamente.

## Reproducción independiente

Sobre un clon limpio del bundle, no sobre el árbol de trabajo del integrador:

```
pnpm install --frozen-lockfile      5,2 s, exit 0
pnpm exec tsc --noEmit              exit 0, 0 errores
tests focales (agntes-* + observer)  38/38
```

## Invariantes

- `main` sigue en `8257d6699eaca2b2951cefc3ac360e49405b1a7a`.
- `integration/agntes` sigue en `c890918189766e3ab6b52e5ca85aefe41c563c25`.
- Rama previa a la reparación conservada en `convergence/rondaII-pre-repair`.
- Ningún despliegue.
