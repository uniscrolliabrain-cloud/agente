# CONVERGENCIA 131 → 10 PAREJAS — Handoff para Codex
Fecha: 2026-12-03. Repositorio: uniscrolliabrain-cloud/agente.
Estado: PLANIFICACIÓN; NO ejecutar fusiones, borrados ni migración a producción sin validación humana.

## Evidencia y alcance
Consulta de ramas GitHub realizada el 2026-12-03: 131 ramas (paginación 100 + 31). Este recuento no demuestra integración, ausencia de commits exclusivos ni limpieza. El inventario detallado de commits, árboles, tests y documentación DEBE hacerlo Codex sobre un clon actualizado. No asumir que los 108 workspaces están presentes en un único registro ni que las ramas antiguas son descartables.

## Objetivo y topología
Conservar main como estable; preparar 10 parejas (20 ramas temáticas), más main = 21 ramas activas objetivo. Nombres propuestos (sujetos a auditoría):
ux/design, ux/work;
core/design, core/work;
cognition/design, cognition/work;
agents/design, agents/work;
code/design, code/work;
integrations/design, integrations/work;
business/design, business/work;
multimodal/design, multimodal/work;
platform/design, platform/work;
product/design, product/work.
La rama design conserva decisiones, especificaciones, historial y documentación; work conserva código en integración, campañas, pruebas y patchsets. No confundir diseño con rama estable ni asumir que work es desplegable. Considerar GitHub protected branches y CI.

## Familias detectadas (clasificación provisional)
Trans00–Trans06, exec/Trans*, converge/trans00-core, integration/trans00-core → core/platform.
viva/01–12, integration/viva-codex, campaign/convergence* → core/cognition/product según archivo.
campaign/actors-fractal*, campaign/agntes*, integration/agntes → agents.
campaign/code*, campaign/code-ux-redesign → code y ux (dividir por rutas/commits, no merge ciego).
docs/futuro-brainstorm-ux*, campaign/ux01*, feat/mobile-chat*, wip/mobile-chat* → ux/multimodal.
DOGFOODING, feat/dogfooding*, business* → business/product.
feat/cognition-v2*, campaign/c03-cognition → cognition.
probe/conectores*, docs/provider*, docs/doppler*, infra/* → integrations/platform.
ui-lab*, feat/ui-lab*, feat/landing*, release/* → ux/product.
LAIA, TRAINING, feat/voice* → agents/multimodal.
Los demás: clasificación individual por diff y contenido. Los nombres de ramas NO bastan como evidencia.

## Invariantes obligatorias
No perder ningún commit exclusivo, documento, asset, migración, test o decisión útil. No sobrescribir main ni hacer force-push. No borrar ramas remotas ni etiquetas. Mantener referencias inmutables de cada tip original y un manifiesto sha→destino. Preservar kernel deny-by-default, multitenancy, idempotencia, trazabilidad y regla Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Separar simulación de ejecución real.

## Worktree de simulación
Codex debe preparar un worktree NUEVO, separado del checkout activo, con rama temporal `convergence/staging-20261203` desde main actualizado. No crear inmediatamente las 20 ramas definitivas: primero simular su contenido en staging y/o refs temporales `convergence/candidate/<area>-<tipo>`. Usar `git worktree add ../agente-convergence-staging -b convergence/staging-20261203 origin/main` solo después de verificar que no existe y que el directorio está libre. Nunca borrar el worktree anterior. Guardar manifest y reportes en docs/convergence/2026-12-03/.

## Oleadas y entregables
0. Preflight: fetch --all --prune (sin borrar referencias locales), status, remotes, branches, protección, CI, baseline y snapshot refs. Exportar lista completa y SHA de 131 tips. Etiquetas o refs de respaldo verificables.
1. Arqueología: para CADA rama, merge-base con main, ahead/behind, commits exclusivos (incluidos equivalentes por patch-id), rutas tocadas, docs únicos, tests, propietario, estado, riesgo y dependencia. Comparar ramas entre sí para detectar duplicados y cambios divergentes.
2. Matriz: CSV/Markdown 131 filas, una por rama, columnas origen/SHA/familia/destino/design-work/commits únicos/conflictos/decisión propuesta/evidencia/estado. Estados: INTEGRAR, DIVIDIR, YA INTEGRADA, ARCHIVAR, BLOQUEADA, REVISIÓN MANUAL. Ninguna rama se cierra sin prueba.
3. Simulación: proponer orden topológico y ensayar merges/cherry-picks por familias en worktree aislado, sin alterar main. Registrar conflictos por archivo y hunk, riesgos de renames (apps/ui-lab vs apps/web), incompatibilidades de tests y posibles duplicaciones. No resolver por eliminación silenciosa.
4. Plan técnico: campañas por familia con fases, oleadas, patchsets PS-A..PS-N, hunks previstos, criterios de aceptación, rollback, CI y responsables. Entregar diffstat y preview de cambios. Evitar implementar features nuevas durante convergencia.
5. Certificación: typecheck, lint, pruebas focales y generales, build, smoke, auditoría de documentos, permisos, seguridad y despliegue en entorno NO productivo. Informar fallos con precisión; NO_GO ante pérdida de trabajo o tests críticos.
6. Gate humano: presentar matriz, simulación y reporte GO/NO_GO. SOLO con aprobación explícita crear/promover ramas definitivas, migrar trabajo y cerrar ramas antiguas con respaldo. Cambiar al nuevo worktree únicamente tras validación; conservar anterior hasta aceptación y rollback comprobado.

## Condiciones de cierre por rama
Tip SHA preservado, commits exclusivos integrados o justificados, documentación migrada, pruebas relevantes superadas, destino identificado, rollback y referencia de origen disponibles, revisión aprobada. Borrar remotas requiere autorización separada.

## Prompts para Codex — copiar íntegra
Actúa como arquitecto de convergencia y auditor de Git del monorepo uniscrolliabrain-cloud/agente. Tu misión inicial es SOLO DOCUMENTAR, AUDITAR Y SIMULAR la reducción de 131 ramas a 10 parejas design/work más main, usando el documento presente como contrato. Empieza verificando la lista actual real de ramas (puede haber cambiado), el SHA de cada una y los worktrees existentes. Crea un worktree aislado de staging sin tocar ni borrar el checkout actual. Analiza exhaustivamente commits exclusivos, patch-id equivalentes, divergencias, conflictos, documentación y assets únicos de TODAS las ramas; clasifica cada una y genera una matriz auditable 1:1, con evidencia reproducible (comandos, SHAs, rutas). No deduzcas estado por nombres de ramas. Prioriza reutilizar código y no duplicar componentes. Simula la integración por familias y entrega campañas con fases, oleadas, patchsets, hunks, pruebas, riesgos y rollback. Genera en docs/convergence/2026-12-03/ README.md, BRANCH-MATRIX.csv, INVENTORY.md, CONFLICTS.md, CAMPAIGNS.md, SIMULATION.md, CERTIFICATION.md y HANDOFF.md. Si no puedes verificar algo, márcalo PENDIENTE, no lo inventes. NO hagas merge a main, no force-push, no borres ramas, no despliegues, no renombres ramas compartidas y no promuevas el worktree candidato sin mi aprobación explícita. Al finalizar, informa exactamente qué se auditó, qué se simuló, qué falta y si recomiendas GO o NO_GO.
