# 04 — Propagación semántica, representación y contexto
Auditoría estática, 2026-12-02. Fuentes: integration/viva-codex @ a56c04648612ffa7f64f6165dd1c63ffb0eef338. Complementa informes 01–03. No equivale a certificar la rama ni a aplicar cambios.

## Hallazgo central: la representación ya tiene una ontología propia
packages/domain/src/representation-ontology.ts (blob a88afa6) define familias app, metaapp, workspace, view, component. Exige identidad semántica declarada en lexicon, unicidad, relaciones válidas y ausencia de superficies huérfanas. Las relaciones represents admiten domain, entity, capability, skill, sop, card, evidence, ui-state, actor. discoverRepresentations resuelve superficies para un target semántico y devuelve authority:none. resolveRepresentationNative comprueba revisión de léxico y superficie; no es routing ni autorización.

Consecuencia: un conector no debe crear 3 interfaces independientes ni elegir por prompt el componente que dibuja. Un dato o capacidad se vincula a una identidad semántica y las representaciones aprobadas declaran dónde puede aparecer. No confundir ontología empresarial (qué es un pago), cognitiva (qué sabemos del pago) y representacional (cómo mostrarlo). Los tres planos comparten referencias, no necesariamente registros físicos.

## Publicación y selección reales
apps/server/src/engine/cognition/v2/representation-publication.ts (0119231), readActiveRepresentation contrasta activo, histórico, evento primario, revocación y head; no reconstruye evidencia faltante. readHistoricalRepresentation no concede autoridad actual. La publicación comprueba digest aprobado, scope, store transaccional, sucesión de revisiones y conflicto si una superficie cambia sin cambiar versión. Emite ui.representation.published; devuelve authority:none.
representation-selection.ts (9b5edba), RepresentationSelection.select recibe target semántico, superficie preferida opcional y modos static/adaptive/served. Para target capability exige getFresh y verifica contrato y bundle; para actor exige reconciliación fresca. Filtra candidatos, ordena y llama canRepresent(identity,surface,target). Revalida antes de devolver superficie, procedencia, decisionDigest y authority:none. El PDP debe evaluar target y superficie; mostrar un botón no concede ejecución.
graph.ts (65397b1), CognitiveGraphQuery.representations resuelve capa de representación publicada, devuelve máximo 50 superficies, revisión y authority:none. neighborhood/evidence comprueban acceso, revocación y dependencias. La capa de organización es descriptiva, distinta de grants y evidencia cognitiva.

## Cómo se propagaría una conexión sin inventar una arquitectura paralela
1. Adaptador autorizado obtiene datos del proveedor, normaliza IDs, revisión, cuenta y evidencia. El catálogo no es el contrato ejecutable.
2. BusinessGraph y eventos admitidos representan entidad y cambio real. Para datos agregados guardar periodo, filtros y origen; para documentos guardar revisión y ACL.
3. Publicación de dominio vincula capacidades disponibles y léxico del tenant. La identidad semántica no incorpora el nombre de proveedor si la semántica es común; conservar proveedor en procedencia.
4. Ontología representacional vincula target a componentes ya existentes. Ejemplo conceptual: oportunidad a cartera, tareas, briefing, ficha de lanzamiento en Mi Empresa y componente servido en chat. No es prueba de que esos vínculos estén publicados actualmente.
5. RepresentationSelection selecciona una superficie bajo política vigente; resolver vista con QueryResult y ViewEnvelope si existe una consulta apropiada. La selección no sustituye la carga de datos.
6. La UI presenta valores, estado, revisión, origen, frescura y límites. Las acciones vuelven al runtime con la identidad y aprobación que corresponda; nunca llaman directamente al proveedor.
7. Si la conexión se revoca, retirar acceso y reconciliar fuentes, referencias y proyecciones. Los hechos históricos sujetos a retención no se convierten en acceso actual. Si cambió una publicación, no usar automáticamente una vista histórica como fallback.

