# Ledger de continuidad
Baseline funcional observado: 65126eb79b685e7760c1129803879f77d5505e14. Entregas documentales: c0b300e8 (C01-C05), 119b3ac4 (C06-C10). La entrega 3 completa roadmap/gates/handoff. No código funcional ni pruebas ejecutadas en las tres entregas.
Estado de 53 IDs: pendientes de reconciliación/ejecución según P/V/N de sus fichas; no son 53 defectos confirmados. No declarar ninguno certificado por este ledger.
Siguiente: W0 baseline y reconciliación de HEAD; después W1 C01-H01 y C02-H01 según dependencias. Prioridad P0: aislamiento, aprobación y frontera de efecto. Si un cambio posterior ya resuelve tarea, registrar evidencia y saltar.
## Registro por macroturno (añadir, no borrar historia)
- Fecha / agente / HEAD inicial / HEAD final:
- IDs seleccionados / estado previo / estado nuevo (OPEN, IN_PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED, NOT_APPLICABLE):
- Archivos y funciones / motivo / diff:
- Tests exactos / exit code / logs / NOT_RUN y motivo:
- Riesgos y decisiones / evidencia de cierre:
- Dependencias / siguiente ID / archivos a leer:
- Confirmación push / rama / no main ni deploy:

## 2026-11-29 — reconciliación de nueve commits posteriores a f8247356
HEAD observado: 0d9634f1992e7d0df0ec3a55d289d608f3948de9. Comparación GitHub: 9 ahead, 0 behind, 5 archivos; lista y mensajes de los nueve commits confirmados. Estado: implementación publicada parcial, NO_VERIFIED, no cierre de IDs.
| IDs | SHA | Archivo principal / avance | Riesgo residual |
|---|---|---|---|
| C02-H02 | 51a41714887434c5638d020df7f8bf0709feb6f1 | scripts/lib/viva-actor-activation.ts: identidad publicación/activación | manipulación y rollback |
| C02-H02/H03 | f5ec9694d39dbab94d84aeae892f1561a4f06854 | mismo archivo: head/receipt y replay | concurrencia y CAS reales |
| C02-H03/H04 | 45745292b9bd4a0fe6f0d93cd47533f66a392be4 | mismo archivo: revalidación decisión/asignaciones | carreras de revocación |
| C02-H01 | 84b89421602723a741ff518d31df0b39c7337bfa | apps/server/src/actions.ts: namespace aprobación | otros escritores/rutas |
| C02-H04 | 3b87af07fb61f8962d4a7151249ddae22cad4cdf | scripts/lib/viva-actor-activation.ts: delegación y SOP | catálogo y bundle vigentes |
| C02-H05 | 18383dcb90c149a44ebfb82ec6dfb3a021137f64 | scripts/provision-vertical-slice.ts: lock, receipts | datos históricos, reinstalación |
| C02-H06 | f86684fbffe155acec56b0f8f3c48e5e40411442 | apps/server/src/engine/agents/personas/registry.ts: expulsión tenant | convergencia multiproceso |
| C02-H06/C07-H04 | 93f157108faa9ba2cf5a6dffacd313a69cea85bd | apps/server/src/kernel/personas-bootstrap.ts: refresh/evicción | compatibilidad legacy y replay |
| C02-H07/C07-H02 | 0d9634f1992e7d0df0ec3a55d289d608f3948de9 | scripts/lib/viva-actor-activation.ts: evidencia staged, autoridad final | transacción/rollback real |
Pruebas nuevas en este delta: ninguna (comparación de archivos). Ejecución: NOT_RUN; no entorno Git autenticado local (DNS github.com no resuelve), conector disponible. Gates focales pendientes según 05-TEST-AND-GATES.md. No main, deploy ni proveedores reales. Siguiente C02-H08 + C01-H01, luego reconciliación C01-H02/H03; respetar dependencias de publicación y dominio.

## 2026-11-29 — C02-H08 / C01-H01: hardening del compilador existente
HEAD inicial 0d9634f1992e7d0df0ec3a55d289d608f3948de9; reconciliación publicada d82bb292ce25bb9ae35f1b882a8bcb31adaaee55. Estado IDs C02-H08/C01-H01: IN_PROGRESS (código parcial publicado, NOT_VERIFIED).
- 3bf923dc9c3dd884561a1bbbe24f1405f72f8dc0: packages/domain/src/actors/compiler.ts verifica blob SHA-1 Git y bytes de procedencia fijada mediante puerto ReadActorSource; rechaza fuente sin blob, aliases/asignaciones repetidos y verifica SHA-256 de retrato/documentos narrativos además de componentes. compileActorCandidate produce solo plan draft no instalable. scripts/actors/compile.ts añade --candidate, lectura UTF-8 estricta, rechazo de aliases de rutas/symlinks y resolución Git local del path en el commit sin fallback al working tree. scripts/lib/viva-actor-publication.ts y scripts/provision-vertical-slice.ts exigen el lector de procedencia, recompilan antes de publicar y conservan la aprobación vinculada al plan y estado disabled. No modifica activación.
- 6ff3b17c8f1f73d8cbaa6ed9f6ca6041d4d476ad: CLI rechaza tree u otros objetos como commit; añade prueba Git local con fixture temporal.
- Tests añadidos: tests/viva-actor-compiler.test.ts (7 casos: determinismo sin autoridad, identidad/revisión/digest/path/duplicados, procedencia, assets alterados, draft no publicable, aprobación rechazada sin transacción, CLI Git exacto/commit inválido). NOT_RUN: clon bloqueado por DNS; Node 22.16.0 disponible pero pnpm y Zod no disponibles en sandbox. Sonda independiente Git local (cat-file -t y ls-tree --full-tree desde subdirectorio) exit 0, no es test del repositorio. Pendiente: pnpm typecheck; pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=30000 tests/viva-actor-compiler.test.ts tests/vertical-slice-provision.test.ts; pnpm build:server; suite/gates según documentación.
- Decisiones/riesgos: el plan ahora incluye provenance y cambia su digest de aprobación; staged plans anteriores pueden rechazar replay y requieren re-staging/reaprobación gobernada, no sobrescritura silenciosa. El puerto de lectura debe ser confiable y resolver commit/path realmente; CLI implementa ese contrato, consumidores de API requieren revisión de composición. CLI presupone directorio Git local confiable y no garantiza resistencia a carreras de filesystem hostil. Límites de 256 KiB por archivo; activos mayores requieren política explícita, no bypass. La verificación de procedencia no demuestra por sí sola equivalencia semántica con la fuente ni autoridad. No verificados aún los doce manifests, reinstalación sintética con candidatos, todos los consumidores y sus imports, colisiones entre identidades o migración legacy. No declarar certificación.
- Siguiente: C01-H02/H03 (reconciliación explícita, cuarentena Juan homónimo, relaciones no autorizantes) y completar C02-H08 con inventario reproducible de los doce manifests y pruebas de staging/reinstalación en empresa sintética; luego C03 según roadmap. No main, deploy, UI ni proveedores reales. Certificación NO_GO.
