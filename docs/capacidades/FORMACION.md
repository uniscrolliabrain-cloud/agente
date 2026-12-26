# Capacidades de formación (paquete C8 `agntia-formacion`)

El repositorio hijo `agntia-formacion` (trabajo local de diciembre 2026, rama
`main` sobre `c0298d3`) expone **11 capacidades** deterministas de lectura y
propuesta para el curso de reels de gestoría. No hay portal, ni base de datos
propia, ni servicio HTTP: la lógica es pura y los datos son el catálogo de 167
fichas generado desde `reels/fichas/gestoria/`.

Nada se publica, se sube, se envía, se firma, se matricula ni se emite
certificado. Cada respuesta lleva `status: "ok"` y `flags` a `false`.

## Piezas en este repositorio

| Pieza | Ruta |
|---|---|
| Lógica pura (copia idéntica del hijo) | `apps/server/src/engine/capabilities/formacion-core.ts` |
| Catálogo generado (167 fichas + digest) | `apps/server/src/engine/capabilities/formacion-catalog.generated.ts` |
| Paquete nativo C8 (manifiesto + 11 ejecutores) | `apps/server/src/engine/capabilities/formacion-package.ts` |
| Instalador nativo registrado | `apps/server/src/capability-installations.ts` (`agntia-formacion`) |
| 11 recetas deterministas (capacidad + guardar) | `clientes/agntia/sops/formacion.ts` |
| Pin del paquete | `scripts/pin-formacion.ts` |
| Pruebas unitarias y de circuito gobernado | `tests/capacidades/formacion-package.test.ts`, `tests/capacidades/formacion-vertical.test.ts` |

En el repositorio hijo:

| Pieza | Ruta |
|---|---|
| Lógica pura y contratos | `agntia-formacion/integration/capability-export-c8/formacion-core.ts` |
| Catálogo y manifiesto generados | `agntia-formacion/integration/capability-export-c8/catalog.generated.ts`, `catalog.manifest.json` |
| Candidato C8 de solo fuente | `agntia-formacion/integration/capability-export-c8/candidate.mjs` |
| Pruebas del candidato | `agntia-formacion/integration/capability-export-c8/candidate.test.mjs` |
| Generador | `agntia-formacion/scripts/export_capacidades_c8.mjs` |

`formacion-core.ts` y `catalog.generated.ts` son **idénticos** en ambos repos.
Las dos pruebas comprueban su SHA-256 y el digest del manifiesto; si cambias
uno, regenera y copia, o una de las dos pruebas falla.

## Capacidades

| Capacidad | Qué hace |
|---|---|
| `formacion.ficha.listar` | Lista y filtra las fichas por bloque, área, Odoo o texto. |
| `formacion.ficha.obtener` | Devuelve una ficha por id (`G-001`, `O-001`). |
| `formacion.ficha.validar` | Valida una ficha guardada o propuesta contra el esquema y el catálogo. |
| `formacion.guion.validar` | Valida un guion `reel-guion/1` contra su ficha: escenas, tiempos, texto, límite, Odoo y verbos. |
| `formacion.guion.borrador` | Prepara un borrador de guion de 41 s desde la ficha (marcado `borrador: true`). |
| `formacion.objetivo.proponer` | Objetivo general, específicos y criterio de logro desde la ficha. |
| `formacion.pistas.dar` | De una a tres pistas graduadas (no escribe el guion por el alumno). |
| `formacion.rubrica.proponer` | Rúbrica de 6 criterios y 3 niveles (revisión humana, sin nota oficial). |
| `formacion.licencias.revisar` | Revisa medios (`stock`, `musica`, `voz`) contra las reglas de licencias; no descarga nada. |
| `formacion.editor.plan` | Briefing, ajustes verticales y `plan_parcial.overlays` para el editor; no sube ni renderiza. |
| `formacion.curso.temario` | Bloques, fichas y orden recomendado del curso; no matricula ni certifica. |

`formacion.editor.plan` produce el mismo JSON que
`agntia-formacion/reels/video/guion-a-editor.mjs` para un mismo guion (probado
con `reels/plantillas/guion.ejemplo.json`).

## Activación (configuración confiable del host)

No necesita variables de entorno ni red. Solo el pin:

1. Imprime el pin:

   ```sh
   pnpm exec tsx scripts/pin-formacion.ts
   ```

2. Añádelo a `CAPABILITY_PACKAGE_PINS` (paquete `agntia-formacion` 1.0.0, sin
   `artifactDigest` porque el instalador es nativo).
3. En modo gobernado (`TENANT_CAPABILITY_BUNDLES=required`,
   `CAPABILITY_RUNNER_PROFILE=governed_v2`), añade los ids de capacidad al
   bundle de la empresa y a `allowedTools` del rol ejecutor.

## Ámbito y errores

- Entrada: objeto JSON plano, máximo 96 KB, sin claves `__proto__`,
  `constructor` o `prototype`, con campos permitidos por capacidad.
- Códigos: `FORMACION_INVALID_INPUT`, `FORMACION_INPUT_TOO_LARGE`,
  `FORMACION_INVALID_CONTEXT`, `FORMACION_FICHA_NOT_FOUND`,
  `FORMACION_GUION_INVALIDO`, `FORMACION_CATALOG_INVALIDO`,
  `FORMACION_PIN_IDENTITY_MISMATCH`, `FORMACION_NATIVE_ARTIFACT_UNSUPPORTED`.
- Las recetas asignadas a `carla` ejecutan una capacidad y guardan la propuesta;
  el paso de capacidad es opcional para que la receta se pueda validar en modo
  muestra sin el paquete instalado.

## Estado

Trabajo local sin commit ni fusión. La rama `agente` es `feat/gestoria-sops`
sobre `origin/antesala` (`73eb648c6`). `agntia-formacion` no tiene commit nuevo.
Las pruebas del candidato del hijo se ejecutan con
`node --test agntia-formacion/integration/capability-export-c8/candidate.test.mjs`.
