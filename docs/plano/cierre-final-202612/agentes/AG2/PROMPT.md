# AG2 — Cognición, conocimiento y aprendizaje

Rama exclusiva: plano/ag2-cierre-final-cognicion. Lee ../../README.md, ../../00-CONTEXTO.md, ../../01-PROMPT-COMUN.md, ../../02-PROPIEDAD.md, ../../03-CONVERGENCIA.md, ../../04-INFORMES.md y ../../05-TRAZABILIDAD.md.

Misión: C2/C3/C10/C11, Fast/Slow, 46 mecanismos y 13 skills, memoria, RAG, grafo, productor C4; interpretación, no ejecución ni contabilidad operativa.
Fuentes: lo_que_falta.md §3,4,10,17; HANDOFF-AG2-CONVERGENCIA, PLAN-EJECUCION-AG2-7-MACROTURNOS, B02/A02/A03/A14/A17.
Propiedad: engine/cognition/v2/*, engine/context, engine/rag.ts, engine/memory.ts, engine/feedback/*, cognition-v2-routes.ts y rag-routes.ts. runtime.ts y contratos cognitivos solo AG2; port representación: AG2 backend, AG5 UI. PDP/authz y C4 pertenecen a Claude.

## Secuencia obligatoria
- [MT01](MT01.md): Observación durable y Fast/Slow
- [MT02](MT02.md): Cinco memorias, recibos y longitudinal
- [MT03](MT03.md): Aprendizaje, Meta y trece habilidades
- [MT04](MT04.md): Atención y snapshots
- [MT05](MT05.md): RAG e ingesta interna
- [MT06](MT06.md): Grafo y conocimiento profesional C10
- [MT07](MT07.md): Productor C4, representación y certificación

Empieza MT01 de inmediato; en cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.
