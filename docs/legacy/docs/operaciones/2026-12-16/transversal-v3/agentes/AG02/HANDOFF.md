# AG02 — Traspaso definitivo a Claude Code / Codex
Fecha: 2026-12-16. Orden del fundador: finalizar la campaña en otro entorno; preservar todo el trabajo y hallazgos. No se certifica el código.

## Recuperación exacta
Base de comparación: 3f3880b381d6691ae5064bdc99b652ffc6ce2c83.
Rama campaign/transversal-v3/ag02, HEAD 048d711afd250e225dff43eb7032e2255991db46.
Comparación GitHub: 13 commits por delante, cero por detrás en el momento de la inspección; siete archivos añadidos, ninguno existente modificado. No hacer cherry-pick de todos los commits individuales además de integrar el estado final. Preferir recuperar las rutas autorizadas desde el HEAD fijado, revisar diff y ejecutar pruebas. La rama base ha de conservar sus contratos.
- apps/server/src/engine/transversal/intent/index.ts (136 líneas)
- tests/transversal/ag02/corpus.ts (62 frases)
- tests/transversal/ag02/intent.test.ts (64 casos contando corpus, cancelación y extracción)
- tests/transversal/ag02/jev.test.ts (7 casos)
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG02/{MT1.md,MT2.md,CONTRACT-REQUEST.md}
Commits propios confirmados: 625c50b8 esqueleto; 2c7eacc7 corpus; b2f9719d pruebas; 0136cc9c informe MT1; 3d2b1a14 léxico; 5ccdd67b import; ee9561b7 activar pruebas; 77f32a62 vocativo y normalización; e60afff1 frontera JEV; a5a7aa35 solicitud contrato; 1a02a58f pruebas JEV; 048d711a destinatarios ambiguos. Existe además un commit documental MT2 no atribuido en esta lista; recuperar mediante git log, no inventar SHA.
Comandos orientativos desde checkout autenticado:
    git fetch origin campaign/transversal-v3/ag02
    git diff --stat 3f3880b381d6691ae5064bdc99b652ffc6ce2c83 048d711afd250e225dff43eb7032e2255991db46
    git log --oneline 3f3880b381d6691ae5064bdc99b652ffc6ce2c83..048d711afd250e225dff43eb7032e2255991db46
    git restore --source=048d711afd250e225dff43eb7032e2255991db46 -- apps/server/src/engine/transversal/intent tests/transversal/ag02
Ejecutar en rama de integración, no main directamente. No he realizado merge ni despliegue.

## Qué se ha implementado
IntentClassifier del puerto congelado, createIntentClassifier(jev?) y singleton intentClassifier sin red. Seis clases none/transfer/return/errand/human_contact/status, léxico español anclado, normalización NFD, mayúsculas/tildes, offsets UTF-16 originales, escape regex, eliminación de vocativo, digest SHA256, autoridad none, extracción de encargo, rechazo conservador de múltiples menciones o ausencia de destino. JEV opcional por inyección; solo nombre aislado o verbo incompleto, timeout 1200 ms, AbortSignal, validación de clase/confianza y fallback none. No existe transporte real en AG02; el adaptador solo acepta respuesta none actualmente, no resuelve ambigüedad positiva. No confundir interfaz con integración.
Ejemplos objetivo: LAIA, pásame con Marcos; vuelve con LAIA; dile a Ana que prepare la campaña; avisa a Juan; cómo va lo de Ana. Fast no decide ni ejecuta.

