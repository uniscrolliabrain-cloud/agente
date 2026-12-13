# AG2 — Informe integral de recuperación, construcción y coordinación con AG1–AG5
Fecha: 2026-12-11. Autor: carril de desarrollo AG2. Estado: propuesta para revisión cruzada, NO certificación ni autorización de cambios ajenos.
Base de implementación: main d5cb375cac2804f620bc09340081599b6a0c8298; candidato acumulado 9523dbba4d2869d4d83eeb3b7a802871f969d5cf en plano/ag2-a03-recibos-memoria.
Este informe extraordinario solicitado por founder no sustituye los informes cortos de ejecución ni modifica el reparto normativo. No reanudar implementación coordinada hasta comparar el informe actualizado de AG1. No se presupone que su ledger histórico refleje su avance actual.

## 1. Intención y criterio del founder
La campaña original subestimó el código histórico ya construido. Recuperar antes de crear: identificar algoritmos, contratos, consumidores y pruebas en ramas y commits históricos, especialmente los que no llegaron íntegros a main. No basta comparar árboles actuales ni enumerar nombres de archivos; una rama ancestral puede contener una idea posteriormente degradada o retirada. No trasplantar ramas completas ni revivir permisos legacy. El resultado inmediato es scaffolding funcional endurecido y coherente transversalmente, no perfección final. Founder hará certificación integral y afinamientos después de converger los cinco carriles. No interpretar esto como permiso de integrar candidatos rojos, desplegar o saltar invariantes.
AG1–AG5 son carriles de construcción, no agentes de producto. Los profesionales de producto son identidades/roles/skins con contexto y system prompts diferentes sobre un motor compartido. El runtime determinista coordina; modelos no reciben herramientas ejecutables. Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica. Grafo multicapa polimórfico: semánticas, referencias, tarjetas pequeñas, pulsaciones informativas y snapshots de atención; no conversaciones autónomas entre profesionales ni centro exclusivo de arquitectura. Memoria, atención, clasificación, RAG, grafo, aprendizaje y skills son capacidades complementarias. JEV evalúa semántica, Croma perfila; ninguno sustituye verificación de hechos ni autoridad. No expandir desproporcionadamente un componente.
 
## 2. Fuentes verificadas y límites
- docs/plano/agentes/AG1.md…AG5.md y COMUN.md, 04-CONTRATOS-COMPARTIDOS.md, LEDGER-AG1/2.md en candidato citado.
- Bitácora viva plano/reparto-5-agentes, últimas entradas de A02/A03 y B01.
- Código V2: runtime, slow, slow-observation, human-turns, context, attention, storage, projector, memory, receipt-memory, graph, business-receipts, runtime-outcome, kernel-receipts, workers, professional-prompt, longitudinal/selector, proposal, memory, segments, pack, narrative-extraction. Lecturas previas y actuales; no revisión exhaustiva línea a línea de cada commit.
- Histórico: learning/observer.ts, feedback/{collector,scoring,meta-hints-store}.ts, context/{assembly,engine,meta-hints-prompt}.ts, verification/disagreement.ts, planner/replanner.ts, cognition/chromatic/card-ontology.ts y registry.
- Informe histórico Trans05 EJECUCION/INFORME-T1-MONTAJE.md: longitudinal montado de forma parcial, retención y datos reales pendientes. Audits 08/09 y M02 contrastados con código. Inventario anterior de 212 ramas observadas, no garantía de exhaustividad. Comparación ancestral anterior no prueba recuperación de todo el contenido histórico.
- CI consultada hoy por SHA. A02 y A03 base verdes; consolidación y feedback rojos; último candidato en ejecución. No merge ni despliegue. No cifras comparativas de latencia ni PostgreSQL RLS certificado para estos cambios. No acceso al informe actualizado de AG1 todavía.
 
