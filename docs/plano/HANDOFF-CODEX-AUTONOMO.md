# HANDOFF MAESTRO CODEX — convergencia, certificación y jardinería
Fecha: 2026-12-10. Repo: uniscrolliabrain-cloud/agente.
## 0. Mandato
Ejecuta código real secuencialmente, no redactes solamente planes. Continúa hasta
agotar todos los trabajos autorizados, sin esperar un «siguiente» por macroturno.
El plano vigente es la especificación, este documento es el protocolo operativo.
No amplíes alcance a fase 3. No declares terminado nada no ejecutado.
No hagas merge a main, despliegues, cambios de secretos, migraciones reales,
borrados protegidos ni decisiones reservadas al founder sin autorización explícita.
La autonomía técnica no anula AGENTS.md. Prepara PRs apilados certificados cuando
una dependencia aún no esté integrada; no simules que está en main.
## 1. Arranque y recuperación
Clona el repo con historial completo, fetch origin --prune, comprueba git status,
rama y HEAD. No sobrescribas trabajo ajeno ni uses reset --hard/force push.
Lee completos AGENTS.md, docs/agent-context/LECCIONES.md y MODOS.md,
docs/plano/README.md, 00-PLANO-CONCEPTO-FINAL.md, 01-CONTEXTO-TRANSVERSAL.md,
02-INDICE-ASPECTOS.md, 03-PROMPT-ARRANQUE.md, 04-CONTRATOS-COMPARTIDOS.md,
05-COORDINACION.md, PLANTILLA-INFORME.md, CAPACIDADES.md e informes/BITACORA.md.
Las rutas abreviadas anteriores son relativas a docs/plano.
Lee también origin/plano/guias-ejecutor:docs/plano/06-GUIAS-EJECUTOR.md
(incluida sección 9), aunque aún no esté en main. Lee informes y bitácoras de
ramas activas, PR #51 y sus checks. Descubre archivos por prefijo de ID;
lee íntegramente el aspecto antes de ejecutarlo, incluidos todos sus patchsets,
prohibiciones, dependencias y aceptación. No sustituyas esos archivos por esta síntesis.
El código actual y contratos tipados prevalecen sobre descripciones antiguas.
Referencia histórica main a3def598; guías 165f3451; A01 MT04 c2e0feb3,
CI 48547979796: 1566 pass, 0 fail, 25 skip, 5 TODO. Verifica todo contra remoto
actual, no asumas que estas referencias siguen siendo HEAD.
MT05 no se había certificado ni publicado al preparar el relevo: busca primero
si otro agente lo ha hecho. No dupliques ni pises su rama.
## 2. Estado durable y disciplina de ejecución
Crea una rama propia de coordinación y un ledger Markdown durable:
ID, patchset, estado, dependencia, base SHA, head SHA, test rojo, test verde,
CI URL, PR, bloqueo, siguiente acción. Estados: PENDIENTE, EN_CURSO,
BLOQUEADO, VALIDACION_PENDIENTE, CERTIFICADO_EN_RAMA, INTEGRADO.
Al reanudar, reconcilia ledger con GitHub y código; nunca confíes en memoria.
Un aspecto activo cada vez; ramas plano/<id>-<slug> y jardineria/<id>-<slug>.
Si hay rama de otro agente, no escribas sin relevo explícito; crea continuación
propia desde su HEAD y PR hacia ella, o espera su integración. Registra base.
Si dependencia no está en main, usa rama dependiente certificada, según 05.
Para varias dependencias, crea rama de integración propia, incorpora sus commits
sin duplicarlos, verifica conflictos semánticos y gates antes de continuar.
No uses merge ours/theirs indiscriminado. No modifiques ramas ajenas.
Antes de cada patchset: fetch, leer diff actual, comprobar si ya existe arreglo,
anotar fichero caliente en bitácora, localizar consumidores y tests.
Reproduce defecto con test rojo sobre base; para cobertura de comportamiento
existente, registra caracterización verde, no inventes un rojo.
Arreglo mínimo, comentario identificador FIX_V1 según AGENTS, test focal,
regresiones, un commit por patchset. Agrupa commits en un push por incremento,
espera CI del SHA exacto. No canceles CI por pushes repetidos.
Informe por aspecto con plantilla, bitácora y enlaces; PR revisable.
Si CI falla, lee logs, corrige causa, vuelve a ejecutar; no desactives tests,
no relajes permisos, no cambies expectativas para ocultar regresiones.
Si entorno impide ejecución, registra comando, salida y causa, usa CI real.
No conviertas validación pendiente en certificado. Si bloqueo persistente,
documenta y continúa solo con trabajo independiente. Si ninguno queda, entrega
lista exacta de decisiones y pasos de reanudación. No bucles de reintentos ciegos.
Al terminar cada incremento persiste cambios e informe antes de agotar contexto.
## 3. Gates e invariantes
Node 22, corepack pnpm install --frozen-lockfile. Inspecciona package.json y CI
actuales antes de ejecutar. Ejecuta pnpm typecheck, pnpm --filter @agente/web
exec tsc --noEmit, pnpm test, pnpm test:capacidades, pnpm test:arquitectura.
Ejecuta los siete audits vigentes y pnpm verify:slice --only smoke.
Si web: QA canónica de UI Lab y tests web. Si Code: pnpm test:code-pmv,
tests code-run y aislamiento. Si chat: cognition_turn_timing antes/después,
misma carga y proveedor; no empeorar Fast. Si contratos: tests de productor
y todos los consumidores. Si dist: verify:server-dist. Usa gates adicionales
del aspecto. Conserva logs y exit codes sin secretos; distingue skip/TODO.
Los ocho fallos históricos de entorno no son permiso genérico: identifica
exactamente cada uno y exige CI verde; J15 debe resolverlos.
Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica.
Nunca LLM ejecutor, segundo store/bus/runner/PDP ni acceso cross-tenant.
Tenant de sesión, tdb, PDP fail-closed, identidad causal, aprobación vinculada
al contenido exacto, idempotencia, lease, recibos, auditoría, replay.
Pruebas con createApp+PGlite, dos empresas y actores reales del arnés; simula
solo borde proveedor, nunca envíes correo/WhatsApp real ni efectos externos.
Protege Code, voz, cognición dormida, JEV, longitudinal, child-bindings,
observer, learning, patrones, business-read, security-v2, reality y toda lista
protegida de 01. No actives COGNITION_V2_TENANTS en producción.
## 4. Fase 0
Verifica PR50, deploy certificado histórico, tag tenant v0.3.0-rc.18 y ramas
ya limpiadas; no repitas acciones. Guías del supervisor: leer y preparar
integración documental. Inventaría PR antiguos #19 #20 #23 #24 #28 #32 #34 #47
contra main; propone cierre, no cierres sin permiso. Founder decide voz,
Anam/región, Fast UE, credenciales paquetes privados, migración de filas antiguas.
## 5. Oleada 1
A01: continúa MT05. Usa definiciones reales de clientes/agntia, agntia-iadev,
agntia-sevende y academia compartida; no inventes SOP ni cambies definiciones.
Prueba un SOP real por empresa con worker, resultado/recibo, validación,
aislamiento, repetición; simula proveedor LLM en borde. Marca legacy/gobernado
en registro; arregla formato columna Modo. Gate mínimo: chat V2 persona,
aprobaciones, SOP real por cada empresa, WhatsApp envío y reconciliación,
cron/email y reacción evento→SOP. Los primeros y disparadores tenían CI verde
en MT04; verificar. Reacción: no inventes identidad ni permiso de disparador;
test de denegación y evidencia de bloqueo; pide decisión founder para positivo.
No confundas SOP sintético con real ni legacy con gobernado. El gate mínimo
permite preparar oleada 2 en rama dependiente; integración real exige founder.
A01-bis: completar inventario y tests restantes de capacidades V1, bootstrap,
SOPs, RAG, voz, Code, Observer, leads, tareas, vistas, integraciones. Cada fila
con ID, contrato, modo, evidencia, test, estado. No contar registros como tests.
A19: reproducir fugas de threads, main-thread, conversation y demás consumidores
del store crudo; rastrear agent, V1, automatizaciones, presencia y locks.
Aislar por sesión con tdb sin romper coherencia. No migrar filas históricas.
A20: mojibake actions, createGoal sin roleId (diagnosticar sin bypass),
business-schemas owner/tenant, ruta RAG duplicada, stubs documentados;
revalidar ZIP antes de habilitar extracción. Coordinar con A06/B08.
A21: diagnóstico efectivo Observer founder-only, sin valores de secretos,
sin activar flags reales. B01: reconciliar 59 residuales CORE01–10 uno por uno;
P0 autoridad/RLS primero; evidencia actual, asignar solapamientos, no duplicar.
## 6. Oleada 2
A02: conectar SlowObservationBridge tras recibo V2, fuera de transacción,
idempotencia por turno, presupuesto, identidad, evidencia utilizable, worker/card.
A03: proyector durable de recibos permitidos a memoria, evidencia, revocación,
idempotencia, aislamiento; reutiliza bus y patrón KernelReceiptProjector.
B02: CORE11 RAG/atención; comparar rama con main y A02/A03, trasplantar solo
patchsets vigentes, no activar V2 global. Gate de latencia.
## 7. Oleada 3
A04: C4 existente, salida Slow opcional estricta, target publicado válido,
evidencia y evento proposed, jamás ejecución.
A05: C5 AuthorityPort, PDP, aprobación/denegación/ejecución vía runner,
identidad y binding; aprobación una vez, cross-tenant denegado.
A06: C6 aprobación genérica capabilityId+input+hash; preservar Google,
mismo circuito para no-Google. A07: C7 paso SOP=capacidad; 17 adaptadores
gobernados, uno por patchset, llm_generate y prepare_email primero;
presupuesto, claim, recibo, contratos completos y permisos explícitos.
Tres empresas pasan gobernadas, no legacy. Resolver identidad de cron/evento
solo con decisión founder; jamás elevar privilegios para hacer pasar un test.
## 8. Oleada 4
A08: C8 cargador versionado de paquetes, lista cerrada, digest, child-bindings,
activación por bundle empresarial, ejemplo E2E y ciberseguridad primer caso.
No tocar repo hijo sin autorización ni inventar segundo multitenancy.
B06: audit15, cruzar A08/A07 y cerrar huecos no duplicados.
A09: ocho skills VM como capacidades con entradas/salidas/efectos/riesgo,
runner y VM simulada; no Fly. B08: ejecutar audit16 completo, informe y
patchsets integraciones; proteger canales, reconciliación y credenciales.
## 9. Oleada 5
A11: C9 definición empresa reutilizando esquemas; diseño para founder antes
de PS2, no inventar aprobación; tras aprobación esquema y agntia validada.
B03: CORE12 compilador, comparar commits y preservar procedencia.
B04: CORE13 organización, contiene trabajo anterior; no duplicar CORE11/12.
A12: BuildApplier exige approved y payload válido, dry-run/digest/aprobación,
compilación reproducible y comparación agntia. No aplicar en producción.
A13: patrones verificados a SOP con stageApprovedPattern y
activateApprovedPattern, dos aprobaciones distintas, aislamiento.
A14: C10 visibilidad privado/rol/empresa con PDP específico, no allow general.
B05: audit14 objetivos, programación, coordinación vía SOP, agenda y Slow;
lo incoherente se eleva a founder, no planner ejecutor.
## 10. Oleada 6
A10: mapear cada herramienta V1 a sustituto V2, tests de capacidades,
V1 detrás de emergencia; borrado solo con founder y dependencias Code migradas.
A15: voz V2 sesión/consentimiento/transcripción/interrupción/cierre, Anam
AvatarProviderPort, token corto servidor, Fast streaming sin duplicar turno,
latencia primera palabra; proveedores confirmados por founder.
A16: agenda real por empleado, C9/C7, PDP, dos empresas, UI.
A17: vista declarada propuesta por Slow y resuelta con autorización.
A18: escrituras de espacios vía propuesta/autoridad/recibo, QA canónica.
B07: audit17 superficies, cruzar A18/J10, cerrar por superficie.
B09: audit18 Code, aislamiento certificado CODE_EXECUTION_CERTIFIED,
no romper Computer, motores, continuidad, Observer, terminal, approvals.
B10: audit19 Observer/infra, coordinar A21; sin activar infraestructura.
## 11. Oleada 7
B11: audit20, dogfooding realista offline tres empresas, circuito completo
intención→propuesta→autoridad→runtime→recibo→memoria→Fast, reinicio/replay,
denegaciones, aislamiento, concurrencia, idempotencia, UX, Code, latencia.
Matriz de los 20 audits: cerrado/asignado/bloqueado con evidencia.
A22: inventario de muertos confirmados, consumidores directos/indirectos,
flags, rutas, exports, scripts, manifests, tests, imports dinámicos; proteger
dormidos. Borrado únicamente con confirmación founder y gates.
No iniciar jardinería efectiva antes de aceptación fase1; prepara inventario
no destructivo si falta aprobación. La fase2 exige capacidades preservadas.
## 12. Jardinería J00–J19
Lee docs/plano/jardineria/01-CONTEXTO-JARDINERIA.md y
02-INDICE-JARDINERIA.md y cada ficha. Orden topológico secuencial:
J00, J03, J04, J05, J06, J07, J08, J09, J10, J11, J12, J13, J14,
J16, J17, J18, J01, J15, J02, J19. Si índice vigente exige otra dependencia,
respétala y documenta. No saltes gates.
J00: baseline reproducible LOC, docs, scripts, flags, workflows, dependencias,
tests, latencia, inventario vivo/dormido/duplicado/muerto con evidencia.
J03: migrar contexto/observer/focus de Code a V2 antes de retirar V1;
preservar auditoría, SOP y personas; eventos del bus, retirar bucles solo
con pruebas y confirmación. J04: inventario tareas agent/plan, redirigir
a propuestas/SOPs, reacciones run_sop/notify/handoff; retirar ejecutor LLM
solo autorizado. J05: tabla legado asistente personal para founder;
convertir lo aprobado a capacidades y retirar solo lo autorizado.
J06: caracterización y extracción service.ts por módulos, fachada fina,
justificar ficheros >400 líneas. J07: app.ts composición, rutas a módulos.
J08: un PDP, equivalencia decisiones humanos/agentes, sin ampliar allow.
J09: un circuito aprobaciones, preservar WhatsApp revisión/reconciliación.
J10: tabla workspaces nativo/adaptador/retirar para founder, estado único,
sin duplicados; J11: web única, centro editorial, demo decidida por founder,
QA canónica/piloto. J12: dominio/paquetes, resolver PENDING y stubs con
decisión, no borrar esquemas usados. J13: scripts vivos, migraciones
aplicadas a legacy, no ejecutar migraciones; package.json limpio.
J14: tres empresas formato único, compilación; publicación versionada
decidida por founder. J16: inventario workflows, conservar deploy certificado,
retirar duplicados solo autorizados, añadir gates capacidades/docs.
J17: catálogo generado variables, lectores/defaults/secretos sin valores,
centralizar config, flags retirados solo con evidencia. J18: mojibake,
marcadores y dependencias/exports sin uso, no formateo masivo indiscriminado.
J01: inventario referencias a docs, git mv a legacy preservando historia,
README/AGENTS/LICENSE/CHANGELOG vigentes; mantener plano accesible hasta J19,
actualizar referencias y tests, no borrar documentos.
J15: tests de código retirado autorizado, resolver ocho fallos de entorno
sin perder procedencia, suite objetivo <5 min, capacidades intactas.
J02: docs vigentes mínimos (~10 archivos, <=200 líneas cada uno), arquitectura,
capacidades, empresas, operación, desarrollo, decisiones; tablas generadas
rutas/flags/capacidades y gate de actualización; no prosa falsa.
J19: repetir baseline J00, comparar métricas y latencia, todos los gates,
tres empresas, Code, QA, docs generadas; informe final, archivar plano
con historial y ledger. No declarar cierre si hay bloqueos.
## 13. Limpieza posterior y entrega
Preparar inventario GitHub de ramas/PR con merge-base y comparación de
contenido; no borrar por antigüedad. Proponer tags reproducibles y rollback,
versiones paquetes hijos, compatibilidad tenant, matriz despliegues Fly/Vercel,
Doppler nombres sin valores, migraciones/backup/restore en sandbox,
observabilidad y runbook. No ejecutar operaciones reales sin autorización.
Fase3 queda fuera: 100 SOPs candidatos en campaign/business-automation-contracts
son diseño, no tareas a implementar ahora; no duplicar CRM ni agentes hijos.
Informe final: 53 IDs (22 A, 11 B, 20 J), cada estado, SHA/PR/gates,
pendientes founder, métricas antes/después, riesgos, instrucciones de integración
en orden, rollback, qué queda para producción. No usar porcentaje inventado.
## 14. Regla de continuación
Después de cada patchset, pasa al siguiente automáticamente; después de cada
aspecto, certifica y pasa al siguiente elegible. No pidas «siguiente».
Si el entorno termina, deja ledger, rama, commit, comandos pendientes y
siguiente ID para que otra sesión continúe sin perder trabajo.
