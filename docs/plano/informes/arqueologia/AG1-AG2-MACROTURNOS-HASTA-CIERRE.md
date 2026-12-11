# Plan de ejecución AG1–AG2 hasta cierre — propuesta de AG1
2026-12-11. Base main d5cb375c. Fuentes: AG1 d44436d0 (informe y anexo); AG2 acbb3b1a (informe integral). Este es el plan que AG1 propone para ambos carriles, no una modificación unilateral de las instrucciones AG2. Pendiente de contraste y aprobación founder. No reanudar implementación durante revisión.

## Reglas de ejecución
Recuperar antes de construir: en cada macroturno localizar código histórico, contrato, consumidor, montaje y test; comprobar equivalencia y portar solo lo necesario. No crear colas, motores, stores, PDP, runners o legacy paralelos. Un macroturno puede tener varios patchsets, siempre con evidencia por SHA. Si ya funciona, caracterizar; si falta, rojo-verde. No contar inventario como implementación. Conservar IDs A/B del plano. Gate común: typecheck servidor/web/worker, suite, capacidades, arquitectura, siete audits, smoke, PG real cuando afecte persistencia, C11 timing cuando afecte Fast, Code y QA web cuando aplique. Integración directa certificada, base actual, sin PR ni force. No activar producción, flags, credenciales ni despliegue. Founder realizará afinamiento y certificación integral posterior. El objetivo es circuito funcional endurecido, no perfección indefinida.

## AG1 — mi compromiso: 24 macroturnos de ejecución
R00 intercambio de informes ya realizado; falta ratificación de este plan. Los siguientes 24 macroturnos cubren hasta B11. Las subdivisiones son trabajo real, no sesiones obligatorias.
| MT | Aspecto | Qué hago | Entrega / aceptación | Dependencia |
|---|---|---|---|---|
| 01 | B01 | Recuperar candidato 328bdf5e (CI y PG verdes); comprobar CAS real, R12/S23, matriz individual y scope físico | Integración certificada; ledger y residual no falsamente cerrado | pausa founder |
| 02 | B01/A05 | Arqueología autoridad Trans01, VIVA, AGNTES, CORE01–05: PDP/PEP, Kernel, governance, firmantes y revisión | Inventario símbolo/SHA/consumidor/test y correcciones P0 vigentes | AG2 policies, AG4 roles |
| 03 | B01/A07 | Arqueología runtime: Worker, lease, retry, DLQ, claims, SOP fences, checkpoint y outbox | Recuperar caminos existentes; mapa de responsabilidad B10/B08 | AG5 y AG3 |
| 04 | A04 C4 | Consolidar operationProposalSchema, evidencia, destino instalado/versionado, clave estable y entrada sin efecto | Validación de propuesta, tenant ajeno y digest cambiado deniegan | AG2-06 |
| 05 | A05 C5 | AuthorityPort: principal vigente, scope, admission fence y delegación al PDP existente | Dos empresas, deny-by-default, ausencia/revocación | AG2 C10; AG4 rol |
| 06 | A05 | Decisión durable, admisión SOP/capability, idempotencia, replay, accepted/pending/denied | Claim/receipt estable; no doble efecto ni falsa confirmación | C4/C5 |
| 07 | A05 | Montaje app/service/runner; inventario de vías de entrada Code, business-read, workspace | No ejecución fuera de autoridad; seams documentados | AG2/3/5 |
| 08 | A06 C6 | Generalizar ActionService existente: hash exacto, firmantes, revisión expirada/revocada | Una revisión durable, no segundo store | C5 |
| 09 | A06 | Alias action:kind, composites, conexión vigente, consumo único, unknown y conciliación | No repetir efecto externo; evidencia adaptador | AG3 B08 y Codex |
| 10 | A07 C7 | Resultados tipados por runWithResult, presupuesto, enlaces outputs→inputs, missing/null/empty | Contrato de paso y datos comprobados | AG3 C1 |
| 11 | A07 | Pilotar llm_generate y prepare_email por runner gobernado | Tests reales de dos empresas, sin enviar correo | C6/C7 |
| 12 | A07 | Checkpoint actionId/step/digest, huérfanos, fence, cancelación, evento poscommit; procedencia de recibos | Dedupe, crash, rollback, replay, attempt/fence; handoff AG2-02 | C3 y bus |
| 13 | A07 | Auditar y recuperar restantes adaptadores del inventario de 15 candidatos, no asumir que faltan todos | Contrato, ejecutor, scope y prueba por adaptador | AG3 catálogo |
| 14 | A07 | Comprobar 35 SOPs existentes y cablear los que falten con C7; cruzar catálogo 100 sin implementarlo entero | Matriz por empresa y SOP con resultado | AG3 A01-bis; AG4 C9 |
| 15 | A07 | Disparadores evento/cron/email: ocurrencia, TZ, cursor, dedupe, delegación | Sin principal autorizado permanece cerrado; F2 documentado | AG4 agenda; AG5 B10 |
| 16 | A13 | Recuperar LearningObserver/planSignature y eliminar doble contabilidad mediante productor único de observaciones | Solo éxito confirmado/verificado; replay no suma | AG2-03, AG2 C3 |
| 17 | A13 | PatternCatalog/Compiler/DraftStore existentes: scope, dependencias, digest y draft inactive | Borrador sin autoridad, idempotente | AG3 registry, AG4 C9 |
| 18 | A13 | stageApprovedPattern con primera aprobación exacta y publicación inactive | Aprobación errónea y scope ajeno deniegan; ACK perdido recuperable | C6 |
| 19 | A13 | activateApprovedPattern con segunda aprobación, CAS, evento, rollback y drift | Activación no concede ejecución; pruebas revisión distinta | C6/C7 |
| 20 | B05 | Recuperar objetivos, progreso, AssignmentService y restricciones audit14, sin nuevo LLM ejecutor | Contrato con lifecycle nativo | AG4 organización |
| 21 | B05 | Programación y coordinación deterministas: agenda, dependencias, recurrencia, cancelación | Eventos y SOPs autorizados | AG4 A16; AG5 B10; F2 |
| 22 | B05 | Evolución empresarial por hechos/feedback verificado, no duplicar ranking cognitivo | Flujo de aprendizaje y trazabilidad | AG2-03/05; AG4 |
| 23 | A04/A07/A13 | Cableado E2E bidireccional Slow C4 → C5/C6 → runtime C7 → recibo → C3 → representación | Recorrido comprobado, replay, dos tenants y estados honestos | AG2-06/07, AG3/4/5 |
| 24 | B11 | Certificación de convergencia de los cinco carriles y A22; tres empresas, PG, Code, web, voz, seguridad, replay | Informe final y handoff jardinería; pendientes founder explícitos | cinco carriles integrados |