## 3. Estado preciso de cambios propios
| SHA | Entrega | Evidencia y límite |
|---|---|---|
| a30fffba | test inicial A02 | caracterización publicada |
| 7cd68ed7 | observación durable | wiring de runtime, context, bridge, storage y workers |
| 65b9e778 | presupuesto, fixtures, denegaciones | CI 48761172709 verde; unit 1598 pass, 0 fail, 26 skipped; otras suites 19 y 13 pass |
| a819b89c | selección de 13 skills, card y prueba E2E local en CI | CI 48762543225 verde; selector léxico, sin calibración cromática |
| 5437949e | receipt-memory projector | CI 48763875962 verde; episodic/procedural reportadas |
| 4aa39864 | semántica/autobiografía selectivas | CI 48771303741 roja: test core-09/receipt-memory.test.ts línea 34, 0 != 1 |
| 0a761ee5 | feedback privado y snapshot replay | CI 48771588317 roja por misma prueba de autobiografía; no declarar candidata global verde |
| 9523dbba | delta longitudinal add-only | CI 48772584598 en ejecución al consultar; web/worker verdes, unit pendiente |
Ramas de trabajo: plano/ag2-a02-encender-slow y plano/ag2-a03-recibos-memoria (acumulativa desde a819b89). Este informe va en rama documental AG2 separada. No fusionar por mera existencia de commits.
 
## 4. Inventario de aprovechamiento: infraestructura
| Mecanismo y fuente | Estado | Acción AG2 | Límite |
|---|---|---|---|
| runtime.ts chat, Fast provider | existente y activo en V2 | preservar perfil, tools: [], recibos y métricas | AG5 consume, no edita chat |
| human-turns.ts | journal durable | usar admisión exacta y receipt | no confiar en mensajes reenviados por cliente |
| slow-observation.ts | bridge montado en candidato | cerrar C2 y handoff | sin dispatch |
| storage.ts chat_runs observation_pending | candidato | verificar restart, orden, starvation, política original y SQL RLS | no nueva outbox separada |
| inference.ts lanes | existente | reconciliar cap diario con admisión horaria; 0 deshabilita | no otro scheduler |
| slow.ts | cola, fence, retries y captura existentes | revisar recuperación, presupuesto, binding, clasificación | AG1 produce C4/C5; no tool calls |
| workers.ts | loops por tenant | consumer C3 y salud | no tocar engine/worker.ts AG1 |
| prompts.ts | registro de prompts | conservar digest, snapshot, límites y propósito | no instrucciones desde datos recuperados |
| context.ts | snapshot y serving autorizados | unificar ranking, referencias y cache | no bajar latencia |
| projector.ts / DurableProjector | cursor, inbox, lease | proyección transaccional y replay | sin I/O externo en transacción |
| delivery ledger/recovery | existente | verificar ACK exacto y caducidad | AG5 consume, no inventar entrega |
| kernel-receipts.ts | auditoría/notificaciones | conservar, no duplicar | AG1 dueño del hecho operativo |
 
## 5. Inventario de memoria y aprendizaje
| Mecanismo | Estado | Siguiente incremento |
|---|---|---|
| FiveMemories.fromEvent | consumidor C3 candidato verde base | lista cerrada, validar source, distinguir reporte de recibo confirmado |
| episódica | conectada | enlazar operación exacta, éxito/fallo/unknown |
| procedimental | conectada como reported_fact | no equivale a procedimiento fiable; consumir resultado confirmado AG1 |
| semanticFromCard | candidato rojo global | comprobar familias reales de ontología, excluir resultados rutinarios, hipótesis preservadas |
| autobiographical | regresión conocida | reparar grouping fuente/operación, latest revisions, orden y cursor; prueba de dos episodios y revocación |
| working | método existente, no automatización integral | foco por turno/tarea, TTL, revocación; no self-source inventado como evidencia factual |
| longitudinal/memory | montaje por flag COGNITION_V2_LONGITUDINAL_ENABLED | mantener flag hasta medir; comprobar ingest y serving real |
| longitudinal/segments | offsets UTF-16 y hashes | recuperar fragmentos autorizados y exactos |
| longitudinal/pack | cuotas y presupuesto | no omitir anclajes obligatorios silenciosamente |
| longitudinal/narrative-extraction | extracción autorizada | respetar rights grants, purpose, expiry; no publicar por extraer |
| longitudinal/proposal | validador existente, candidato add-only persistido | no afirmar revisión de anchors implementada; separar thread scope y binding real, watermark y CAS, proteger premisa user_stated |
| LearningObserver | consumidores históricos en service/orchestrator | reutilizar observaciones válidas sin duplicar contadores ni activar SOP |
| planSignature | algoritmo existente ordenado | conservar orden; no confundir Jaccard con equivalencia procedural |
| similarity | Jaccard histórico | ranking informativo, no identidad de plan ni permiso |
| failure-lessons | contador histórico | evidencia de fallo real, dedup por receipt y scope |
| procedural-learning | propuesta al umbral histórico 5 éxitos | AG1 A13 define admisión/activación; AG2 solo prepara candidato y evidencia |
| feedback/collector | productor histórico | verificar almacenamiento físico tenant y owner |
| feedback/scoring | candidato conectado a V2 | pesos .5/1/1.5 solo relevancia; revisar cache, freeze inputs y coste |
| meta-hints-store | store histórico con TTL | lectura autorizada por turno/owner, no instrucciones de sistema desde texto |
| verification/disagreement | implementación histórica | rescatar detección, no escritura directa de aprobación: AG1 dueño |
| planner/replanner | propuesta histórica acotada | rescatar razonamiento informativo si útil, ejecución AG1, no nuevo motor |
 
