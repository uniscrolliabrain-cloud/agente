# 02 · Archivos tocados

## 1. Commit `f89320f41` · Observabilidad real (19 archivos, +1186 / −34)

| Archivo | Cambio | Por qué |
| --- | --- | --- |
| `apps/server/src/engine/observation/overview.ts` (nuevo, 234 líneas) | Catálogo de 30 espacios, `readToolLinks`, estado de exportadores, hallazgos a partir de `evaluateAlerts` y salud, `buildObservationOverview`, `overviewMarkdown`. | Una sola punta de lectura para el informe. Sin reglas de alerta nuevas ni escritura. |
| `apps/server/src/engine/observation/routes.ts` (+26) | `GET /overview?window=24h\|7d\|30d&format=json\|md`, bajo el middleware de administrador existente. | Expone el informe con la misma frontera de permisos y de operador que el resto. |
| `apps/web/src/api/observation.ts` (+14) | Tipos `ObservationOverview` y `readOverview`. | Cliente del nuevo endpoint. |
| `apps/web/src/product/observation/evidence.ts` (+22) | Validador estricto `inspectOverview`; URLs https sin usuario, consulta ni fragmento. | No pintar datos que no cumplan el contrato. |
| `apps/web/src/workspaces/observability-v1/OverviewPanel.tsx` (nuevo, 129) | Selector de periodo, «Actualizar», hallazgos, conexiones, fuentes y los 30 espacios. | El espacio inicial de diagnóstico. |
| `apps/web/src/workspaces/observability-v1/ContextPanel.tsx` (nuevo, 63) | Turnos y metadatos de contexto de la traza. | Sustituye «en construcción» por el dato real que ya existía. |
| `apps/web/src/workspaces/observability-v1/workspace-registry.ts` (nuevo, 42) | Catálogo único de 30 espacios y totales (24 listos, 2 parciales, 4 sin fuente). | Menú, contador e informe usan la misma verdad. |
| `apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx` (−/+ 37) | Nuevo grupo «Hoy» con «Informe» como espacio inicial; contador desde `WORKSPACE_TOTALS`; comentario actualizado a 30 espacios; texto de consumo sin «pendiente». | El progreso deja de ser «18 / 18» escrito a mano. |
| `apps/web/src/workspaces/observability-v1/RealObservability.tsx` (−/+ 32) | Enrutado de `informe` y `contexto`; vistas parciales de `entregas` y `egress`; `PENDING` reducido a `rag`, `rls`, `auditoria`. | Cada espacio declara su fuente o su hueco. |
| `apps/web/src/workspaces/observability-v1/observability.css` (+37) | Estilos del informe, conexiones, fuentes, espacios y notas. Incluye el arreglo `.ob-finding-list header` (`justify-content: flex-start; padding: 0; border-bottom: 0`). | Fallo visual visto en el navegador: la cabecera heredaba estilos de `.ob-panel header`. |
| `tests/observacion/overview.test.ts` (nuevo, 79) | 3 pruebas: sin actividad (`no-data`), alerta crítica con evidencia y aislamiento entre empresas; enlaces y salud de exportadores sin secretos; paridad del catálogo con la web. | Proteger honestidad, permisos y contrato. |
| `.github/workflows/observatorio.yml` (−/+ 19) | Paso de gates con `id` y `continue-on-error`; paso final que falla si los gates fallaron; resumen y artefacto con `if: always()`; aviso de fallo movido al final. | Que un gate rojo no impida publicar el informe, pero sí deje el run en rojo. |
| `.github/workflows/certificar.yml` (+7) | Mismo patrón de gate no bloqueante y paso final de fallo. | Igual que el observatorio. |
| `scripts/observe/run-gates.ts` (+1) | `process.exitCode = 1` si algún gate falla. | El código de salida refleja el resultado. |
| `infra/observability/grafana/agntia-observabilidad.json` (−/+ 2) | Panel p95: métrica corregida a `agente_kernel_stage_duration_ms_bucket`. | La métrica anterior no coincide con la que expone el código. |
| `infra/observability/README.md` (+14) | Documenta `/overview`, su permiso, `format=md` y la frontera de operador; enlace al diseño de botones. | Que la guía operativa no quede vieja. |
| `docs/observabilidad/README.md` (−/+ 2) | Estado MT14 actualizado: decisión del fundador del 16 dic sobre publicación con `AGNTIA_OBS_PUBLIC_OK=1`. | Coherencia con la decisión registrada. |
| `docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md` (nuevo, 228) | Diseño y estado de implementación de la UX real. | Documento de referencia. |
| `docs/observabilidad/2026-12-24-diseno-botones-auditoria.md` (nuevo, 232) | Diseño de botones que lanzan auditorías, workflow nuevo propuesto, IA opcional y campañas. | Preparar la siguiente fase sin implementarla. |

## 2. Commit `91a282e75` · Auditorías transversales (6 archivos, +671)