## Arqueología y reutilización real
- packages/domain/src/transversal.ts: conversationalIntentSchema, conversationalIntentKindSchema, targetMentionSchema, TRANSVERSAL_LATENCY_BUDGET_MS (lexicon 15 ms, jev 1200 ms, connecting 1500 ms).
- apps/server/src/engine/transversal/ports.ts: IntentClassifier, InterlocutorDirectory, TransversalOrchestrator. Puerto recibe identidad autenticada, texto, current, names, signal.
- apps/server/src/engine/cognition/v2/jev-classifier.ts: JevEgressGate, JevEgressGrant, jevTargetSchema, TypesafeJevClassifier, OpenRouterJevClassifier, openRouterJevFromEnvironment. El transporte existente es POST de decisiones choice, pero las preguntas son familias y polos de tarjetas; gate/grant restringen ontologyId agntiapro.cards y version 1.0.0. Incluye autorización, minimización, reserva cuota, revisión vigente, digest, validación probabilidades, recibo y contabilidad. No reutilizar autorización de tarjetas para enviar otro tipo de dato. Extraer/generalizar transporte y finalidad explícitamente durante integración, no inventar evidencia ni duplicar motor. En slow.ts SemanticEvaluationContext también restringido a esa ontología y evidencia SlowInput.
- Diagnóstico de campaña (base main 410be41a, no reauditado íntegramente por AG02): runtime.ts 272–363 valida perfil y compone Fast; 376–393 revalida durante stream; 450 tools: []; useChat.ts 89/151 selector manual; 161–190 consumo eventos; human-turns.ts 161/196 filtra persona_id/persona_digest (preservar); PersonaRegistry list/get registry.ts 147–153; conversation.routed registrado en schemas.ts:820, types.ts:97, sin productor según diagnóstico; AuthorityPort y operationTargetSchema existentes; HandoffService legado; delivery-recovery.ts y notifications-stream.ts recuperables. No sustituir kernel, runtime, bus ni RAG.
- AG11 inspeccionado directamente en campaign/transversal-v3/ag11, apps/server/src/engine/transversal/orchestrator/index.ts: existe createTransversalOrchestrator, llama a directory.list, classifier, resolve, authority, threads.apply, bridge.build, presenter. Reutilizable, no asumir que está cableado.
## Defectos cruzados observados en AG11
1. Pasa únicamente displayName a AG02, pierde alias/roles; 'la publicista' no funcionará salvo coincidencia de displayName. Resolver contrato de nombres autorizados sin datos ajenos al tenant.
2. Usa intent.mentions[0] y retorna finish inmediatamente para none, incluso confianza baja. No hay aclaración efectiva para múltiples destinos, JEV ambiguo ni destino desconocido descartado por AG02. Debe haber ruta explícita de aclaración/denegación; no elegir primero.
3. Return sin mención cae a LAIA fija; no equivale a volver al interlocutor anterior. Consultar historial y semántica real.
4. Status consulta encargos y entregas pero descarta resultados; no llega estado a Fast.
5. Canal humano envía texto fijo 'Solicitud de conversación'; pierde contenido de 'avisa/escribe a X'. Contacto human_contact con persona digital se descarta; distinguir intención y resolución autorizada.
6. Presentaciones se acumulan en array y devuelven al finalizar: comprobar streaming real del evento connecting antes de connected, no simular tiempos.
7. Encargo propone bridge:null: verificar continuidad del contexto aprobado. No se ha certificado la autorización interna de AG08.
8. Si apply funciona y bridge falla, posible estado cambiado con presentación denied. Reconciliar recibo y estado, no confundir efecto confirmado con fallo de contexto.
Estos son hallazgos estáticos del archivo leído, no pruebas E2E.

