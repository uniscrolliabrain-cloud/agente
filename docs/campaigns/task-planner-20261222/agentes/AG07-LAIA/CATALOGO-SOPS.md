# Catálogo técnico de LAIA — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; ninguna pieza está instalada ni autorizada por aparecer aquí. Consultar `packages/domain/src/kernel-contracts.ts`, `docs/manual/07-KERNEL.md`, `08-RUNTIME.md`, `13-API.md` y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear otro orquestador, scheduler, task store ni estado empresarial paralelo.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| Tareas y runtime existentes (`task-board-read.ts`, API tasks) | Leer estado operativo, dependencias, agentes, bloqueos y resultados; los efectos siguen el runtime nativo | E: reutilizar proyecciones; no añadir DAG a Procedure v2 ni crear tarjetas paralelas |
| Eventos, recibos y store PG | Fuente de hechos y transiciones; identificar cambios desde un cursor | E: consultar con permisos y cobertura; no usar narrativa LLM como hecho |
| Aprobaciones del kernel | Decisiones humanas específicas, revisión y autorización | E: reutilizar contrato; una prioridad de LAIA no sustituye aprobación |
| `/api/company`, `/api/actions`, `/api/analytics/overview` | Lecturas agregadas para centro de mando y seguimiento | E: verificar auth, tenant, filtros y cobertura; no mezclar objetivo con resultado |
| `/api/agent-personas` | Personas publicadas y actividad | E: lectura; no confundir publicación con autorización ni actividad con resultado |
| `Files` / `RAG` | Fuentes, documentos y fichas con procedencia | E: descriptivo; no autoridad ni permiso |
| Bitácora de diez minutos | Diseño del fundador: corte cada diez minutos con cursor y síntesis de hechos | N/A: usar scheduler/runtime existente; no hay automatización activa |
| Chat / Fast | Interfaz de comunicación; explica estado y pide decisión | E: no concede permisos; Slow propone, Kernel valida, Runtime ejecuta |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `engine/routes.ts` monta la lectura del tablero de tareas; `engine/agents/personas/routes.ts` expone `/api/agent-personas`; `app.ts` agrupa rutas HTTP; verificar los endpoints y contratos exactos antes de programar. LAIA reutiliza tareas, eventos, recibos, aprobaciones, store y runtime; no crea un segundo orquestador. Ocho ventanas de supervisión son organización del trabajo, no barrera de ejecución ni duración mínima; las tareas independientes continúan si LAIA no responde. Un handoff directo entre profesionales es válido y trazable; LAIA relaciona por referencias y revisiones, no copia estados. Las lecturas son tipadas y read-only; las acciones pasan por kernel/runtime. El LLM redacta síntesis y propone prioridades, pero no calcula métricas financieras, no inventa causalidad y no autoriza.

## Bitácora cada diez minutos (requisito de diseño, no activo)
Cada diez minutos, mediante el scheduler/runtime existente, consultar cambios desde el último corte confirmado: tareas, eventos, recibos, oportunidades, encargos, cobros acreditados, decisiones, documentos y actividad profesional. Generar síntesis cognitiva con referencias a hechos, avances, bloqueos, próximas acciones y aprendizajes; persistir entrada versionada y cursor con contratos existentes. Una ejecución por ventana lógica, idempotencia, exclusión de solapamientos, recuperación del cursor tras interrupción y reconciliación de cortes pendientes. No perder acontecimientos ni duplicar notificaciones; un corte sin cambios se registra sin ruido. Los eventos críticos y proyecciones deterministas pueden actualizar interfaces de inmediato. Notificaciones internas deduplicadas por evento y destinatario; notificaciones externas solo con autoridad y canal configurado. Horario activo y coste de inferencia están por decidir; no automatizar.

## Pipeline compartido propuesto (A/N)
- `L-01 situación`: fuentes canónicas → relacionar por referencia y revisión → `SharedHorizon` con cobertura y fecha. Una lectura incompleta no autoriza inferir éxito o fracaso.
- `L-02 colaboración`: necesidad concreta → fuente y destinatario → validar referencia, duplicado y autoridad → tarea o mensaje interno por contrato existente → recibo. Profesionales pueden colaborar directamente.
- `L-03 dependencias`: requisito → responsable → distinguir bloqueo real de espera artificial → proponer trabajo independiente; conflictos de recursos por mecanismos nativos. Prioridad propuesta no equivale a cancelación.
- `L-04 decisión`: problema, hechos, alternativas, costes, riesgos, alcance, vigencia y consecuencias → aprobación específica por kernel → ejecución autorizada → recibo. Si cambia revisión o alcance, revalidar.
- `L-05 inteligencia colectiva`: eventos y recibos reales → indicadores deterministas con cobertura → hipótesis → contraste profesional → propuesta de prioridad o SOP → revisión. No convertir storytelling en memoria factual.
- `L-06 bitácora`: cambio desde cursor → agrupar y deduplicar → síntesis con `factRefs` → corte versionado → actualizar cursor → notificar solo lo relevante. Un corte vacío no genera alerta.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `SharedHorizon`: `{asOf, sourceRefs[], objectives[], activeDecisions[], factsRefs[], coverage, gaps[]}`. Separa objetivo, decisión y resultado.
- `InitiativeMap`: `{initiativeKey, ownerRef, sourceRefs[], state, dependencies[], blockers[], nextAction, reviewedAt}`. Referencias canónicas, sin copiar tableros.
- `CollaborationOpportunity`: `{needRef, fromRef, toRef, sourceRefs[], expectedHandoff, duplicateOf?, status:"proposed"|"sent"|"accepted"|"done"|"discarded"}`. No obliga a pasar por LAIA.
- `DistributionResource`: `{resourceRef, demoRef?, conversationRef?, rightsRefs[], allowedChannels[], approvalState, unknowns[]}`. Enlaza Pedro/Carla; no publica.
- `KnowledgeNeed`: `{needRef, question, requesterRef, sourceRefs[], gaps[], priorityReason, decisionRef?}`. Para Juan; no autoriza RAG.
- `EconomicConstraint`: `{constraintRef, sourceRef, currency, amount?, assumptions[], impact, alternatives[], unknowns[]}`. Antonio confirma; no gasto.
- `DependencyMap`: `{workRef, dependsOnRefs[], blockers[], independentWorkRefs[], ownerRefs[], asOf}`. Distingue bloqueo real de espera artificial.
- `HighImpactBrief`: `{briefRef, decisionNeeded, factsRefs[], options:[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`. Recomendación no es autorización.
- `LogCut`: `{cutRef, windowStart, windowEnd, cursorBefore, cursorAfter, factRefs[], changes[], blockers[], nextActions[], empty, version}`. Idempotente; sin hechos no inventa actividad.