| Archivo | Qué contiene |
| --- | --- |
| `docs/observabilidad/auditorias/README.md` | Índice, estados (`andamiaje`, `sin-uso-revisar`, `limpieza`, `no-tocar`), alcance, método reproducible. |
| `docs/observabilidad/auditorias/2026-12-24-codigo-muerto.md` | Inventario legible de andamiaje, sin-uso y claves de `package.json`. |
| `docs/observabilidad/auditorias/2026-12-24-codigo-muerto.json` | El mismo inventario en formato máquina, con SHA-256, bytes, referencias y estado. |
| `docs/observabilidad/auditorias/2026-12-24-duplicados-sin-web.md` | Listas de gates, helpers duplicados, notificaciones, capas de observabilidad y despliegue. |
| `docs/observabilidad/auditorias/2026-12-24-multitenant-por-instalacion.md` | Auditoría del multitenant compartido frente a un cliente por instalación. |
| `docs/observabilidad/auditorias/2026-12-24-multitenant-anexo-tecnico.md` | Coste por petición, dependencia de membership en 25 ficheros, datos a migrar, backups y tests. |

## 3. Merge `abeb92554` · Sprints N1–N6 (30 archivos, +1229 / −19)

Viene de `campaign/informes-sprints` (`8613992cd`, `e29b70995`) y se juntó sin conflictos salvo `.env.example`, resuelto conservando los dos bloques (`CAPABILITY_PACKAGE_PINS` y `SPRINTS_RUNTIME`).

- Nuevos: `apps/server/src/engine/agents/personas/{professional-memories,sprint-model,sprint-report,sprint-runtime,sprint-schedule,sprint-sop}.ts`, `scripts/sprints-hacer.ts`, `tests/sprints-runtime.test.ts`, `docs/campaigns/informes-sprints/SEGUIMIENTO.md`.
- Modificados: `professional-brief.ts`, `capabilities/bootstrap.ts`, `cognition/v2/{knowledge,runtime}.ts`, `observation/sops.ts`, `service.ts`, `sop-executor.ts`, `tenant-records.ts`, `modelos.ts`, `professional-routes.ts`, `apps/web/src/api/professionals.ts`, `ProfessionalSheet.tsx`, `agenda.css`, `clientes/agntia/team.json`, `packages/domain/src/sop.ts`, `scripts/bootstrap-agency.ts`, `.env.example`, `package.json`, `docs/manual/{06-CONFIGURACION,08-RUNTIME,09-COGNICION}.md`.

## 4. Paquete de entrega (este directorio)

| Archivo | Qué es |
| --- | --- |
| `docs/observabilidad/entregas/2026-12-24/README.md` | Portada e índice. |
| `docs/observabilidad/entregas/2026-12-24/01-relacion-de-trabajo.md` | Trabajo de ayer y hoy, commits incluidos de la cadena. |
| `docs/observabilidad/entregas/2026-12-24/02-archivos-tocados.md` | Este inventario. |
| `docs/observabilidad/entregas/2026-12-24/03-catalogo-de-descubrimientos.md` | Todos los hallazgos con ID y evidencia. |
| `docs/observabilidad/entregas/2026-12-24/04-prep-auditoria-claude.md` | Preparación y prompt para Claude. |
| `docs/observabilidad/entregas/2026-12-24/05-verificacion-y-pendientes.md` | Pruebas, límites y siguientes pasos. |
| `docs/observabilidad/entregas/2026-12-24/hallazgos.json` | Catálogo de hallazgos en JSON. |

También se añaden enlaces a este paquete en `docs/observabilidad/README.md` y en `docs/observabilidad/auditorias/README.md`.

## 4b. Reauditoría de la tarde (commit `6042093fa`)

| Archivo | Cambio |
| --- | --- |
| `apps/server/src/engine/observation/routes.ts` | `safeParse` de la ventana y formato de `/overview`; responde 400 `INVALID_QUERY`. |
| `apps/server/src/engine/observation/overview.ts` | La conexión Sentry queda `unknown` cuando no hay salud de exportadores; detalle coherente con el enlace configurado. |
| `apps/web/src/product/observation/evidence.ts` | Validador estricto: ids únicos en fuentes y conexiones, URL https sin consulta ni fragmento, espacio destino existente. |
| `apps/server/src/engine/agents/personas/sprint-runtime.ts` | Errata «escreibas» → «escribas». |
| `apps/web/src/lib/call-timing.ts` | `serverTimes` acepta claves con mayúsculas y guiones y las normaliza. |
| `package.json` | Retiradas 7 claves inertes; `dev:doppler` intacto. |
| `tests/observacion/overview.test.ts` | Pruebas de 400, 403 de miembro no administrador y estados de Sentry. |
| `tests/llamadas/tiempos.test.ts` | Prueba de `Server-Timing` con mayúsculas/guiones/valores inválidos. |
| `apps/web/tests/observation-evidence.test.ts` | Nueva prueba del contrato estricto del validador web. |
| `docs/observabilidad/entregas/2026-12-24/06-reauditoria-2026-12-24.md` y enlaces en los demás documentos | Informe de la segunda pasada. |

## 5. Archivos que no se han tocado (y por qué)

- `apps/web/**` fuera de `observability-v1`, `api/observation.ts` y `product/observation/evidence.ts`.
- `docs/legacy/**`: evidencia histórica.
- `.github/workflows/deploy.yml`, `.doppler.yaml`, `package.json` (`dev:doppler`): despliegue actual.
- Cualquier fichero de `docs/observabilidad/auditorias/` listado como `andamiaje` o `sin-uso-revisar`.
- Código de multitenant: solo auditado.
- `origin/campaign/maduracion-25` (lexicón), `main` y repos hijos.
