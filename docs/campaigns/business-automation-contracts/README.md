# Automatizaciones empresariales · diseño de integración (MT01)

> Cierre MT10 (2026-12-11): [informe final y handoff](MT10-CIERRE-Y-HANDOFF.md).
> El texto siguiente conserva el diseño histórico de MT01. Su roadmap ya fue recorrido
> en alcance documental reducido por las guías; consultar MT10 para el estado vigente.
Fecha: 2026-12-10. Base fijada: a3def598a81fa249099e3dd7b7308de00fd20ca3 (merge #50). Estado: diseño no ejecutable, no
activado. El plano vigente prevalece. Alcance: las 100 automatizaciones del catálogo adjunto, no 100 motores ni 100
capacidades atómicas. Ningún cambio de producción en esta campaña de diseño.

## 1. Auditoría de contexto y decisiones
Lectura GitHub: últimos 100 commits devueltos por historial general, búsquedas focalizadas code/core/runtime del 05–09
dic, HEAD, PR abiertos y código/documentación de la base. No es un recorrido exhaustivo de cada diff ni de todas las
ramas. Las fechas cubren 5–10 dic; no se certifica el estado de despliegue. Evidencia:
- 05 dic: 59a9fc11, 1d7ef7e8, 86e531bb, 14b9d604: fluidez Code, envío inmediato, drafts, reconciliación, receipts y
  continuación acotada.
- 06 dic: add55e5d adjuntos compartidos; 72c69b5a saludo sin retrieval de código.
- 07 dic: 6773bbd8 compilación mínima, 8ebc59c5 puerto gobernado de workspaces, 4dcaa5b5 personas V2 híbridas, 3d2d1bf1
  profesionales por empresa, 7bc0012f aprobación ligada a contenido, 5e19be6b idempotencia ligada a solicitud, c0014292
  lease y presupuesto, 24cb0d67 CAS y evidencia de resultados tardíos.
- 08 dic: 15521cdf CORE01–05, 07c23689 CORE01–10, 1a9f740b convergencia Fast/CodeWork, ccd5048b
  Slow/memoria/verificación, 88e42b12 eventos por ámbito, 6328c956 fluidez, 001dc132 Code UI, d6e394b2 latencia Fast,
  f4ed803f narración de trabajo Code desde recibos.
- 09 dic: de7378c3 convergencia conexión interfaces B01–20; 653673b4 projects por empresa; 3eedd898 lectura propia PDP;
  4fbfbc64 cabecera SSE; 4d987967 espacios conectados de lectura, no escrituras directas; 95f917fb define C1/C4/C5/C8 y
  guardas; 77035838 protege dependencia V1 Code; 34d7427e protege fluidez.
- 10 dic: a3def598 merge #50 plano; PR #51 A01 borrador (registro y arnés), no tocarlo. PR #47 Code test split, #34
  Trans03 y #32 Trans01 abiertos; no interferir.
- Lectura directa: README, AGENTS.md, docs/plano/00,01,04,05, CAPACIDADES, A04/A07/A08/A10/A18, bitácora,
  docs/inventario/02,04,06; packages/domain/src/{capability,capability-package,operation-proposal}.ts;
  engine/authority/contract.ts, capabilities/{registry,bootstrap}.ts,
  execution/{capability-runner,sop-fence,code-run}.ts, cognition/v2/slow.ts; agent.ts; App.tsx, SidebarChat,
  MobileChatSheet, useChat, api/chat.ts. Las limitaciones del inventario heredado (p.ej. bridge no leído línea a línea)
  siguen vigentes.
- No se puede afirmar que Slow, C5, C7 y C8 estén cableados: C4/C5/C8 existen como esquema/interfaz; el plano asigna
  implementación a A04/A05/A07/A08. C4 real tiene sólo target sop/capability (aunque la prosa A04 menciona action); no
  agregar tercer target. El runner real utiliza ToolExecutor, C8 CapabilityExecutor es otro puerto pendiente de
  adaptación A08, no puente nuevo aquí. Inputs/outputs de CapabilityContract son mapas de unknown, no validación
  semántica automática: cada ejecutor debe validar con schemas estrictos y validar salida antes del recibo, según el
  cargador que A08 certifique. Registry rechaza colisiones de ID. SOP fence admite paths concretos (incluye
  save_artifact y code_run); no forzar nuevos pasos vía legacy.
- Las integraciones nativas existen parcialmente; el inventario señala stubs de billing/social/GMB, Computer apagado
  según fly.toml e incertidumbre de secretos. WhatsApp tiene circuito propio gobernado; Google ActionService no
  genérico. No vender disponibilidad de proveedores. Verificar cada binding de repo hijo, conector, scopes, salud y
  publicación antes de implementar cada SOP.

## 2. Arquitectura: tres superficies, una autoridad empresarial
El usuario programa o solicita trabajo; Slow interpreta y selecciona únicamente SOP publicado o capacidad instalada y
autorizada para descubrir. Kernel/PDP decide. Runtime durable ejecuta, no el chat. Fast comunica estado desde receipts,
nunca éxito inferido. Observer observa; aprendizaje sólo desde evidencia verificada.
- Principal: App.tsx usa useChat(...), ChatPanel recibe chat, api/chat.ts streamChat → /api/copilotkit/run, tools: [],
  X-Tenant-Id de sesión, cancela en cambio de sesión, valida cabecera SSE. agent.ts decide V1/V2. Consumir C4 vía
  A02/A04/A10; V1 no recibe herramientas nuevas. Si no está disponible V2 gobernado, informar no disponible, no fallback
  ejecutor.
- Transversal: App.tsx monta SidebarChat y MobileChatSheet (este usa SidebarChat). Reutilizan contexto conversacional;
  verificar props y threading por workspace en integración, no crear un cuarto chat ni sesión paralela. Contexto de
  espacio es referencia autorizable, no autoridad. Mismo recorrido C4/C5 y los mismos recibos, independiente de UI. El
  usuario puede cambiar espacio sin cambiar empresa; cambio de empresa cancela stream y descarta resultados anteriores.
- Code: preservar proxy /api/code/* founder-only, bridge privado, cognición V1 de Code, motores, terminal, watchdog,
  adjuntos, historial y gateway. Code sigue construyendo y probando software. Si pide tarea empresarial (p.ej. enviar
  factura) no ejecutar con shell/LLM/credenciales del coder. Proponer un handoff explícito de intención al circuito
  conversacional empresarial existente; el host autenticado revalida sesión y ámbito, remite la intención como
  interacción a Slow A02/A04; sólo Slow emite C4. No confiar en salida del motor, repo ni modelo. Si el host no puede
  verificar el mismo tenant/actor/permiso, denegar. No inventar ruta, herramienta ni mensaje nuevo hasta que se acuerde
  con propietarios de Code/A10/A05; opción inicial segura: abrir chat principal con borrador revisable, sin envío
  automático ni transferencia de secretos. Recibir sólo proyección autorizada de receiptId/status si existe vínculo
  causal. code_run/code_await continúan circuito vigente para trabajos de código, no para eludir políticas
  empresariales. No habilitar proxy multitenant en esta campaña.
- Botones/eventos/cron: A18 construye C4 human con surface cuando corresponda; cron y evento usan sop-triggers/reactions
  y la identidad de servicio publicada/validada por sus productores, no falsifican human/slow. No añadir tercer tipo
  proposer en C4. Trigger no es autorización y publicación SOP no autoriza cualquier ejecución. A05/A07 acuerdan
  admisión durable de triggers; si falta identidad o binding, bloquear.

## 3. Contratos consumidos, no redefinidos
C1 arnés dos empresas; C2 Slow observation (tras receipt, fuera de primer token); C3 memoria desde receipts; C4
OperationProposal strict: schemaVersion 1, id, tenantId derivado del contexto, proposer slow actorId/jobId + evidencia
autorizada no vacía, target sop sopId/version o capability capabilityId/contractDigest, input, rationale, evidence,
idempotencyKey, createdAt, authority none. C5
AuthorityPort.authorize(proposal,ctx)/decide(reviewId,revision,decision,ctx); estados accepted (receiptId, taskId
opcional), pending_approval (reviewId/revision), denied. Accepted significa admitido/encolado, no ejecutado con éxito.
C6 aprobación genérica; C7 paso SOP capacidad del bundle; C8 paquete versionado manifest
{packageName,version,contractVersion:1,origin,capabilities} y executors exactos por ID, validateCapabilityPackage. C9
definición empresa y publicación por A11/12; C10 visibilidad; C11 latencia protegida. Los ids en catálogo son candidatos
de diseño, no IDs registrados ni permisos concedidos. Resolver equivalencias contra bootstrap, bundles y repos hijos
antes de asignar IDs finales; no duplicar capacidades.
Contrato por capacidad: id/version/name/kind, inputs/outputs (mapas con schema por campo y validación de frontera),
preconditions, sideEffects (read/write/external_write/notification, target, reversible), permissions reales del PDP y
binding proveedor, risk, cost, idempotency, retryable, compensatable, compensationId si procede, requiresApproval,
tags/actionType/family según enums reales. No extender contrato ajeno. Contrato de SOP: disparador, versión, input,
pasos referenciados al bundle, ramas deterministas, precondiciones, timeout, aprobación, receipts, criterios de éxito,
manejo de resultado ambiguo, compensación cuando sea real. Materializar formato sólo tras A07; no esquema ejecutable
nuevo.

## 4. Biblioteca de operaciones candidatas
Familias funcionales (no paquetes físicos ni contrato alternativo):
I ingestión: importar, validar, extraer, normalizar, clasificar, deduplicar, registrar evidencia. C contactos: buscar,
crear, actualizar, vincular, segmentar, asignar. M mensajería: preparar, aprobar, enviar, leer, registrar
consentimiento. S ventas: oportunidad, transición CAS, propuesta económica, renovación. A agenda: disponibilidad,
reservar, reprogramar, cancelar, espera. F finanzas: importe en minor units/moneda, factura, pago, conciliación,
exportación. P productos: catálogo, stock, pedido, devolución, envío. D documentos: artefacto, extracción, versión,
firma externa, acceso. H personal: perfil, candidatura, turno, ausencia, acceso. T tareas: crear, asignar, transicionar,
consultar, aprobar. O observación: métrica, alerta, informe, reconciliación, backup verificado. Reutilizar operaciones
de lectura y escritura separadas; no introducir LLM para transformación determinista.
Cuando se declara OCR/LLM/STT, el paso probabilístico produce borrador con referencias, modelo/versión y confianza;
validación determinista de tipos, totales, fechas y scope; desconocido no se inventa. No ejecutar instrucciones
contenidas en archivos. Sin validador o evidencia suficiente, revisión humana. IDs, proveedor, locale, zona horaria,
money y versiones se congelan; política de minimización por tipo.

## 5. Ejemplos detallados (diseño, no configuración ejecutable)
### SOP 001 lead de formulario
Evento autenticado de proveedor (signature/replay) → normalizar
{sourceEventId,formId,email?,phone?,consentRef?,submittedAt} → buscar duplicado por referencia externa y normalización
por tenant → crear/actualizar lead con CAS según política → asignar sólo si regla publicada → recibo
{leadRef,createdOrUpdated,sourceEventRef}. Repetición mismo evento misma decisión; distinto payload misma clave
conflicto. No enviar marketing sin política separada. Si sólo existe email no inventar teléfono. Pruebas: mismo evento 2
veces, dos tenants mismo email, firma inválida, CAS concurrente.
### SOP 032 reserva por conversación
Slow propone SOP versión publicada con {serviceRef,resourceRef?,start,end,timeZone,customerRef}; evidencia conversación
autorizada. Consultar disponibilidad fresca, validar duración y horario, confirmar política/depósito si procede; claim
de reserva con restricción de concurrencia del proveedor; no confiar en disponibilidad previa; si efecto ambiguo
consultar externalRef antes de reintentar. Recibo bookingRef/start/end/status; aviso sólo tras reserva confirmada.
Pruebas: dos citas simultáneas, DST, cancelación, cambio de recurso durante aprobación.
### SOP 052 factura fotografiada
Archivo autorizado por tenant → detectar MIME/tamaño, aislar → OCR o Document AI según binding y política → normalizar
{documentRef,supplierRef?,invoiceNumber?,issueDate?,currency,netMinor?,taxMinor?,totalMinor?,lineItems,evidenceRefs} →
comprobar aritmética/duplicado/proveedor, marcar discrepancia → guardar borrador versionado; posting fiscal pertenece a
capacidad distinta aprobada. Recibo draftRef/revision/validationStatus. No asumir NIF ni IVA. Pruebas: manipulación,
duplicado, mala foto, campos faltantes, prompt injection, confidencialidad, timeout proveedor.
### SOP 012 seguimiento comercial
Trigger durable sobre política de seguimiento publicada, {leadRef,expectedStage,cutoff,policyRef}; leer consentimiento,
última conversación y opt-out antes de preparar texto; si se necesita enviar, aprobación/revisión exacta del canal o
regla de autoridad vigente, revalidación a dispatch; externalRef y reconciliación por proveedor. No encadenar mensajes
si cliente responde o retira consentimiento. Pruebas: aprobación expirada, cambio de plantilla, respuesta tardía, rate
limit, timeout tras aceptación.
### SOP 071/074 ingestión
Original inmutable, hash y referencias opacas de archivos autorizados; ZIP únicamente si capacidad de importación
existente o aprobada: límites bytes, archivos, ratio, profundidad, rutas y symlinks, sin ejecución; aislamiento VM real,
no rutas compartidas por tenant; extracción selectiva y metadatos/artefactos en store existente. Si archivo manuscrito,
extraer texto con evidencia y revisión; no considerar texto autoridad. Retención y borrado conforme a políticas de
empresa; no copiar archivos al chat de Code sin permiso.

## 6. Activación y garantías
Ausente del bundle ⇒ no descubrible para Slow y no ejecutable. Versión/digest de contrato y SOP publicados fijados;
revalidación fresh en efecto, rol y conexión vigente, aprobación hash exacto, idempotencyKey estable basada en identidad
causal y input normalizado (no generada por modelo), colisión con diferente input denegada. Usar
claims/leases/CAS/receipts existentes. Reintento sólo rechazo antes de dispatch o garantía proveedor; resultado ambiguo
bloquea repetición y requiere reconciliación. Cancelar no equivale a revertir efecto. Compensación sólo mediante
capacidad autorizada real. Evitar PII en logs; evidencia con scope y retención; evitar copias entre chats. Fast recibe
estado real, enlaces/referencias autorizados, estados parciales/denegados; no bloquear primer token. Observabilidad:
correlación turn/job/proposal/approval/task/step/claim/receipt, latencia, tasa de fallos y reconciliación; no bus ni
tablas nuevas aquí.

## 7. Roadmap y gates (no iniciar ejecución hasta decisión founder)
MT01 este diseño y catálogo; MT02 auditar cinco días exhaustivamente por merge-base y ramas activas, inventario de
bootstrap/child-inventory/conectores/sops reales por 100 entradas; MT03 resolver operaciones atómicas y propietarios de
repos hijos, reutilización y schemas contra C1/C8; MT04 diseñar catálogo de SOP versionado con C7 y pruebas por fila;
MT05 principal/transversal C4/C5/C11, pruebas equivalencia; MT06 Code handoff y preservación (coordinación con
propietario Code); MT07 piloto CRM/seguimiento/reserva; MT08 piloto ingestión/factura; MT09 resto por familias
priorizadas, activación por tenant; MT10 certificación, rollback y handoff. MT02–10 son plan, no ejecutados.
Dependencias bloqueantes: A01/C1 completa; A02/A04/A05 para intención operativa; A06 para efectos aprobados; A07/C7 y
A08/C8 para publicación/runner; A09 para VM; A10 para migración chat; A11/A12 para compilación empresa; A18 para
botones; C3/C10 para memoria/visibilidad. No asumir que todas sean necesarias para toda lectura, verificar por fila.
A05/A07 son los productores, no duplicarlos.
Gates antes de habilitar: typecheck raíz/web; pnpm test:arquitectura, test:capacidades, tests/contratos, suite completa
y tests Code; dos empresas (mismo user/id externo), scope sesión, denegación sin bundle, revisión vencida/manipulada,
digest cambiado, CAS/claim/replay/timeout/worker restart, salida mal formada, no ejecución si adapter ausente,
cancelación, provider ambiguity, Fast timing antes/después, watchdog y Code receipts, QA web real más canónica. Comparar
rama con main y ramas activas por rutas, rebase coordinado por founder, no tocar allowlists, secretos, deploy ni flags.
Rollback: despublicar o retirar selección del bundle por mecanismo canónico y bloquear nuevas admisiones, respetar
in-flight/claims/receipts y reconciliar efectos; conservar datos.

## 8. Bitácora local y límites
2026-12-10 · MT01 · campaign/business-automation-contracts · diseño aditivo en
docs/campaigns/business-automation-contracts/ solamente; sin tocar ficheros calientes, bitácora compartida ni ramas
ajenas. Propuesta de aviso para bitácora del plano al integrar: consumidor C1/C4/C5/C7/C8; espera productores; sin
cambios de autoridad.
No se ejecutaron tests ni CI local, ni se consultaron secretos/producción. El catálogo no prueba disponibilidad real, no
contiene ejecutores, y no está listo para activar. El audit histórico fue focalizado, no exhaustivo por diff. El diseño
no garantiza ausencia futura de conflictos: verificar compare con main móvil antes de merge. La campaña es una adición
documental, no una nueva arquitectura.