## AG2 — lo que propongo que haga: 7 macroturnos
Conservo los siete bloques MR01–MR07 del informe AG2, subdividiendo entregables dentro de cada uno; no impongo más turnos ni reemplazo su informe. A02 y A03 base verdes, acumulado 9523dbba CI roja. No reiniciar trabajo ni certificar por presencia de código.
| MT | Aspecto | Trabajo que propongo | Entrega / aceptación | Dependencia |
|---|---|---|---|---|
| 01 | A02/A03 MR01a | Arqueología observación: comparar 84 commits de feat/continuacion-c05-voz-cognition-v2, C06.P03b, cursor, origen chat/empresa, cuotas, defer, revocación; corregir CI roja autobiográfica y consolidar C2 | Una cola y admisión coherente, preservar receipt pendiente, test restart/concurrencia/rollback y C11 | independiente de C4 |
| 02 | A03 MR01b | Cinco memorias, C3 y episodios/procedimientos/semántica/autobiografía/working; correlación exacta, revocación, replay y longitudinal add-only; separar reportado de confirmado | C3 estable, test dos tenants y dos actores; no duplicar productor ni afirmar revisión anchors no probada | AG1-12 para resultado operativo confirmado; antes solo reportes |
| 03 | A03 MR01c/B02 MR02 | Feedback, scoring, meta hints, Jaccard, patrones informativos y atención; CORE11 snapshot, refs longitudinales, presupuesto, Croma/JEV y 13 skills, revisión de pesos no inventados | Ranking único, replay con entradas congeladas, autorización y timing; candidato procedural informativo | AG1-16 para contabilidad de aprendizaje operativo |
| 04 | B02 MR03/A14 MR04 | CORE11 retrieval, segmentación, embeddings, narrativa y grafo multicapa acotado: procedencia, relaciones, referencias, revocación, límites y ciclos | Contexto preparado, sin I/O externo costoso en Fast, grafo no motor | AG4 C9 solo donde sea necesario |
| 05 | A14 MR05 | Conocimiento profesional, personas/skins, prompts y memorias privadas/rol/empresa; C10 explícito, consumir definición C9 y roles aprobados | No permiso implícito por persona; dos empresas/actores y cambio de rol; C11 | AG4 C9, AG1 PDP |
| 06 | A17 MR06 + A04 | Emisión C4 desde Slow: origen y evidencia autorizados, target versionado, idempotencia, authority none; representación y estado factual hacia AG5 | Sin herramientas ejecutables, sin ActionService propio; prueba C4→C5 y handoff UI/voz | AG1-04/05/06/07 |
| 07 | MR07 | Consolidación AG2: corregir rojos, reconciliar main, prueba C2/C3/C4/C10/C11, auditoría de mecanismos históricos, handoff | Certificar propio carril y participar en E2E AG1-23, no asumir B11 ni A22 | AG1 recibos, AG4 C9, AG5 superficies |

