# Anclaje de entrega — candidato `convergence/rondaII`

Cifras definitivas del bundle entregado con el macroturno 1 de C08.

| Dato | Valor |
| --- | --- |
| Fichero | `convergence-rondaII.bundle` |
| Bytes | 137 521 156 |
| SHA-256 | `ecee5ddd7e7fec156b5cc1a26f7dcf9f5208b9c51f8e9b21add4738c41453c00` |
| Ref única | `refs/heads/convergence/rondaII` |
| HEAD | `df8185b791468b1853b41f5a2ec9123219e8506e` |

`git bundle verify` lo declara correcto, con historia completa y algoritmo
sha1; `git bundle list-heads` devuelve una sola línea, la del HEAD anterior.

## Por qué el HEAD no es el de los commits de código

El HEAD incluye dos commits documentales (`bafb38e2`, `df8185b7`) posteriores a
la última reparación (`ab1d29be`). El bundle se regeneró después del último de
ellos, de modo que el ref que contiene es exactamente la punta de la rama: no
hay desfase entre bundle y rama.

## Relación con `C08.md`

La copia de `C08.md` que viaja dentro del bundle es la versión vigente en
`df8185b7`. Este fichero y la versión publicada de `C08.md` en esta rama
documental recogen las cifras del bundle regenerado y sustituyen a las del
primer bundle creado durante el macroturno.

## Invariantes

- `main` sigue en `8257d6699eaca2b2951cefc3ac360e49405b1a7a`.
- `integration/agntes` sigue en `c890918189766e3ab6b52e5ca85aefe41c563c25`.
- Ninguna rama fuente fue modificada, y no hubo despliegue.
