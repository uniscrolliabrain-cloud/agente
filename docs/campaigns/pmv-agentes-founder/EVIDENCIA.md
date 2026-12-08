# Evidencia (sandbox, 2026-12-07)

Base `main` @ `6773bbd`. Olas 1 y 2 aplicadas con `git apply`, sin conflictos. Node 22.23.5, pnpm 11.19.0, PGlite. Sin red a proveedores de LLM.

## Alcance del cambio

```
$ git diff --stat origin/main HEAD
18 files changed, 697 insertions(+)        # 0 borrados; solo package.json modificado (+1)
$ git diff --stat origin/main -- clientes/agntia/personas/*/persona.json
(vacío)
```

## Typecheck

```
$ npx tsc --noEmit -p tsconfig.json
apps/server/src/code/chat-history.ts(87,5): error TS1005: ',' expected.   # previo en main; arreglo en core-01 2194aa37
$ npx tsc --noEmit -p tsconfig.pmv.json
(sin errores en scripts/pmv-agentes.ts)
```

## Tests

```
tests/agency-bootstrap.test.ts tests/viva-c10-positive-slice.test.ts tests/agent-persona.test.ts
tests/viva-actor-knowledge.test.ts tests/kernel-persona-isolation.test.ts
# tests 28
# pass 28
# fail 0
```

## `pnpm pmv:agentes probar`

```
Instalacion complete; publicaciones: 5
Activado agntia-laia / agntia-marcos / agntia-pedro / agntia-antonio / agntia-juan-gestoria
OK ×6 por agente: recibo, tono, pautas (10/8/7/7/6), temas (22/22/22/21/20), presupuesto (6785/6498/6024/5771/5555 B), hilo
OK memoria de trabajo registrada y recuperable
OK la memoria de trabajo llega al contexto de LAIA
OK un agente no publicado ni activado (agntia-ana) es rechazado por el runtime
Todas las comprobaciones pasan.   (33/33)
```

## Suite completa

No se repitió en v2: el cambio es aditivo, sin core y sin ficheros que importen los tests existentes. En la v1, sobre `6d2bb09`, la suite dio 1400/1440 con 10 fallos idénticos a los de `main` limpio: 9 por historial superficial del clon y 1 de `code-proxy`, ajeno a esta campaña.