## 6. Habilidades y clasificación
Catálogo de 13: first_principles (premisas ancladas), perspectives (máximo tres perspectivas), abstraction (varios ejemplos evidenciados), concretization (ejemplo comprobable), contradiction (preservar ambas referencias), drift (desviación material), causal (lagunas sin certeza causal), counterfactual (supuestos y alternativas acotados), synthesis (delta respaldado), strategy (opciones sin dispatch), meta_review (cobertura sin persistir razonamiento privado), feedback (revisión candidata sin mutar política), six_frame (composite informativo).
Selector original determinista, máximo una skill, prioridad feedback/correction y contradiction. Candidato añade señales léxicas, no pretende clasificación semántica perfecta. Pesos cromáticos vacíos por diseño; no asignar números sin calibración. Delta actual usa add-only y revision 0 explícitamente no leído/no mutado, derivado de card. No confundir con delta generado por modelo sobre anchors existentes. Revisiones/refine/dispute/supersede requieren scope, versión, watermark, evidencia fresca, anclajes y política; no cambiar premisas user_stated unilateralmente.
Croma: ejes knowledge_strategy explore/apply; epistemic_work generate/verify; business_orientation expand/protect. Ontología aprobada founder-20261116-card-ontology-001. Registry, version/digest, unknown/null, abstención, review proposed. JEV (referido por founder como Jeff) clasifica información; adaptador, egress, grants, contexto digest, timeout y fallback. Verificar composición real antes de declarar activo; RulesClassifier fallback no equivale a JEV. No subir epistemic a verified_fact por confianza o color. Verificación factual independiente y recibo para afirmaciones de efecto.
 
## 7. Atención, RAG, grafo y profesionales: alcance pendiente
- CORE-11: leer patchsets de campaign/core-11-rag-atencion, comparar con implementación actual y portar solo vigentes. Histórico observado: 11 ahead/159 behind en comparación anterior; no asumir vigente hoy. Revisar attention.ts, prompts.ts, rag.ts, rag-routes y tests; coordinar ruta compartida si fuera de zona.
- GlobalAttentionWorkspace: snapshot autorizado, algoritmo attention-v2.3, sourceWatermark, digest, replay. Gap concreto: derive resuelve refs longitudinales como records; arreglar typed reference sin simular card. Revisar que chat consume el resultado pertinente, sin selección paralela. Feedback congelado para replay pero revisar invalidación y exposición. C11 primer token y total antes/después, mismos fixtures/modelo/presupuesto.
- RAG preparado: documentos/indexados, versiones y acceso, refs exactas, dedup; reutilizar embeddings y segmentación; ninguna petición remota costosa en Fast crítico. No confundir relevancia vectorial con verdad ni permisos. Truncamiento explícito.
- Grafo: CognitiveGraphQuery.neighbors limitado profundidad 3/nodos 50/scan 250; verifica edge digest, journal, revisiones y autorización. Actualmente evidencia derived_from, representación y organización en consultas diferenciadas. No afirmar grafo multicapa unificado ya montado. Recuperar relaciones útiles y proyección polimórfica por semántica, pequeños deltas/cards y snapshots; no megagrafo, no motor de ejecución, no difusión indiscriminada. Verificar revocación y permisos en cada capa; evitar ciclos y explosión de consultas. Grafo es una capacidad más.
- Profesionales: PersonaRegistry + conversation-profile + actor-knowledge + professional-prompt + PromptRegistry; runtime ya pasa tools:[], state y context de cliente sanitizados. No crear un LLM distinto por profesional. AG4 publica perfiles/organización/empresa C9; AG2 consume y prepara memoria y fragmentos autorizados y prompt. Identidad de humano/servicio distinta de persona; ningún skin amplía autoridad.
- C10: privado/rol/empresa con PDP explícito. No permitir tenant-wide por defecto ni cambiar identidad owner por role. Resolver evidencia transitiva y snapshots invalidables; dos actores y dos empresas con roles homónimos. AG4 define asignación de rol; AG1 autoridad ejecutiva.
- A17: representation-selection/publication/receipts, presenter, semantic lexicon. AG2 entrega contrato informativo y servidor; AG5 implementa vista web, voz, avatar, workspace. Selección de una interfaz no autoriza sus operaciones. A17 depende de C4 cuando trate propuestas de operación.
 
