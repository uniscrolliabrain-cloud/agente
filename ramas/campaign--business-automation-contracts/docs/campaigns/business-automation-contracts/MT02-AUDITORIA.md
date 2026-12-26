# MT02 · Auditoría de reutilización, convergencia y dependencias
2026-12-10 · Rama campaign/business-automation-contracts · base a3def598a81fa249099e3dd7b7308de00fd20ca3 · Estado:
auditoría estática acotada y matriz publicadas; no certificación, no activación. MT01 se conserva.

## 1. Alcance Git y límites
Main seguía en a3def598 al comenzar. Antes de MT02, compare main...rama: 2 ahead, 0 behind, sólo README y CATALOGO-100
nuevos. Se consultó historia con búsquedas code/merge para 5–10 diciembre (la primera llegó al límite 100), 19
resultados de merge incluyendo falsos positivos por texto, nueve commits con sus listados de archivos/diff disponible y
comparaciones de rangos. Compare 59a9fc11 (05 dic 21:52 UTC)...main: 249 commits, 300 archivos devueltos (límite, no
total). Compare 07c23689...main: 110 commits, 286 archivos devueltos. Compare de7378c3...main: 20 commits, 109 archivos.
No se pudo reconstruir el primer padre exacto anterior al 05 ni enumerar todos los diffs/ramas: la API del conector no
devuelve padres en fetch_commit y la comparación grande limita archivos. No etiquetar como auditoría exhaustiva de cinco
días. El alcance es suficiente para definir restricciones y mapeo inicial; antes de código, revisar los diffs faltantes
con clon/CLI y comparar de nuevo HEAD. No certificar producción.

- **59a9fc11**
  - Archivos devueltos: 14
  - Impacto para campaña: Code bridge/chat-history/terminal/useCodeLive; proteger fluidez y replay.
- **add55e5d**
  - Archivos devueltos: 26
  - Impacto para campaña: Adjuntos compartidos, attachment-{source,store,transfer,vision,metadata}, files.ts, composer;
    no otro mecanismo de adjuntos.
- **618fb8f8**
  - Archivos devueltos: 68
  - Impacto para campaña: Tres empresas, SOPs y profesionales gobernados; preservar identidad y catálogos.
- **15521cdf**
  - Archivos devueltos: 68
  - Impacto para campaña: CORE01–05: PDP/PEP, actions, db-tenant, registry, SOP fence, triggers, command-map y port; no
    ampliar allowlist ni eludir claim.
- **2f0aff06**
  - Archivos devueltos: 6
  - Impacto para campaña: code_run/code_await en bootstrap y SOP fence: trabajo de código, no efecto empresarial.
- **07c23689**
  - Archivos devueltos: 37
  - Impacto para campaña: CORE01–10: Slow admission/retry, Fast runtime/chat, eventos/memoria/verificación; preservar
    observación y recibos.
- **de7378c3**
  - Archivos devueltos: 172
  - Impacto para campaña: conexión de interfaces, catálogo SOP chat, reads reales, políticas, sesión y SSE; nada de
    escritura directa ni demo real.
- **95f917fb**
  - Archivos devueltos: 18
  - Impacto para campaña: C1/C4/C5/C8 y tests de arquitectura: consumir el código, no redefinir.
- **a3def598**
  - Archivos devueltos: 109
  - Impacto para campaña: plano canónico, guardas de Code/Fast y coordinación de aspectos.


## 2. Ramas relevantes comparadas con main
Datos del conector en este turno; ahead/behind son Git, no medida de trabajo validado. No sumar ramas CORE encadenadas.

- **plano/a01-registro-capacidades**
  - Ahead / behind: 13 / 0
  - Acción: PR #51 borrador. C1 productor, no duplicar arnés ni inventario.
- **plano/guias-ejecutor**
  - Ahead / behind: 1 / 0
  - Acción: sólo cuatro docs en comparación; revisar antes de handoff.
- **campaign/core-11-rag-atencion**
  - Ahead / behind: 11 / 110
  - Acción: atención/prompts/RAG y rutas; B02 no tocar.
- **campaign/core-12-compilador**
  - Ahead / behind: 15 / 110
  - Acción: incluye CORE11 y bootstrap/preflight; B03, no modificar compilador.
- **campaign/core-13-organizacion**
  - Ahead / behind: 20 / 110
  - Acción: incluye CORE11/12 y personas/asignaciones; B04, no duplicar.
- **campaign/code-run-ui**
  - Ahead / behind: 0 / 195
  - Acción: ancestro de main.
