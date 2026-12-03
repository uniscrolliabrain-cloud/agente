# VIVA 04 — Informe de auditoría independiente del diseño
Baseline ffb10b943a9550a483124969f861d2347ffea944. Independiente de la propuesta técnica futura, no revisión por auditor externo. Fuentes: 03-REGISTRO-AUDITORIA.md, 03-REGISTRO-AUDITORIA-PASADA-02.md, 03-CIERRE-AUDITORIA-PREPARATORIA.md; rangos y límites en esos documentos. Visión 01 y distribución 02 reabiertas. 5744 entradas inventariadas, 62 lecturas focalizadas registradas, no cobertura exhaustiva ni tests reejecutados.
## Decisión founder posterior a 03
Ignorar primera configuración empresarial histórica clientes/agntia/agency.json como fuente de la nueva empresa. No reconciliar precios ni migrar su modelo comercial. Conservar archivo y consumidores existentes sin borrar; los mecanismos técnicos reutilizables se evalúan por separado. Agntia Demo documental es fuente de compilación, subordinada a declaraciones founder. No confundir tenant agntia, ACME, Interfaz y Agntia Demo.
## Matriz de evidencias y clasificación preliminar
| Rama | Evidencia existente | Clasificación | Reserva |
|---|---|---|---|
| 01 | informes Trans07, protocolo, árbol | CONSOLIDATE | ledger 288 bloques histórico, worktree físico no verificado |
| 02 | engine/observability/hooks.ts 1–65; informe Trans04 | REUSE/WIRE | sinks síncronos, exportadores y live no certificados |
| 03 | cognition/v2/prompts.ts 1–90, runtime.ts 1–45, graph.ts 1–45, prompt-runtime test 1–90 | REUSE/EXTEND | expediente completo no demostrado; TTL 30 días, acceso restringido |
| 04 | inference.ts y slow.ts 1–90, jev-composition.ts 1–100 | NEW_REQUIRED para contrato independiente según alcance; REUSE infraestructura | tercera instancia no encontrada en contratos inspeccionados; no afirmar ausencia global |
| 05 | Landing.jsx 1–110, PersonaRegistry 1–65, TeamWorkspace 1–65, TeamView 1–45, bootstrap 1–100 | CONSOLIDATE/WIRE | seis nombres confirmados en landing, roster total no cerrado |
| 06 | provision-acme-tenant.ts, acme-owner.ts, tenant.ts 1–145, db-tenant.ts, auth.ts, db-rls.ts, tenant-scope.ts | REUSE/EXTEND | correo/identidad exacta, RLS y fallback pendientes; no copiar binding ACME |
| 07 | ontology.ts 1–65, ontology-seed.ts, capabilities/bootstrap.ts y registry.ts | REUSE/EXTEND | vocabulario base no equivale a empresa compilada |
| 08 | kernel.ts, bus.ts, cognition runtime/graph/storage, security cognition-adapter | REUSE/WIRE | propagación integral no probada; consumidores y revisiones pendientes |
| 09 | sop-executor.ts, executor.ts, sop-triggers.ts, skills/marketplace.ts, clientes/agntia/sops.ts | REUSE/EXTEND | SOPs históricos no son catálogo nuevo; nueve directorios Python no certificados |
| 10 | security-v2/sdk-adapter.ts, cognition-adapter.ts, cyber bridge test | REUSE/WIRE | SDK pin, transporte simulado, paridad y servicio live no certificados |
| 11 | WorkspaceModule, ViewEnvelope, workspace-adapter, api/client, FullAppPreview, registry, UI Lab App | REUSE/WIRE | lista exacta 18 pendiente; guard demo protegido |
| 12 | componentes web compartidos, TeamView, api/client | WIRE/UNVERIFIED | paridad, persistencia y despliegue no certificados |
## Registro de riesgos
R01 fallback default en resolución strict y cache provenance: verificar consumidores, no fuga demostrada. R02 RLS devuelve false en error: comprobar gate de arranque y tablas reales. R03 prompt acceso por identidad y TTL: observer no obtiene permiso implícito. R04 sinks sync pueden retrasar productor. R05 seeds default y binding ACME no ejecutar para nuevo owner. R06 seed SOP omite IDs existentes y continúa tras error HTTP: no usar como mecanismo de revisión sin verificar. R07 fixtures silenciosas y TeamView errores como vacío: distinguir ausencia y fallo. R08 SDK pin y transporte simulado: no declarar live. R09 lista 18 y roster no cerrados: bloquear wiring definitivo de superficies afectadas. R10 no reejecución de gates: no trasladar certificación histórica a HEAD.
## Conservación
PROTECTED: landing y UX aprobadas, invariantes kernel, demo original y guard de origen, aislamiento tenant, autorización de efectos. LEGACY_CANDIDATE: businessGraph compatible, resolver regex, seeds default, fixtures divergentes; no confirmar orfandad sin consumidores. EXCLUDED_BY_FOUNDER: configuración comercial histórica agency.json como fuente empresarial; no borrar. No ORPHAN confirmado. REPAIR solo tras reproducción de defecto, no por sospecha.
## Evidencia de ramas
Verificadas doce refs remotas viva/01-baseline a viva/12-dogfooding. 01 en 6f571623 antes de este informe; 02–12 en baseline común. La lista paginada mostró 01–11; 12 verificada por ref directa. No worktree físico comprobado.
## Dictamen
Informe documental 04 completo dentro de cobertura disponible. G1 exhaustivo no certificado. No nuevos patchsets, contratos ni decisiones de implementación. Macroturno 05 contrastará objetivo y código, resolverá brechas de evidencia críticas antes de diseño 06. Pendientes explícitos: consumidores transitivos, arranque, roster, 18 exactos, identidad privada, paridad SDK, pruebas y proveedores. No modificar main, datos, secretos ni despliegues.