## Contexto cognitivo y memoria: rutas existentes
context.ts (c0e281a), ContextServingFacade.assertAuthorized valida identidad y revisión de política; comprueba fuente revocada, evidencia y dependencias de inferencia; detecta ciclos y limita grafo de evidencia a 100. getSnapshot selecciona registros elegibles con presupuesto de tokens y refs, persiste snapshot; prepared reutiliza solo si queryDigest, presupuesto, generación de fuente y watermark coinciden. readSnapshot vuelve a verificar. CardDeliveryLedger vincula entrega con snapshot.
rag.ts (4a70100), PreparedRagContext usa RagService.source/searchReport fuera del Fast path. Recupera cinco hits, exige fuente indexed y hit verified, excluye revisiones/fechas obsoletas, construye referencia por tenant/actor/source/version, revalida dentro de transacción y escribe record propuesto reported_fact. No afirma que todo el contenido recuperado sea verdadero.
memory.ts (967ab6c), FiveMemories reutiliza proyección y eventos: episodic desde evento autorizado, procedural solo desde sop.step_completed, semantic desde card con atribución y sin heredar verified_fact, autobiographical desde episodios autorizados (máximo 20), working con TTL 1 s–1 h. recall revalida cada resultado. Memoria no es código SOP ejecutable.

## Matriz de entrada y salida cognitiva
| Datos externos | Tratamiento recomendado | Destino |
|---|---|---|
| Gmail/Outlook/Slack/Teams | Hilo/mensaje y ACL; extraer tarea como propuesta, no hecho de que se ejecutó | Inbox, briefing, episodios autorizados |
| Drive/Docs/Notion/Box/SharePoint/Dropbox/OneDrive | Fuente revisionada, índice y referencias RAG | Documentos, conocimiento, memoria semántica |
| CRM/tareas | Entidad estructurada con etapa/estado observado | Cartera, equipo, agenda, tareas |
| Stripe/Square/contabilidad | Evidencia estructurada confirmada, moneda, periodo | Finanzas, analítica, briefing; no calcular desde resumen LLM |
| GitHub/GitLab/Vercel/Sentry | Revisión, operación, recibo y correlación | CODE, centro de mando, estado de empresa |
| Exa/Tavily/Firecrawl/Perplexity | Resultado externo no confiable como instrucción, atribución y fecha | Investigación y auditoría; verificación separada |
| OpenAI/ElevenLabs | Inferencia y representación audiovisual; metering y referencia de artefacto | Cognición/Fast; no autoridad ni prueba de ejecución |

## Caso concreto: el mismo cobro en distintas representaciones
Stripe confirma pago P en cuenta X para factura F. La ingestión debe deduplicar proveedor/cuenta/evento y reconciliar importe/moneda. Se actualiza entidad de pago y vínculo con factura/cliente; se emite hecho canónico con evidencia. Finanzas muestra importe confirmado, cartera muestra cliente, centro de mando muestra cambio, Mi Empresa puede mostrar indicador agregado; Antonio comunica la situación con referencia a P si tiene acceso. Si solo existe accepted, el estado debe permanecer pendiente en todas ellas. Si la fuente se revoca, los snapshots que dependan de ella se invalidan según política, sin fingir que el pago histórico nunca ocurrió.

## Gates para la convergencia
- Un mismo target semántico puede encontrar varias superficies pero no duplicar entidad.
- Target/superficie no publicados o revisiones inconsistentes: no mostrar como disponible.
- Cambio de política entre selección y presentación: rechazar/reintentar, no fallback silencioso.
- Datos obsoletos: visible stale/unavailable; no sustituir observedAt por generatedAt.
- Fuente RAG cambia o revocada: hit anterior no se sirve como vigente.
- Memoria derivada de una propuesta mantiene estatus epistémico; ningún dato externo activa una SOP.
- Vistas estáticas no se transforman en served por simple conexión; necesitan publicación y queries reales.
- Replay de evento no repite efecto externo; entrega de tarjeta no es autorización.
- Faltan conectores y bindings específicos, publicación de todas las superficies, normalizadores y pruebas sobre rama convergente; no se han probado en ejecución.
