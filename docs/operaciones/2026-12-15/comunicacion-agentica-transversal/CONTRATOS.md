# Contratos y propiedad
No nuevos DTO por conveniencia. Validar schemas reales y revisiones antes de proponer extensión.
| Productor ↔ consumidor | Frontera |
|---|---|
| AG01/02 | perfil y conocimiento publicados |
| AG01/08/09 | identidad, selección, continuidad |
| AG02/03 | ContextServingFacade, snapshot, segmentos, PromptEnvelopeV2 |
| AG02/10 | WorkspaceContext/ViewEnvelope, referencias autorizadas |
| AG04/05 | cierre Slow, OperationProposal, intervención humana vigente |
| AG05/06/11 | revisión exacta, conexión y generación, contrato, efecto |
| AG06/07 | humanOrigin, receipts, estado confirmado vs incierto |
| AG07/08/09 | replay, entrega conversacional, atribución |
| AG09/10 | representación y canales |
| Todos/12 | composición y arranque |
Propietarios exclusivos de escritura coordinada: app.ts/runtime.ts/App.tsx/worker-entry.ts/cognition-worker-entry.ts AG12; context.ts AG03; workers.ts AG04; service.ts AG07 (coordina AG06); gate.ts AG05; engine/authority/operations.ts AG06; capability-installations.ts AG11; human-turns.ts/threads-routes.ts AG08; useChat.ts/api/chat.ts AG09. AG01 posee perfiles/personas y compilador; AG11 posee adaptadores y dependencias de paquetes, no professional-assignments sin coordinación AG01. AG09 posee cliente api/operations.ts y componentes de revisión; AG05 posee rutas servidor. AG10 propone cambios de App.tsx a AG12. Ningún agente reescribe archivos ajenos; entrega parche candidato y contrato al dueño. La firma final surge del código, no de esta tabla.
Aprobación: no aceptar un sí ambiguo, hash no equivale a contenido informado; vincular revisión, actor, propósito, destino, payload exacto y conexión autorizada cuando corresponda. No automatizar remisión Slow si contradice intervención humana vigente. Recibo de admisión no es confirmación externa. No retry ciego. No cambiar autoridad al cambiar skin.
## R2: contratos DOGFOODING prevalentes
InstalledCapabilityEvidence: packageName/nativeId/version/contractDigest/state instalado, pin interno; no divulgar pin. ProfessionalProjectionPorts: read(identity) con tenant/actor/policyRevision/positionId/role/inventory/assignments/installations, assertAuthorized, canDisclose explícito, authority.slowCatalog. No grants por inventario. prepareProfessionalProjection y summarizeBusinessTurn son productores existentes; conservar semántica y revalidación; no segundo DTO/store. AG11 propietario de consumo conversacional de capacidades, no de reinstalación masiva. AG12 monta únicamente faltantes tras MT00 y conserva composición Codex. AG07 y AG08 reutilizan recibos y retainedOrigins sin doble entrega ni ampliar scopes. Toda modificación de contrato certificado exige defecto reproducido y revisión. Ver registro de equivalencias en MT00.md.
## R3 — responsabilidad bilateral
MATRIZ-CIRCUITOS.md asigna productor/consumidor/coaceptación; MT00 fija símbolos y pruebas exactos. El productor entrega delta compatible y prueba; consumidor implementa su lado en su ámbito, verifica circuito; dueño de composición aplica/revisa hunk central. AG12 no absorbe desarrollo ajeno. Convergente único integrador Git del candidato común, no escritor funcional ordinario. No cierre unilateral ni contrato pendiente sin dueño. Ownership de archivos se conserva; la responsabilidad de aceptación es compartida. R3 sustituye cualquier interpretación de entrega por módulo aislado.