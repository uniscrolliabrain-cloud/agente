# Catálogo técnico de Alfonso — gobierno y decisión
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; Alfonso no registra capacidades nuevas ni crea un sistema paralelo. Consultar `docs/manual/07-KERNEL.md`, `08-RUNTIME.md`, `11-CAPACIDADES.md`, `13-API.md`, [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md) y [PATRONES-COMPOSICION](../../CONTEXTO-COMPARTIDO/PATRONES-COMPOSICION.md).

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| Kernel y aprobaciones nativas | Autoridad, revisión, aprobación específica y recibo; Slow propone, Kernel valida, Runtime ejecuta | E: reutilizar; Alfonso prepara opciones, el fundador decide; no crear aprobaciones paralelas |
| Centro de mando (`/api/company`, `/api/actions`, `/api/analytics/overview`) | Estado de cartera, producción, caja, demanda, conocimiento y decisiones; cada indicador con fuente y cobertura | E: lectura con permisos; no usar fines narrativos como hechos |
| Task Planner y Agenda | Ocho ventanas, iniciativas, bloqueos, dependencias y estado operativo | E: proyecciones nativas; no inventar DAG ni porcentajes |
| `sales.quote.calculate` 1.0.0 | Requiere `requestRef`, `revision`, `snapshotDigest` y aprobación; calcula, no acepta ni cobra | A: revisar condiciones propuestas; sin snapshot autorizado, precio bloqueado |
| `revisar-pipeline` | `query_business→llm_generate→save_artifact`; narrativa sobre agregados | E/A: usar con cifras deterministas; no confundir propuesta con ingreso |
| Documentos y Files | Ofertas, condiciones, actas, evidencias y recibos con versión y fuente | E: enlace canónico; no copiar secretos ni originales sin referencia |
| RAG / conocimiento | Antecedentes, criterios y aprendizajes con procedencia | E: descriptivo, no autoridad; no presentar historia como hecho |
| Bitácora de LAIA cada diez minutos | Hechos, bloqueos, decisiones pendientes y cobertura temporal | N/A: diseño con scheduler/runtime existente; no automatizar; no confundir corte con aprobación |
| Chat / Fast | Explicar alternativas, consecuencias y qué decisión se pide | E: interfaz; no concede permisos ni obliga al fundador |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `packages/domain/src/kernel-contracts.ts` define Procedure v2 y contratos de autoridad; `engine/authority/` y `engine/execution/` aplican checkpoints y operaciones. Verificar contratos exactos antes de programar. Una aprobación cubre una revisión, alcance y recurso concretos; si cambia la revisión, se revalida. No agrupar autorizaciones heterogéneas como permiso general ni pedir aprobación de lecturas ya autorizadas. Las decisiones de gasto, precio, canal, intervención o publicación son del fundador y deben quedar registradas; Alfonso no las deduce de un objetivo narrativo. No usar LLM para aritmética financiera ni para transiciones deterministas; pedir a Antonio o al cálculo nativo. Sin fuente, mostrar `desconocido`, no rellenar con optimismo.

## Pipeline compartido propuesto (A/N)
- `D-01 perspectiva`: hechos y propuestas de profesionales → puntos que requieren decisión → `DirectionBrief` con opciones y consecuencias. No inicia trabajo por sí mismo.
- `D-02 revisión de oferta`: oferta versionada, alcance, viabilidad de Pedro, coste/margen de Antonio y condiciones de Marcos → `OfferReview` con riesgos y recomendación condicional → decisión humana → aprobación nativa.
- `D-03 alcance y canal`: propuesta de intervención o distribución → límites, permisos, riesgos y evidencia → `ScopeLimit`/`ChannelDecision`; sin autorización, queda pendiente.
- `D-04 aceptación`: entrega y evidencia de Pedro + aceptación explícita del cliente/Marcos + saldo de Antonio → `AcceptanceRecord`; Alfonso no firma ni cobra por otro.
- `D-05 cierre de día`: hechos verificables de siete profesionales y LAIA → `DailyDirectionSummary` con avances, bloqueos, decisiones pendientes y siguientes opciones. Revisar D01 antes de D02.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `DirectionBrief`: `{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`. Separa propuesta de aprobación.
- `OfferReview`: `{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}`. Recomendación no autoriza precio ni canal.
- `ChannelDecision`: `{channelRef, offerRef, audienceRef, policyRefs[], evidenceRefs[], risks[], decisionNeeded, decisionRef?}`. Sin permiso, no publicar.
- `ScopeLimit`: `{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`. Límites explícitos para no prometer de más.
- `CommercialTerms`: `{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`. Antonio propone y confirma; Alfonso decide.
- `DecisionOption`: `{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`. Alternativas comparables, no una sola respuesta inducida.
- `AcceptanceRecord`: `{engagementRef, deliveryRef, criteria[], evidenceRefs[], acceptedBy, acceptedAt, limitations[], receiptRef?}`. Aceptación explícita y atribuible; no inventar cliente.
- `DailyDirectionSummary`: `{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`. Hechos verificables; sin métricas ficticias.
