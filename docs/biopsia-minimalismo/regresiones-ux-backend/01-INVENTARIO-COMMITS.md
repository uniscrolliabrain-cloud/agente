# MT01 — Regresiones UX → backend: inventario forense
Fecha: 2026-12-19. Solo documentación. Base congelada main: c783baed391d7df8bb1568dbeaee0a914629a8f6. Base comparativa: 154adf31012526ab394768c396045d830ac8cb1f.
[Diff acumulado](https://github.com/uniscrolliabrain-cloud/agente/compare/154adf31012526ab394768c396045d830ac8cb1f...c783baed391d7df8bb1568dbeaee0a914629a8f6).

## Método y cobertura
- 254 SHA únicos alcanzables desde main, filtro de fecha desde 2026-12-17T00:00:00Z (100+100+54). 199 mensajes coinciden con filtro amplio ux/chat/cognition/rag/code/context/document/workspace/professional/persona/actor/latenc/fast/slow; NO equivale a 199 commits UX.
- Comparación DAG base...head: 269 commits, 206 archivos de diff neto; 63 apps/web/src; 29 backend/dominio (28 apps/server/src, 1 packages/domain), +1240/-36 líneas en esos 29. Los 269 no equivalen a los 254 filtrados por fecha. Diff neto puede ocultar cambios revertidos y no acredita cada commit individual.
- Inventario de 484 refs (100+100+100+100+84); 37 ramas comparadas específicamente contra main, incluidas 11 en la pasada preliminar. No se han leído individualmente las 484 ramas ni los 254 diffs. Sin benchmark, SQL EXPLAIN, probes ni despliegue. Los costes son estáticos, no segundos medidos.
- Diffs de PR 157, 163, 164, 156, 160 y commits específicos; comparación de código vivo con base histórica. Los hallazgos pueden solapar arranque/persistencia/observabilidad: no incrementar contador maestro hasta reconciliar.

## Inventario neto backend (adiciones/eliminaciones)
| Ruta relativa a apps/server/src salvo última | +/- |
|---|---:|
| document-content-integrity.ts | 10/0 |
| engine/agents/personas/actor-knowledge.ts | 1/1 |
| engine/authority/response-edit-draft.ts | 31/0 |
| engine/code-campaign-store.ts | 110/0 |
| engine/cognition/v2/context.ts | 85/3 |
| engine/cognition/v2/professional-prompt.ts | 112/0 |
| engine/cognition/v2/professional-rag-bindings.ts | 105/0 |
| engine/cognition/v2/professional-rag-scope.ts | 38/0 |
| engine/cognition/v2/prompts.ts | 27/3 |
| engine/cognition/v2/provider.ts | 17/3 |
| engine/cognition/v2/rag.ts | 39/16 |
| engine/cognition/v2/response-edit-admission.ts | 38/0 |
| engine/cognition/v2/response-edit-reader.ts | 41/0 |
| engine/cognition/v2/response-edit-source.ts | 64/0 |
| engine/cognition/v2/runtime.ts | 77/6 |
| engine/cognition/v2/slow.ts | 12/2 |
| engine/cognition/v2/storage.ts | 1/0 |
| engine/conversation.ts | 19/0 |
| engine/execution/response-edit.ts | 80/0 |
| engine/execution/tool-executors.ts | 1/0 |
| engine/rag.ts | 16/2 |
| engine/response-edit-patch.ts | 54/0 |
| engine/response-revisions.ts | 33/0 |
| engine/routes.ts | 40/0 |
| engine/service.ts | 4/0 |
| engine/transversal/briefing/round-plan.ts | 33/0 |
| modelos.ts | 90/0 |
| threads-routes.ts | 61/0 |
| packages/domain/src/actors/founder-organization.ts | 1/0 |

## Registro de defectos y riesgos
Los enlaces de código son del SHA congelado. P0/P1 son prioridades propuestas, no autorización de cambio.

### UX-001 P0 — Directorio de empresa activa amplifica una consulta global preexistente
PR [157](https://github.com/uniscrolliabrain-cloud/agente/pull/157). TeamDirectory.tsx:16-23 invoca getCompanyOverview y /api/agent-personas en paralelo. api/company.ts invoca /api/company. company-routes.ts:254-267 lista usuarios globales y consulta membershipsFor secuencialmente por usuario; 270-311 también lee hasta 500 roles y 501 tareas. La base 154adf31 ya contiene exactamente ese patrón: NO es una nueva implementación backend del PR157, sí un nuevo consumidor. Coste O(U global), N+1, overfetch. Cierre: consulta indexada por tenant, proyección de miembros, coste independiente de usuarios ajenos, misma autorización. Medir con U creciente y miembros constantes.

### UX-002 P0 preventivo — Navegación en camino crítico Fast, aún sin montaje acreditado
Commit [65aefc43](https://github.com/uniscrolliabrain-cloud/agente/commit/65aefc4357212a6a85f25ea0c84e1930fe487438), PR163. runtime.ts:437,460; professional-prompt.ts:145-197: resolve location, readMethod, readSources, validación por fuente cuando no hay batch, assertCurrent que relee ubicación/método/fuentes. App.tsx:207 llama useChat con cuatro argumentos; sexto navigationContext no se pasa. Búsqueda de turnPromptPorts solo localiza declaración/uso, tests y plan; app.ts no monta el puerto. CIERRE-10.md:100-101 prescribe montaje pendiente. prepareFastTransversalPrompt:209-210 retorna si no hay navegación y lanza TURN_CONTEXT_PORTS_UNAVAILABLE si la hay sin puerto. Por tanto no atribuir latencia de producción actual a este camino; activarlo a medias puede bloquear turnos. Cierre: montaje atómico productor/consumidor, snapshot contextual acotado y versión verificable; medir coste con y sin contexto y cambios/revocaciones.

### UX-003 P0 — Monitor de revocación preexistente amplificado por nuevos verificadores
runtime.ts:480-497,534-557,609-622. Timer 500ms por turno, guard local contra solapamiento, readSnapshot y assertTurnContextCurrent. La base 154adf31 runtime.ts:449-457 ya tenía timer y revalidación; no atribuir su creación a estos commits. PR163 añade navigationPrompt al verificador; PR164 añade verificación de scope profesional alrededor de snapshot. La verificación por delta ya fue reducida a ventana de 1s; no afirmar consultas por token en HEAD. Cierre: invalidación versionada y verificaciones agrupadas, preservar revocación y garantía de primer token/recibo. Medir lecturas por turno, segundo y concurrencia.

### UX-004 P0/P1 — RAG profesional: cascada de verificación y N+1 condicional
PR [164](https://github.com/uniscrolliabrain-cloud/agente/pull/164), commit [abf6a75a](https://github.com/uniscrolliabrain-cloud/agente/commit/abf6a75a3c5ca8c00c72836f9132c169a91e1985). runtime.ts:631-653: readPins, assertPersonaCurrent, readProfessionalRagBindings, resolveProfessionalRagPins; context.ts:132-140 y 430-433 verifica antes/después; professional-rag-bindings.ts:20-45 resuelve fuentes en bucle secuencial, verifica publicación antes/después; rag.ts:20-34,98-107,133-152 vuelve a verificar. El reader es opcional; búsqueda de createProfessionalRagBindingReader y readProfessionalRagBindings no muestra composición productiva, y el comentario del reader exige certificar writer/approval antes de activarlo. Incluso con pins vacíos, la rama profesional no preparada invoca assertPersonaCurrent al verificar. No afirmar que N+1 documental esté activo. Cierre: verificación de versión/epoch y batch de fuentes, coste acotado y pruebas de revocación y A/B/A.

### UX-005 P1 — Recibos pequeños servidos por censo completo
Commit [4b349ca6](https://github.com/uniscrolliabrain-cloud/agente/commit/4b349ca6bbeac223738ed45cdeb85d5ea36e9e16), CensusPanel.tsx:90-104, product/decisions/effects-projection.ts. Backend observation/routes.ts:38-44 llama cognitiveCensus; census.ts:45-90 y 205-215 agrega múltiples dominios. La pantalla reutiliza un censo existente (no se prueba nueva petición separada por recibo); no es regresión SQL directa de ese commit. Riesgo de copiar este patrón a otras vistas. Cierre: separar proyección acotada y reutilizar resultado existente cuando ya se ha calculado, evitar recalcular todo por una tarjeta.

### UX-006 P1 — Campañas: join en memoria y truncamiento
PR [156](https://github.com/uniscrolliabrain-cloud/agente/pull/156). engine/code-campaign-store.ts:43-49: listMacroturns lee hasta 1000 macroturnos del owner, filtra campaña y lee hasta 1000 tareas; tasks.filter por turno. O(M*T), hasta 1e6 evaluaciones con límites saturados, cobertura incompleta si filas de otras campañas desplazan las relevantes. Cierre: consulta selectiva por campaña/turno, índice, paginación con cobertura explícita, conservar aislamiento y CAS.

### UX-007 P1 — Edición de respuestas: trabajo adicional al abrir chat
Commits [ffdae0b3](https://github.com/uniscrolliabrain-cloud/agente/commit/ffdae0b3c2ae882cf1b558761e95654eccc8d5c6) y [aae49d89](https://github.com/uniscrolliabrain-cloud/agente/commit/aae49d894469d230d96834a5056e2b23780b722c). useChat.ts:90-110 carga getThread, después getResponseRevisions sin acción de edición; base useChat.ts:81 solo getThread. threads-routes.ts:51-66,169-176: readThreadSnapshot = 3 lecturas store por intento, hasta 3 intentos; luego lectura response-revisions. Mínimo 4 lecturas store adicionales por petición exitosa, sin contar autorización; filtra series con messages.some (O(series*mensajes)). El historial se publica antes de revisiones, no afirmar que bloquea toda la visualización. POST:193-220 reescribe todas las series del hilo, límite 2MB, CAS; response-revisions.ts limita 100 revisiones por mensaje. Cierre: cargar revisiones al abrir edición/historial o proyección ligera con versiones; evitar duplicar historia, paginar y conservar CAS/idempotencia.

### UX-008 P1 preventivo — Preview documental: lectura y verificación repetida, rama pendiente
ux/closure-document-content @22c546a7. document-read-routes.ts:32-61: guard, read (metadata + autorización), files.bytes, SHA256, read otra vez, guard. Es una ruta de contenido específica, no arranque; integridad y permisos son necesarios. No afirmar defecto de seguridad ni activación en main. Medir bytes, coste de hashing, duplicación de autorizaciones; evaluar streaming/versión inmutable sin relajar integridad. Comparación de rama confirma 41/2 líneas en ruta y 10/0 helper.

## Ramas comparadas (ahead/behind; no sumar commits entre ramas)
| Rama | A/B | backend diferencial |
|---|---:|---|
| ux/closure-context | 2/172 | no |
| ux/closure-communications | 3/172 | whatsapp-outbound.ts |
| ux/closure-planning | 7/172 | projects-routes.ts |
| ux/closure-study | 4/139 | no |
| ux/closure-document-content | 12/172 | app, document-read-routes, integrity, files, domain |
| ux/closure-work | 0/234 | no |
| ux/closure-procedures | 2/139 | sop-routes.ts |
| ux/closure-analytics | 3/139 | no |
| closure/agntia-code-repositories-v2 | 1/139 | 9 archivos backend |
| ux-first/agntia-code | 47/548 | 4 archivos backend |
| convergencia/chat-editable | 0/139 | no |
| ux/closure-editor | 0/236 | no |
| ux/closure-navigation | 0/235 | no |
| ux/closure-documents | 0/248 | no |
| ux/closure-receipts | 0/249 | no |
| ux/branding-base | 0/1880 | no |
| ux/code-observation | 0/250 | no |
| ux/company-learning | 0/259 | no |
| ux/composition | 0/254 | no |
| ux/decisions-receipts | 0/363 | no |
| ux/conversation-communications | 0/266 | no |
| ux/document-content-contract | 3/172 | integrity |
| ux/convergence-mt58 | 0/101 | no |
| ux/documents-knowledge | 0/352 | no |
| ux/effect-evidence | 6/172 | no |
| ux/metrics | 0/363 | no |
| ux/mi-empresa-acordeon-dictado | 3/1316 | no |
| ux/procedures | 0/264 | no |
| ux/planning-contract | 5/172 | no |
| ux/navigation | 0/364 | no |
| ux/product-base | 0/368 | no |
| ux/work-organizer | 0/360 | no |
| cierre/03-ana-carla | 1/0 | no |
| cierre/04-contexto-chat | 1/0 | no |
| fix/chat-integrado | 0/349 | no |
| fix/chat-transversal-ux-runtime | 0/359 | no |
| fix/chat-recover-active-thread | 1/994 | no |

## Cambios que NO deben etiquetarse como regresión por defecto
- ux/closure-planning: reemplaza db.put por compareAndSwapExact para evitar pérdida de actualización. ux/closure-procedures: sustituye get+put por CAS y assertNotPublished. Son garantías de consistencia, no evidencia de regresión por sí mismas.
- provider.ts/modelos.ts: fallback secuencial de modelos antes de primera entrega; puede aumentar tiempo si falla proveedor, no múltiples llamadas normales demostradas. Medir separado de UX.
- QuickAccess usa localStorage; WorkSchedule usa timer local para reloj, no petición de backend. No confundir con polling remoto.
- PR160 abierto: inventario/revisión repositorios, checkout y evidencia; no imputar a main.
- 3c2a86c7 revierte assets/metadata de arranque; no atribuir a HEAD el coste de assets retirados.

## Siguiente MT02
Reconstruir circuitos con fan-out y costes store/SQL por interacción, baseline vs HEAD y ramas de activación. Prioridad: directorio, apertura chat, Fast/stream, RAG, observación y campañas. Separar caminos activos, opcionales, sin montaje, anteriores y pendientes. Reconciliar con 143 entradas previas y patologías de observabilidad; MT03 plan de saneamiento, gates de coste y regresión. No eliminar invariantes ni autorizar implementación.