## Defectos propios pendientes (prioridad)
- Menciones globales no restringidas a posición sintáctica destino: 'pásame con alguien que conoce a Marcos' puede seleccionar Marcos indebidamente; 'pásame con Marcos mañana no' y negaciones/condicionales postpuestos necesitan rechazo. Un comando de transferencia debe capturar exactamente el segmento destino y validar contra directorio; no sustituir desconocido por nombre incidental.
- Errand usa lastIndexOf(errandText) y truncado a 2000, susceptible a repeticiones y a destinos dentro de instrucciones; conservar offsets del grupo capturado, no buscar por texto. No truncar encargos silenciosamente; rechazar/clarificar.
- Return explícito desconocido sin mención puede activar fallback LAIA; diferenciar return sin destino vs destino no encontrado.
- 'Por favor, LAIA, pásame...' no elimina vocativo después de cortesía. Mejor parser de prefijos y pruebas.
- Corpus y patrón status demasiado general; no confundir 'cómo va el tiempo' con consulta de encargo. 'Vuelve a intentarlo' no es cambio de interlocutor.
- Comando indirecto 'que Ana...' puede ser pregunta o fragmento; ampliar negativos.
- NFD por punto de código y alias que se solapan: probar Unicode combinado, ñ, límites de palabra, nombres repetidos, alias, espacios y offsets. Acotar longitud de texto y cardinalidad de nombres, evitar costes de regex por alias y truncado de menciones antes de decidir.
- JEV solo prueba nombre desnudo/verbo incompleto, no cubre toda ambigüedad; aceptar una clasificación útil únicamente con evidencia de destino/instrucción y sin otorgar autoridad. Adaptar gate real, cuota, revocación, minimización, timeout y contabilidad; no enviar raw text sin permiso. Revisar carrera de abort previo y rechazo de promesa deadline no consumida.
- El literal de identidad de pruebas es un cast parcial, no prueba autenticación, aislamiento o revocación. AG01/AG03 deben comprobarlo.
- No hay benchmark ejecutado. Medir camino normal <15 ms y connecting <1500 ms con directorio real; JEV <=1200 ms. No añadir llamada LLM por turno normal.
- MT3 incompleto; MT4 WIRING.md, cableado.patch y FINAL.md no creados en carril. Este documento los sustituye como traspaso, no como certificación.

## Validación honesta
71 casos escritos (62 corpus + 2 contrato + 7 JEV); TODOS NOT_RUN. Typecheck, ownership y contrato compartido NOT_RUN. Conector GitHub permitió commits pero no ejecutar checkout del monorepo. Fundador autorizó omitir controles no ejecutables; no equivale a PASS. Comparación de rutas en GitHub confirma alcance de archivos, no ejecución del script.
Ejecutar:
    node scripts/transversal/check-ownership.mjs AG02
    npx tsx --import ./tests/setup.ts --test "tests/transversal/ag02/*.test.ts"
    npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts
    pnpm typecheck
En rama integración usar control de ownership de todos los carriles adecuado, no ejecutar checker AG02 contra cambios de otros agentes y declarar fallo artificial.
Añadir tests regresión anteriores, latencia, cancelación y egress real con dobles, luego E2E reales. No fabricar PASS.

## Orden de cierre propuesto
1. Inventariar HEAD y diffs de los 12 carriles y recuperar código sin duplicación; conservar contratos salvo correcciones explícitas de integración.
2. Corregir AG02 parser y contrato de alias/aclaración con AG01/AG11; ejecutar pruebas.
3. Adaptar JEV existente a choice conversacional gobernado o mantener desactivado declaradamente mientras no haya autorización real.
4. Componer AG11 con puertos reales, cablear runtime Cognition V2 antes de composición Fast bajo TRANSVERSAL_V3=1 y TRANSVERSAL_V3_TENANTS, nunca desde Fast. Mantener perfil, tarjetas RAG, contexto y continuidad autorizados; no crear agentes residentes.
5. Emitir eventos AG-UI reales al chat y persistir recibos; verificar LAIA → Marcos → Ana → LAIA, encargo concurrente, humano offline, status, denegación, tenant cruzado, cancelación y replay.
6. Ejecutar AG12 E2E y sonda en tenant founder; demostrar cambio real del interlocutor y system prompt/RAG correcto, no solo etiqueta o CI verde.
No he inspeccionado exhaustivamente las otras diez ramas ni campañas R3/DOGFOODING; los hallazgos sobre ellas se limitan al diagnóstico documental. No afirmar arqueología exhaustiva.
