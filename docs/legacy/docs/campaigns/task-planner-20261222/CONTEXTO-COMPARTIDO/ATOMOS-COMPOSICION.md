# Átomos y combinaciones de composición técnica

Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Fuente de sprints `c5cb0e5b0662ebc193602074a44074907d3dd0eb`. Storytelling `agntiapro-tenant@fc55e715d0f11f070132b95a6c4eba41114456f4`. Estados: `E` = observado en código/definición del repo, no instalado ni autorizado; `A` = adaptación o pieza propuesta; `N` = faltante/candidato, no existe código. Esta biblioteca es notación de diseño: no registra capacidades nuevas ni activa nada.

## Capas y átomos

### L · Lectura tipada (sin efectos)
| Átomo | ID exacto | Límite observado |
|---|---|---|
| Herramientas de SOP | `query_business`, `read_web`, `recall_memory`, `read_workspace`, `read_mail_thread`, `inspect_pdf`, `ask_user` (`packages/domain/src/sop.ts`) | Leen según ámbito autorizado; no conceden permiso |
| Files | `apps/server/src/files.ts` (`import`, `ingestSource`) | Hash, `fsync`, `rename`; normal 10 MiB, media `AGNTIA_MEDIA_MAX_MB` (200 por defecto) |
| Agenda / tareas | `/api/agenda`, `/api/agent/tasks`, `task-board-read.ts` | Solo lectura; no store paralelo |
| Empresa y analítica | `/api/company`, `/api/actions`, `/api/analytics/overview`, `/api/agent-personas` | Agregados con permisos; no sustituyen recibos |
| Google Places | `packages/integrations/src/google-maps.ts` | `query` 3–500, `limit` 1–20, timeout 15 s, clave requerida |
| Contexto / RAG | `recall_memory`, `rag-sources` | Descriptivo; no autoridad |
| Conectores | Gmail/WhatsApp/Calendar/Drive/Resend/Composio | Requieren verificar scope, identidad y recibo; disponibilidad no asumida |

### D · Determinista (cálculo y control)
| Átomo | ID o ruta | Uso |
|---|---|---|
| Transformación TS | `[D A]` script de dominio o `code_run`/`code_await` (E, enum SOP) | Filtros, dedupe, agrupación, aritmética exacta, validación de referencias; `code_run` es efecto gobernado con claim |
| Secuencia de SOP | `sopSchema.steps` 1–50, `when`, `required` (`packages/domain/src/sop.ts`) | Procedimiento secuencial; sin DAG interno |
| Lotes | Tareas nativas independientes del runtime | Concurrencia acotada, checkpoint por elemento, resultado parcial |
| Idempotencia | Clave estable por operación, revisión y recurso | No reutilizar clave con entradas distintas |
| Importes | Decimal exacto o unidades menores | Nunca binario flotante; moneda explícita |
| Autoridad | `packages/domain/src/kernel-contracts.ts`, `engine/authority/`, `engine/execution/` | Revisión, aprobación específica, recibo, reconciliación |

### C · Cognición (`llm_generate` + esquema)
| Átomo | Esquema candidato | Regla |
|---|---|---|
| Extracción / clasificación | Zod/TS o Pydantic estricto (`z.strictObject`), refs obligatorias | Solo interpreta material delimitado; declara `unknowns[]` |
| Propuesta / redacción | JSON validado por consumidor; prompt con rol, tarea, contexto, restricciones, versión y criterio de rechazo | Nunca autoriza, nunca calcula cifras financieras ni transiciones |
| Puente generativo | Muse/Codex/Claude/GPT bajo brief, sandbox, presupuesto, timeout, artefactos, verificación y revisión | No añadir al enum de herramientas; no presumir harness activo |

### S · SOPs nativos (`clientes/agntia/sops.ts`, `E`)
| ID | Composición | Uso delimitable |
|---|---|---|
| `resumen-negocio` | `query_business`×3 → `llm_generate` → `save_artifact` → `prepare_email?` | Narrativa de agregados |
| `follow-up-3-dias` | `query_business` → `llm_generate` → `save_artifact` | Elegibilidad determinista antes de contacto; borrador |
| `primer-contacto` | `recall_memory` → `llm_generate` → `save_artifact` → `prepare_email` | Requiere canal, oposición y permiso; `prepare_email` no envía |
| `recordar-pago-vencido` | `query_business` → `llm_generate` → `prepare_email` | Verificar deuda real; no cobra |
| `revisar-pipeline` | `query_business` → `llm_generate` → `save_artifact` | Agregado determinista antes de narrar |
| `conciliacion-mensual` | `query_business`×2 → `llm_generate` → `save_artifact` | Sustituir aritmética LLM por cálculo exacto |
| `auditar-web-lead` | `read_web` → `llm_generate` → `save_artifact` | Evidencia pública; no envía formularios ni sondea |
| `agendar-discovery-call` | `prepare_event` → `save_artifact` | Propuesta; zona `Atlantic/Canary`; recibo confirma |
| `investigar-leads` | `service.execute` → worker tipado (`LEAD_FICHA_V1`, hasta 50 refs) | Solo fichas aceptadas; no busca en Places |
| `preparar-propuesta-piloto` | `recall_memory` → `llm_generate` → `save_artifact` → `prepare_email` | Precio solo con cálculo autorizado |
| `plan-implementacion-piloto` | `recall_memory` → `llm_generate` → `save_artifact` | Plan; no ejecuta entrega |
| `verificar-base-contacto` | `llm_generate` → `save_artifact` | Propuesta interpretativa; no autoridad jurídica |