- **code-pmv/fluidez**
  - Ahead / behind: 0 / 221
  - Acción: ancestro de main.
- **campaign/code-shared-attachments**
  - Ahead / behind: 71 / 249
  - Acción: diverge; 26 rutas de adjuntos, bridge, files y composer; el merge add55e5d existe: no remerge indiscriminado
    ni inferir equivalencia por SHA.
- **Trans03**
  - Ahead / behind: 0 / 2680
  - Acción: rama antigua comparada; PR #34 abierto no implica esta rama sea su head.
- **Trans01**
  - Ahead / behind: 0 / 2666
  - Acción: rama antigua comparada; idem PR #32.
- **conexion/dogfooding**
  - Ahead / behind: no resuelve 404
  - Acción: de7378c3 declara integración; no afirmar estado de rama inaccesible.


PRs abiertos observados: #51, #47, #34, #32, #28, #24, #23, #20, #19. No se modifican. Informe A01 de su propia rama
informa CI MT02 48539552869: 1591 tests, 1561 pass, 25 skip, 5 todo, 0 fail; 12 capacidades C1 verificadas según ese
informe, no ejecutadas aquí ni integradas. MT03 A01 todavía pendiente CI. A01 inventarió 35 SOPs exportados (12+12+11).
A19 advierte rutas threads/main-thread/conversation sobre store crudo: no construir handoff que asuma aislamiento del
hilo sin resolver. Mantener C1 sin interferir, solicitar cambios al productor por coordinación.

## 3. Registro y ejecutabilidad actuales (lectura directa)
apps/server/src/engine/capabilities/bootstrap.ts: 17 tools: read_mail_thread, read_workspace, import_pdf, inspect_pdf,
fill_pdf, prepare_email, prepare_event, read_web, save_artifact, ask_user, computer_command, query_business,
recall_memory, llm_generate, transition_entity, code_run, code_await. 5 registros extendidos: run_sop, investigar-leads,
send_email, send_whatsapp, create_calendar_event. Total 22 en bootstrap, no total de capacidades globales
(workspaces/otros catálogos). Los 22 declaran inputs/outputs/permisos vacíos en bootstrap: no inferir ausencia de PDP ni
contrato semántico suficiente; verificar ejecutor/runner, no editar bootstrap aquí.
engine/execution/tool-executors.ts buildToolExecutors: wraps lectura correo/workspace/negocio, artefactos, memoria, web,
computer, ask_user, prepare_email/event, llm_generate, transition_entity y codeRunExecutor importado. Registro no
equivale a executor y wrapper no equivale a SOP gobernado.
engine/execution/sop-fence.ts: 7 IDs directos de lectura/interacción (ask_user, read_workspace, read_mail_thread,
inspect_pdf, recall_memory, query_business, code_await), 2 adaptadores de escritura al runner (save_artifact→artifacts,
code_run→code-workspace), sujetos a contrato/digest y condiciones; no añadir al set ni relajar. No dar por ejecutables
prepare_email, prepare_event, llm_generate, transition_entity ni import/fill PDF por estar declarados. A07 es dueño.
engine/workspaces/governed-command-map.ts BINDINGS = Object.freeze([]): 34 módulos son catálogo/scaffold con comandos
declarados, no 34 verticales conectadas. No poblar mapa desde BA sin C7/C8 y compilación publicada.
packages/domain/src/child-inventory.ts 16 repos y compileChildInventory retorna authority:none, installable:false,
operationsVerified:0. child-selection.ts exige commit/version manifest y devuelve manifest-pinned sin autoridad.
child-bindings.ts reconciliador, no cargador. package.json tiene @agntia/ciberseguridad
file:vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz; evidencia de dependencia padre no prueba disponibilidad de
operaciones por tenant.