## 8. Fronteras AG1–AG2 (propuesta para revisión)
| Área | Único escritor / productor | Consumidor | No hacer |
|---|---|---|---|
| C2 observación | AG2 runtime/bridge/slow | AG1 A04, AG5 A15 | AG1 no añade cola cognitiva |
| C3 memoria | AG2 receipt-memory + FiveMemories | AG1 A13, AG2 A14 | AG2 no modifica productor de recibo operativo |
| C4 operationProposalSchema | AG1 contrato en packages/domain/src/operation-proposal.ts | AG2 emisión Slow, AG5 superficies | AG2 no redefine target, aprobación o input |
| C4 emisión | AG2 slow.ts tras evidencia | AG1 admisión | AG1 no edita slow.ts/chat() |
| C5 AuthorityPort | AG1 engine/authority y CapabilityRunner | consumidores ejecutivos | AG2 no construye autoridad paralela |
| C6 aprobación | AG1 actions.ts | AG5 A18 | AG2 no crea solicitudes directas desde disagreement |
| C7 SOP step | AG1 sop.ts, sop-fence, sop-executor | AG3/4 y A13 | memoria procedural no ejecuta SOP |
| C10 conocimiento | AG2 policies.ts y cognition-v2.ts | AG4 datos C9, AG5 | no alterar PDP general sin coordinar AG1 |
| C11 latencia | AG2 chat() | AG5 voz/chat | no añadir LLM/RAG síncrono |
| engine/worker.ts, service.ts | AG1 | AG2 lee recibos | no tocar desde AG2 |
| cognition/v2/workers.ts | AG2 | AG1 consume estado | no confundir con TaskWorker |
| eventos schemas.ts | productor acordado, cambios aditivos versionados | todos | no dos aliases para un hecho |
| app.ts | montaje reservado por bitácora | todos | no reescribir composición ajena |
| learning/observer.ts, feedback/* | zona no explícita: reservar antes de más cambios | AG1 A13 / AG2 atención | no doble escritura ni doble contabilidad |
Se ha tocado feedback/scoring.ts en 0a761ee5 fuera de lista de propiedad explícita; informar y pedir ratificación de AG2 para ranking informativo o reasignar parche. No tocar service/orchestrator/observer histórico sin reserva. No asumir que autorización de certificar al final elimina reglas de propiedad.
 
## 9. Contrato de recibos: problema prioritario de coordinación
sop.step_completed se emite antes de checkpoint en código inspeccionado. No prueba efecto externo. action.executed y task.completed no equivalen a adapter_confirmed sin evidencia adicional. Existe BusinessReceiptReader con claims v2, fence, attemptId, status y outcome; businessEffectState distingue adapter_confirmed, accepted_unconfirmed, no_effect_declared, pending, uncertain. No duplicar este vocabulario. RuntimeOutcomeProjector actual verifica solo terminal Slow, no éxito empresarial.
AG1 debe indicar productor canónico, identificador estable, causal origin, actor humano/servicio, tenant, capability, SOP/step/revisión, estado y confirmación de efecto, reconciliación unknown y relación con journal. AG2 debe consumir mediante contrato acordado, no leer autoridad de texto ni sumar éxitos a partir de nombre de evento. C3 actual es reporte, no certificado de efecto. El resultado confirmado puede alimentar patrón y lección; no autoriza repetición. No introducir eventos nuevos hasta acordar con productor. Pruebas: mismo receipt repetido, distintos attempt/fence, rollback, timeout accepted/unknown, source revoked, tenant A/B, permisos cambiados, no duplicar hecho por alias sop.step.completed.
 
## 10. C4: flujo de cooperación sin pisadas
AG1 conserva esquema, validación de target/capability/input, principal, idempotencia, aprobación exacta y decisión. AG2 monta emisión de propuesta validada a partir de evidencia autorizada, sin llamar herramienta. Identificador estable y revisión, origen humano y actor/tenant derivados de sesión; el modelo no decide principal ni permiso. Runtime puede denegar sin que se pierda contexto informativo. Propuesta, aprobación, dispatch y efecto confirmado son estados distintos. AG2 presenta al humano solo el estado acreditado. Si C4 no está listo, AG2 termina trabajo informativo independiente; no inventa segundo schema ni acceso a ActionService.
 
## 11. Reparto con AG3, AG4, AG5
AG3: C1/C8, registry, ejecutores, paquetes, repos hijos e integraciones; sus skills VM son capacidades deterministas, no las 13 skills informativas AG2. AG2 puede leer catálogo descriptivo aprobado para propuestas; no registra ejecutores ni conecta credenciales. C7 AG1. AG3 A22 no borra código cognitivo por falta de importador hasta verificar arqueología, consumidor sustituto, lista protegida y aprobación founder. B08 consulta handoff Codex.
AG4: C9, companyDefinitionSchema, compilador, roles, perfiles, personas, organización fractal, agenda. AG2 no crea segundo modelo de empresa ni edita perfiles; consume publicación y política C10. AG4 no implementa motor de memoria/atención. Agenda y triggers deterministas AG1/4, no personas autónomas que se mandan órdenes.
AG5: web, UI Lab QA, Code, Observer, voice-v2, WhatsApp y retirada V1. AG2 entrega chat V2, snapshots, representación semántica y evidencia; AG5 entrega experiencia. Observer operativo y LearningObserver cognitivo son distintos. AG5 no reimplementa selector de intención ni chat. AG2 no toca web/Code/voz ni proveedores. Mantener latencia, Code y dependencias kernel V1; A10 antes de A22. F5/F6 y evidencia de Codex respetadas.
 
## 12. Arqueología que falta y método común para los cinco carriles
Inventario de ramas histórico observado: Trans00–06, exec/Trans*, converge/trans00-core, integration/trans00-core, integration/agntes, integration/viva-codex, LAIA, ORACLE, TRAINING, NOWAIT, DOGFOODING, viva/03-cognitive-evidence, viva/04-slow-observer, viva/05-fast-agents, viva/08-propagation, viva/11-served-views, campaign/c01-arqueologia, c03-cognition, c04-conversacion-universal, campaign/core-06-cognicion a core-11-rag-atencion, feat/cognition-v2-W4-backfill, W5-outcomes, W6-jev-contract, runtime-C00-C15, stepwise, worker-reliability, docs históricos y convergencia. Comparaciones anteriores: muchas ramas 0 ahead pero muy antiguas; esto solo prueba ancestro, no vigencia semántica. Falta examinar snapshots de meses anteriores, historial por archivo, diffs de commits que retiraron consumidores, renombres, pruebas y diseños aprobados. No afirmar arqueología exhaustiva.
Método práctico: para cada capacidad buscar en main y ramas históricas relevantes, localizar implementación más completa y contrato, buscar consumidores y tests, clasificar (activo / dormido / parcial / histórico recuperable / reemplazado con evidencia / bloqueado), asignar dueño único y macroturno. Abrir la versión real y comparar invariantes antes de portar. Si reemplazado, demostrar equivalencia; si dormido, conservar y conectar; si incompatible, adaptar mínimo sin legacy. No crear otra campaña de auditoría de 200 turnos. Registrar SHA, ruta, símbolo, evidencia y decisión dentro del macroturno. Ningún código descartado por no estar en main ni recuperado solo por antigüedad.
Para AG3 profundizar registro, paquetes, adapters y capacidades de ramas de verticales, bootstrap, Trans*, AGNTES, VIVA, Code. AG4: FRACTAL, AGNTES, VIVA compiler/organization, DOGFOODING, perfiles y clientes. AG5: CODE PMV, UX, Observer, LAIA, conversación universal, served views, voz, UI Lab y campañas UX. Estas son rutas de búsqueda propuestas, NO inventarios auditados ni órdenes a otros agentes. Cada carril presenta su informe propio y luego revisión cruzada.
 
## 13. Propuesta de macroturnos AG2 restantes (conservar IDs A/B)
MR01 A03 + residuos A02: corregir CI roja, confirmar productores AG1, cerrar semántica/autobiografía, feedback, meta hints, patrones/lecciones, longitudinal add-only y revisiones gobernadas si viable. Entregar C2/C3 documentados, tests de aislamiento/replay, medidas C11 y pendientes explícitos. No bloquear resto por C4.
MR02 B02 atención: CORE-11 vigente, refs longitudinales, snapshot y ranking único, presupuestos, feedback y Croma sin pesos inventados. Probar replay, revocación, latencia y ausencia de llamadas extra.
MR03 B02 RAG/narrativa: reusar retrieval, embeddings, segmentación, fuentes versionadas y derechos. Contexto preparado con límites, fallback, sin I/O externo en Fast.
MR04 A14 grafo: conectar capas y pulsaciones informativas de tarjetas de forma acotada, relaciones y referencias, sin convertirlo en centro ni motor. Pruebas de procedencia, ciclo, límites y revocación.
MR05 A14 conocimiento profesional: consumir C9 cuando esté aprobado, políticas C10 explícitas, roles y memorias, fragmentos de chats y prompt profesional. Trabajar contra forma actual hasta C9 sin inventar modelo. Pruebas de dos actores/dos tenants y roles cambiantes.
MR06 A17 + seam A04: intención, representación, C4 cuando AG1 lo entregue; handoff a AG5 para UI/voz. No redefinir contrato ni implementar cliente. Mantener tool-less.
MR07 consolidación AG2: corregir todo rojo, revisar matriz arqueológica, reconciliar main actualizado y contratos, liberar reservas, gates exactos y handoff. No B11 global: dueño AG1. No A22: dueño AG3 con founder. Sin despliegue.
La división en siete incrementos es propuesta de ejecución, no siete nuevas campañas. Si AG1 requiere distinto orden por dependencias, ajustar después de leer su informe, sin repetir trabajo ya publicado.
 
## 14. Preguntas concretas para el informe AG1
1. ¿SHA y rama actuales, commits integrados vs candidatos, CI y regresiones? ¿Qué cambió respecto a ocho macroturnos originales?
2. ¿Qué capacidades históricas de kernel/runtime recuperaste, fuentes exactas, consumidores y pruebas? ¿Qué falta? Distinguir código dormido de sustituido.
3. ¿Estado del C4 real, productor/consumidor, emisión requerida a AG2, shape exacto, referencia a aprobación y protocolo de idempotencia?
4. ¿Qué recibo empresarial es canónico por SOP/acción/capacidad? ¿Cuándo se persiste, antes/después de checkpoint, cómo acredita efecto confirmado y unknown? ¿Cómo se conserva origin, actor y revisión?
5. ¿Cómo evitar doble aprendizaje entre LearningObserver histórico y C3 V2? ¿Quién puede tocar observer.ts, orchestrator.ts, feedback y meta hints? Propuesta: AG2 ranking y derivación informativa, AG1 activación C7/A13; un solo productor de cada observación.
6. ¿Qué parte del kernel thought/capture permanece protegida por Code? ¿Cómo se enlaza sin crear motor paralelo?
7. ¿Qué necesita AG1 de C2/C3 y qué puede adelantar sin esperar? ¿Qué necesita AG2 de C4/C5/C7?
8. ¿Qué decisiones F2/F4/F9 faltan, y cuáles requieren founder? No resolverlas por inferencia.
9. ¿Qué dependencias nuevas afectan a AG3/4/5 y qué rutas calientes toca cada uno? ¿Qué reservas hay activas?
10. ¿Cuál es la secuencia de macroturnos que propones para no duplicar A13, B05, C4 y el cierre global?
 
## 15. Procedimiento de reconciliación propuesto
Founder pide a AG1 informe equivalente, publicado en su propia rama y anuncia enlace en bitácora. AG2 lee el documento exacto, AG1 lee este. Ambos comparan matriz de tareas y rutas: cada fila con dueño, contrato, productor, consumidor, dependencia, SHA, estado, prueba y criterio de aceptación. Resolver divergencias por contrato vigente y evidencia de código; decisiones founder explícitas solo cuando afecten política/producto. Publicar un documento único de reparto reconciliado en rama de coordinación (no editar ramas ajenas). Los planes originales siguen vigentes donde no haya modificación aprobada. No empezar dos implementaciones de la misma fila. Después revisar AG3/4/5 con el mismo método arqueológico, sin obligar a que abandonen trabajo independiente válido.
 
## 16. Riesgos propios y verificación
- Regresión autobiográfica: CI 1130 y 1131 mismo test, línea 34, esperado 1 real 0. No diagnosticar causa sin reproducir; revisar filtro source, revocación y orden. No cambiar expectativa para obtener verde.
- C3 actual admite reportes persistidos, no confirma efecto; esperar contrato AG1 y mantener reported_fact.
- Consolidación semántica usa familias de ontology candidatas: comprobar enum real y cobertura. No contar automatización solo por presencia del código.
- Idempotencia de memoria: cambios de política no deben renovar grant previo; revisar conflicto de payload, digest, cuerpo, revisiones y concurrente. No ocultar corrupción con return existing.
- Feedback: verificar tenant físico, owner, coste de hasta 5000 filas, snapshot freeze y cache; evaluar si debe prepararse fuera de Fast. No exponer claves/feedback ajenos ni usar como confianza.
- Deltas: add-only candidato, scope thread en cuerpo no equivale a enforcement de thread en serving. Antes de afirmar cerrado, definir filtro de acceso/propósito, no persistir contenido privado de razonamiento. No aplicar anchor mutations sin CAS.
- Observación: probar revocación entre enqueue/execute, cambio persona/policy, restart, concurrencia, presupuesto horario/diario, backlog y orden. No perder recibo al limpiar pending. No asumir que pruebas PGlite certifican Postgres real.
- JEV/config y flags longitudinal/RLS: no activar producción sin decisión/configuración verificadas. No secreto ni fly.toml.
- Gates normativos COMUN: typecheck, web tsc, pnpm test, test:capacidades, test:arquitectura, 7 audits, verify:slice --only smoke; identificar fallos conocidos por nombre. RLS PostgreSQL17 workflow para persistencia; timing C11; QA y Code cuando corresponda a otros carriles. CI de rama no incluye integration/release main-only (skipped); no certificar despliegue.
- Desviación metodológica: ramas acumulativas antes de integración, por petición founder de certificación final; reconciliar con base main actual antes de merge, fast-forward sin force. No confundir esto con autorización de introducir rojos en main.
 
## 17. Definición de entrega
Cada mecanismo inventariado queda con consumidor probado o motivo explícito de no conexión, fuente histórica y responsable. No reemplazar trabajo histórico con scaffolding vacío. No producir herramientas ejecutables para LLM, almacenes/buses/colas/PDP paralelos, permisos implícitos o legacy nuevo. Una sola coordinación determinista, memoria y semánticas trazables, aislamiento y revocación, latencia protegida. AG2 entrega C2/C3/C10, seam C4, servidor de intención y matriz de pruebas. AG1 conserva cierre B11 tras A22 y cinco carriles integrados. Founder certifica y afina posteriormente. Este informe no modifica código, no certifica el estado final y no presume acuerdo de AG1.