Worker: `leads.ts`/`worker.ts` (`leadInvestigationInputSchema`, `seguimiento-leads`, `followUpDraftInputSchema`, `prepareFollowUpDraft`, `followUpIdempotencyKey`). Academia y otros clientes: `clientes/_academia/sops-academia.ts`, `clientes/agntia-iadev/sops.ts`, `clientes/agntia-sevende/sops.ts`, `clientes/maitreya/sops.ts`; referencia, no plantillas activas.

### K · Capacidades observadas (paquetes, `E/A`)
| ID | Conducta y límite |
|---|---|
| `sales.quote.calculate` 1.0.0 | Requiere `requestRef`, `revision`, `snapshotDigest` y aprobación; calcula, no acepta ni cobra |
| `webstudio.audit.html`, `webstudio.artifact.inspect` | Solo `web_artifact` aprobado con html/hash; límite 32768; no crawler |
| `marketing_segment_audience` 1.1.0 | Requiere snapshot/revisión/permiso y aprobación; salida 512 KiB |
| `branding.compile-design-tokens` | Compila tokens de marca aprobada; no inventa paleta |
| `video_preview` 1.1.0 (`@agntia/video 0.4.0`) | Identidad, claim, aprobación, at-most-once; no publica |
| `motion.behavior.compile` | Comportamiento visual con activos autorizados; no es generador completo |
| `vm.factura`, `vm.facturacion`, `vm.propuesta`, `vm.audit-web`, `vm.alta-cliente`, `vm.gmb-post-prepare`, `vm.social-post-prepare`, `vm.whatsapp-reply-prepare` | Skills sandbox; salida con `reviewRequired`; `writes` exige aprobación; nunca publican ni envían |
| `redes-package.ts` | Preparación con hashes y `approvalId`; variante final exige `redesC8`; preparar no publica |
| `clientes.case.read`, `clientes.case.open` | Lectura con binding; apertura con aprobación y recibo; no CRM universal |
| `SECURITY_READ_CAPABILITIES` (`cyber-package.ts`) | Lectura autorizada; aprobación; sin escaneo activo |

### A · Autoridad y efecto
`ask_user` o aprobación nativa del kernel → operación de efecto (`prepare_email`, `prepare_event`, `transition_entity`, capacidad con `requiresApproval`) → recibo `confirmado` o `incierto`. Un borrador, artefacto o vista previa no es efecto. Si el resultado es incierto: reconciliar antes de repetir; nunca reintento ciego.

### P · Persistencia, proyección y bitácora
`save_artifact` (E), registros PG y recibos (E), Task Planner/Agenda/Cartera/Documentos/Chat (proyecciones E), handoffs con `(emisor, receptor, refs, estado, criterio)` (A), bitácora LAIA cada 10 min con `cutRef`, `cursorBefore/After`, `factRefs[]`, `empty` (N/A).

## Combinaciones base
- **K1 · Lectura → evidencia → propuesta:** `[L E]` → `[D A]` normaliza/deduplica → `[C A]` esquema estricto → `[P E] save_artifact`; validador de refs.
- **K2 · Lote paralelo:** `[L E]` lote de refs → N tareas nativas independientes con clave idempotente, checkpoint y resultado parcial → agregado `[D A]`.
- **K3 · Borrador → decisión → efecto → recibo:** `[C A]` borrador → `[D A]` valida contenido, canal y vigencia → aprobación kernel `[E]` → efecto único → recibo confirmado/incierto.
- **K4 · Cálculo exacto → narrativa:** `[D A]` aritmética exacta sobre registros → `[C A]` solo redacta/explica → `[P E]`.
- **K5 · Artefacto versionado → revisión → uso:** capacidad `[E]` genera artefacto con versión/rights/claim → revisión humana `[A]` → consumo autorizado; publicar es otro paso.
- **K6 · Relación de referencias → brief:** `[L E]` fuentes canónicas → `[D A]` relación por referencia y revisión → `[C A]` síntesis con `factRefs` → `[P E]`.
- **K7 · Bitácora por cursor:** `[L E]` cambios desde cursor → `[D A]` agrupa/deduplica → `[C A]` síntesis con `factRefs` → `[P E]` versión + avance de cursor; vacío no notifica.

## Lectura de cada ficha D01
Cada ficha `agentes/AGnn/DIA-01/COMPOSICION.md` encadena átomos de estas capas con estado y límites. `GAP` nombra lo que falta; no se ha programado, instalado, autorizado ni ejecutado. `NOT_RUN`: runtime, proveedores, tests y operaciones reales.