## 4. SOPs y operaciones existentes que hay que conservar
Padre: clientes/agntia/sops.ts IDs resumen-negocio, follow-up-3-dias, primer-contacto, recordar-pago-vencido,
revisar-pipeline, conciliacion-mensual, auditar-web-lead, agendar-discovery-call, investigar-leads,
preparar-propuesta-piloto, plan-implementacion-piloto, verificar-base-contacto. Academy factory
clientes/_academia/sops-academia.ts: bienvenida-{learner}, responder-consulta-{learner}, resumen-academia,
responder-interesado, resumen-comunidad-semanal, preparar-leccion-personalizada, feedback-entrevista-practica,
proponer-encargo-supervisado, recordar-cuota-pendiente, cuadre-mensual-academia. IADev añade revisar-proyecto-alumno y
plan-dia-challenge; SeVende añade revisar-entrega-encargo. Muchos SOPs usan llm_generate para selección/redacción y
guardan borrador. No son equivalentes a BA con acción externa automática. Preservar su semántica y versión; refactor
determinista de filtros/importes/fechas después de A07 y con pruebas C1, no durante esta campaña.
LeadsService (engine/leads.ts): discover/list/accept con PlaceId/leadRef scoped,
followUps/opposition/oppose/markFollowUp/scheduleFollowUp/recordInbound/bookAppointment y
followUpEligibility/detectFollowUpReply/looksLikeOptOut, MAX_FOLLOW_UP_STEPS=3. Reutilización prioritaria
BA-001/002/005/007/011/012/014/018/032, pero adaptador lead gen genérico no observado. No cambiar oposición/reply
suppression ni ampliar el número de pasos. SOPTriggerEvaluator evaluate/sweepFollowUps y parseCron/compileEmailMatcher:
no cron paralelo. Finance analyzeSpending(csv) es análisis CSV, no ledger/banco/factura fiscal.

## 5. Integraciones: evidencia de código, no estado de secretos
packages/integrations/src/google.ts GoogleClient listMail/getThread/getAttachment/sendEmail/messageReceipt,
listCalendars/listEvents/validateSingleEvent/reviewEvent/createEvent/updateEvent/deleteEvent/eventReceipt,
listDriveFiles/getDriveFile/readDriveFile/trashDriveFile/renameDriveFile. Reutilizar, no confundir evento calendario con
reserva transaccional de recursos. Acciones Google actuales y WhatsAppOutbound (connectionStatus, inboxPage,
createDraft/createReply, review/approve/reject/reconcile) tienen circuitos propios, C6 generaliza. meta-whatsapp.ts
sendText/markRead no es autorización. resend.ts ResendClient.send existe; inventario 05 lo ubica en emails de alta: no
usar alta como email marketing. PDF inspectPdf/fillPdf soporta formulario, no OCR manuscrito. Stubs Stripe, GMB y social
del inventario 04/05: bloquear BA que dependan de ellos hasta adaptador real. Composio no comprobado en código. No se
consultaron proveedores ni credenciales.
FILES: lectura directa apps/server/src/files.ts 95–190: Files.import admite tipos por extensión, incluido ZIP, hasta 10
MB, PDF máx 500 páginas, parentId comprobado por get, escribe bytes en ruta tenant con modo restringido, ingesta
texto/JSON/XML en RAG opcional. **Ya se puede admitir ZIP como archivo en esa frontera**, no se ha verificado
descompresión, árbol de carpeta, hash/dedup, inspección real MIME o seguridad archive. No crear otro storage/upload;
MT03 deberá diferenciar admisión original vs extracción segura y enlazar capacidad con Files y A09. La comprobación de
extensión no es escaneo ni aislamiento real; no activar procesamiento archive por defecto. El rename tras put y fallback
legacy de tenant merecen pruebas/derivación a propietario, no arreglos aquí. Adjuntos Code con visión no demuestran
lectura OCR empresarial. RAG rutas ingest/search/reingest: core11/B02 cambia fronteras, no añadir indexador alternativo.

## 6. Repos hijos: observación de manifests y README
Se consultaron 13 package.json de hijos (o candidatos), 8 recuperados; 5 rutas devolvieron 404: agntia-gestoria,
agntia-formacion, agntia-comunicacion, agntia-iadev, agntia-ciberseguridad. 404 no prueba inexistencia del repo (puede
ser acceso o ruta), no inventar export. Se leyeron README de los ocho recuperados. Versiones de manifests observados
0.1.0, SHAs de blob no de commit; no usarlos para pin en child-selection. README puede estar desactualizado, sin lectura
exhaustiva de cada hijo ni validación de su CI. La tabla asigna sólo candidato, nunca instala. Los otros cinco del
inventario oficial no se han inspeccionado en este turno: agntia-seguros, agntia-branding, agntia-dise-o, agntia-video,
agntia-iamotion (cinco). Coder y SeVende no figuran en la lista canónica de 16 actual, no editamos la lista.

- **agntia-clientes**
  - Evidencia observada: package.json exporta server, bridge/host, sdk; README SKELETON_IMPLEMENTED, slices
    atención/onboarding locales, sin proveedores/instalación padre
  - Reutilización propuesta: CRM relacional/tickets/atención. Adaptar al contrato C8 vigente, no importar JWT/store
    paralelo al padre.