Nota: para facilitar el paralelismo, MR01 se reparte en entregables 01/02/03 y MR02–MR04 se agrupan por afinidad. AG2 puede conservar su numeración exacta MR01–07 si prefiere; lo obligatorio es no perder contenido ni duplicar trabajo. Revisiones/refine/dispute/supersede de longitudinal requieren scope, anchors, watermark, evidencia fresca, CAS y protección de premisas user_stated; no afirmar cerradas solo por add-only. Si su alcance exige más incrementos, justificar tras arqueología.

## Acuerdos técnicos a concretar dentro de los MT, no campañas adicionales
- C4: AG1 mantiene esquema y admisión; AG2 emite en slow.ts, no toca actions/worker/service/runner. Identidad deriva de sesión/contexto y evidencia revalidada, nunca payload LLM. C5 decide, C6 revisa, C7 ejecuta.
- Recibo: AG1-12 define productor canónico usando claims, BusinessReceiptReader y eventos existentes; identificador estable, causal origin, actor/owner/tenant, capability/SOP/step/revisión, attempt/fence y estados adapter_confirmed, accepted_unconfirmed, no_effect_declared, pending, uncertain. No crear otro bus ni reinterpretar un evento reportado como efecto. AG2-02 interpreta y proyecta C3. AG1-04/06 definen receipt de admisión por separado del efecto.
- Aprendizaje: AG2 posee ranking/feedback/meta hints y derivación informativa/candidato; AG1 posee LearningObserver en el circuito operativo, contabilidad verificada por receipt estable, Pattern Factory y activación. Un mismo receipt no incrementa dos veces un patrón. AG2 no escribe contadores operativos y AG1 no replica FiveMemories. Acordar interfaz antes de AG1-16.
- Hot files: AG1 actions.ts, engine/worker.ts, service.ts, authority/, execution/capability-runner.ts, sop-executor.ts, sop-fence.ts, sop.ts; AG2 cognition/v2/**, context, rag, memory, cognition-v2.ts, policies.ts y feedback informativo. AG1 LearningObserver/orchestrator operativo (no reforzar LLM ejecutor); cambios feedback/scoring.ts previos AG2 pendientes de ratificar. app.ts montaje por reserva; eventos schemas cambios coordinados/aditivos versionados. No dos aliases para un hecho.
- AG3: C1/C8, registry, ejecutores, paquetes, repos hijos y skills VM. AG1 no crea otro registro; AG2 skills informativas no son ejecutores. AG4: C9, bootstrap, organización, roles, agenda; no crear segundo modelo. AG5: chat/voz/Code/Observer/superficies/B10, AG2 posee chat() y selección semántica; AG1 mantiene worker/service y recibos. No retirar V1/Code sin sustituto certificado. Los tres carriles harán su propia arqueología, no se redefine su plan aquí.
- F2 principal disparadores; F4/F9 Supabase RLS y rol efectivo; F5 Observer; F6 ElevenLabs autorizado, compatibilidad Anam/región UE/Fast pendiente; F8 definición de empresa. No tomar decisiones productivas por inferencia.
- Secuencia: AG1-01–03 y AG2-01–05 avanzan en paralelo salvo contratos indicados; AG1-04–07 entregan C4/C5 a AG2-06; AG1-12 entrega procedencia a AG2-02; AG2-02/03 entregan evidencia a AG1-16; AG1-23/AG2-07 certifican interfaz; AG1-24 solo tras cinco carriles y A22. Cuando falte dependencia, avanzar en trabajo independiente; no crear solución provisional.
- No se ejecutan nuevas pruebas ni se modifica código en este documento. No se afirma que todas las funcionalidades históricas estén recuperadas. Ratificación cruzada y revisión founder pendientes.

## Referencias
[AG1 informe](AG1-INFORME-RECONCILIACION.md), [anexo](AG1-ANEXO-A-RAMAS.md), [AG2 informe](https://github.com/uniscrolliabrain-cloud/agente/blob/acbb3b1a5ca50be8b1be2046a00dc6277d2be776/docs/plano/informes/COORDINACION-AG2-20261211.md), [C4/C5/C7](../../04-CONTRATOS-COMPARTIDOS.md), [B01](https://github.com/uniscrolliabrain-cloud/agente/tree/328bdf5e82f619a675a2c1df9307f0d2eaac469d).