- **agntia-ventas**
  - Evidencia observada: README main DOCUMENTATION_ONLY, fábrica descrita con CPQ, contratos, outbox, stubs
  - Reutilización propuesta: ventas/pipeline/presupuestos; inspeccionar rama real antes de implementar.
- **agntia-marketing**
  - Evidencia observada: README 23 DONE/15 PARTIAL/4 BLOCKED, SDK/pack, persistencia parcial, proveedores deshabilitados
  - Reutilización propuesta: audiencias/consentimiento/campañas y métricas; no activar envío.
- **agntia-redes**
  - Evidencia observada: README librería y slices ensayadas en clon antiguo, sin proveedor/instalación real; exports
    dist/index
  - Reutilización propuesta: publicaciones y comunidad; adaptar preflight al HEAD actual, no ejecutar instalador
    antiguo.
- **agntia-finanzas**
  - Evidencia observada: README C01–05 fundaciones, Money Decimal y catálogo vacío
  - Reutilización propuesta: aritmética monetaria/revisión, no vender facturación ni banco listo.
- **agntia-legal**
  - Evidencia observada: README local 16 implemented/24 partial/2 stubbed; externos no verificados
  - Reutilización propuesta: contratos, firma/vencimientos con revisión; no acción jurídica autónoma.
- **agntia-sevende**
  - Evidencia observada: README instalación técnica clonada, 50 familias propuestas, sin capacidades
  - Reutilización propuesta: formación comercial, candidato fuera del inventario canónico.
- **agntia-coder**
  - Evidencia observada: README instalación técnica, sin capabilities, SOP, policy ni runtime
  - Reutilización propuesta: no es el Code vivo del padre; no usar para efectos de negocio.


Todos los README enlazables en https://github.com/uniscrolliabrain-cloud/<repo>/blob/main/README.md. Para decidir
packaging, revisar source exports y contrato real con SHA de commit fijado, comparar C8 y child-bindings, reconciliar
identidades y recibos. No convertir arquitectura SaaS histórica del hijo en segunda autoridad del padre. Para
RRHH/ecommerce/logística/compras no hay dueño canónico demostrado: solicitar decisión de asignación, no crear repos por
iniciativa. Agenda y documentos candidatos nativos/repo vertical por decidir.

## 7. Matriz y cierre
[MT02-MATRIZ-REUTILIZACION.md](MT02-MATRIZ-REUTILIZACION.md): 100 filas BA; 9 SOP relacionados, 43 primitivas/circuitos
parciales, 48 operaciones específicas no verificadas. No son porcentajes de completitud del producto. 0 certificadas por
esta campaña. Primeras prioridades de MT03: lead follow-up + oposición, mail/calendar/WhatsApp aprobados,
artefactos/import y RAG, tareas e informes, después dominios nuevos. Separar primitiva existente, adaptador requerido,
SOP que la consume y publicación; no duplicar. C1/A01 en curso; A02/A04/A05, A06, A07/A08, A09, A10, B02/03/04 y A18/A19
son dependencias de integración, no se implementan aquí. MT03 debe fijar firma, validadores, idempotencia, risk/effects,
preconditions, receipts y tests por operación; IDs nuevos sólo candidatos tras buscar equivalentes.
Bitácora propia: 2026-12-10 MT02 · matriz a807a51c6ec182180dcac702d604471f3dfbf307 · auditoría estática, no código ni
tests ejecutados. No merge, despliegue, secretos, cambios de flags, contratos ni ficheros calientes. No se garantiza
ausencia de conflictos futuros; comprobar compare antes de integrar. La fase de auditoría exhaustiva del historial queda
pendiente por límite conector; no ocultarlo. A01 ejecuta sus propias pruebas, esta campaña no se atribuye resultados.


## 8. Pauta posterior del supervisor (2026-12-10)

La sección 9 de `06-GUIAS-EJECUTOR.md` confirma el backlog de fase 3.
Antes de cualquier código BA, repetir la comparación histórica con un clon real y HEAD actualizado.
ZIP se deriva a A20/B08; contratos vacíos a A07; LeadsService se conserva para el piloto WhatsApp.
La entrada de A01 en main puede desbloquear la oleada 2 con el criterio parcial del supervisor;
eso no habilita implementación BA antes de A01–A08 en main.
Esta revisión sólo mejora el formato; no ejecuta la comparación con clon ni modifica código.
