# Audit de capacidades para Claude — Muse

2026-12-28. Auditoría independiente de Muse sobre `uniscrolliabrain-cloud/agente`, main `252f7fd`. Solo lectura de texto, sin ejecutar código ni tests (NOT RUN), flags de producción no verificadas. Documentos completos en esta carpeta: `COHERENCIA-TRANSVERSAL-AUDITORIA-MUSE.md`, `AUDITORIA-MUSE-TESTS.md`, `AUDITORIA-MUSE-SOPS-EJECUCION.md`, `AUDITORIA-MUSE-PRESENTACION.md`, `AUDITORIA-MUSE-OBSERVABILIDAD-CONECTORES.md`. Este documento es el resumen accionable para Claude.

## Veredicto

Parcialmente coherente. Las piezas difíciles existen y son buenas: puerta del kernel fail-closed, Event Bus durable con orden e idempotencia gobernada, claim de ejecución con fence CAS, outcome honesto (incertidumbre nunca retry-safe), memoria Cognition V2 bien tipada, conectores con timeout y outcome desconocido, portal de fichas sólido. El circuito completo conversación → propuesta → autorización → ejecución → receipt de efecto → evento consumido → memoria profesional → recuperación por otro actor **no está cerrado**. No falta arquitectura nueva: falta conectar lo existente, en orden.

## Las cinco interrupciones del circuito

1. **Slow solo propone capabilities, no SOPs.** El catálogo se filtra a `kind==="capability"` en `app.ts:603-613` antes de la puerta. Hay 104 SOPs definidos en `clientes/agntia/sops/` (9 áreas) que la inteligencia no puede proponer conversando; arrancan por humano, cron o email.
2. **Aprobación humana siempre e no informada.** Toda propuesta de Slow exige aprobación (`gate.ts` ~196) y la bandeja no expone el input (`payloadAvailable:false`).
3. **Receipt de aceptación, no de efecto.** La puerta devuelve `decisionId` al encolar. El claim guarda receipt estructurado, pero no hay receipt de efecto confirmado ligado a la decisión que alimente memoria. En memoria V2 el efecto nace `effectConfirmation:"not_established"`.
4. **Consumidores del bus sin checkpoint ni replay.** Casi todos son dispatch en vivo (`subscriber.ts:108-135`, "This is dispatch, not durable acknowledgement"); solo notificaciones cierra con cursor+replay. Caída tras append = consumo perdido en silencio.
5. **Tres memorias paralelas sin puente completo.** `MemoryService`, Cognition V2 `FiveMemories` y `professional-memories` (+ cuarta: Elia en `private-memories`). Qué recuerda un actor depende del camino de chat. `remember_fact` promete "lo recordarán todos los agentes" y escribe en V2, que los otros caminos no leen. Experiencia entre actores: solo Laia, solo resúmenes.

## Riesgo primero: identidad que se inventa

La ausencia de identidad degrada a identidad inventada en vez de fallar cerrado: fallback `tenantId="default"` en múltiples rutas, `personaId="agntia-laia"` por defecto (también en dossier), actor operativo = owner, Agntia Code con `tenantId:"code"`/`owner:"founder"` hardcodeados, correo monotenant por configuración. Cerrar: fallar cerrado sin identidad, sin defaults.

## Slow: prompt y memoria (de lo mejor del repo)

Prompt de oficio, no de personaje (`prompts.ts:342` `renderCognitiveSkillPrompt`): catálogo de skills congelado con digest verificado, criterio de parada, "devuelve solo candidato con fuentes o di unknown", "no ejecutes, no autorices", petición como JSON no confiable, presupuesto 16.000 bytes. Salida contrato: deliberación con ≤3 propuestas, evidencia no autorizada = `FABRICATED_EVIDENCE`. Memoria `FiveMemories` (`memory.ts`): cinco kinds, evidencia mismo tenant, visibilidad privada por actor, revocación en cascada, hipótesis no promovidas a hecho. Problema: recuerda en una memoria que los demás caminos no leen.

## RAG, embeddings, Gemini

No hay prompt de Gemini: embeddings sin instrucción ni `taskType` (no distingue documento de pregunta). `gemini-embedding-001`, 768 dimensiones, texto crudo ≤10.000 caracteres, vectores firmados `modelo@dimensiones`, modelos retirados sustituidos solos. Fallo = `null` silencioso y degradación a palabras sin avisar. RAG (`rag.ts`, 679 líneas): troceo por encabezados, registro de fuentes upload/Drive con revisión, híbrido 0,7 coseno + 0,3 BM25, suelo 0,62, vectores JSON casteados a pgvector sin columna nativa. Documentos tienen significado vectorial; la experiencia de los agentes no usa embeddings.

## SOPs: suficientes en catálogo, no en circuito

104 SOPs con instrucción completa, criterios, prohibiciones y FALTA_DATO. Patrón redactar → revisar → propuesta. Sobran para la etapa actual. Faltan: que Slow pueda proponerlos, salidas que no esperen siempre al fundador (`prepare_email`/`prepare_event`), verificar cuántos están sembrados/publicados en strict (no publicado = legacy sin claim, reinicio tras efecto puede duplicar paso), y unificar aprobación v1 (por paso) vs v2 (rechazada en puerta).

## Tests

762 archivos, ~2.850 bloques, suite viva y seria en piezas (replay durable, aislamiento tenant, examen de memoria en un camino). Punto ciego: el circuito transversal. Ningún test simula caída entre commit y consumo, receipt de efecto ligado a decisión, memoria cruzada entre sistemas, fallback tenant en consumidores, ni reconciliación de alarma tras reinicio (probada como aviso, no recuperación). Por eso los huecos viven con la suite en verde.

## Presentación

Tres Presenters, tres semánticas (kernel rol+confidence, transversal con cadena de evidencia, LivePresenter revocable). Dossier entra por presupuesto y regex de palabras gatillo, no relevancia; frescura no mostrada al modelo. Launcher 35 apps con superficie demo declarada. Vistas con fuente y vacío honesto.

## Observabilidad, recuperación, migraciones, conectores

CorrelationId solo nace en HTTP; workers/bus sin traza. Métricas volátiles, 32 emisiones, sin métrica de atraso de consumidores ni outcome desconocido. Alertas solo al log. Backup en el mismo disco que el dato, manifiesto sin hashes, sin copia fuera de la máquina ni restore periódico verificado. Sin migraciones versionadas: DDL idempotente al arrancar sobre `records` jsonb, fallos de pgvector tragados. Conectores por encima de la media; outcome desconocido bien clasificado pero sin reconciliador que pregunte al proveedor. Personajes del mundo sin memoria durable en servidor: identidad puesta por el cliente. Formación no existe como capacidad del runtime.

## Orden de cierre propuesto (cada paso con test que pueda fallar)

1. Identidad fail-closed: eliminar fallbacks `default`/Laia/owner/code/founder.
2. Bandeja informada: enseñar input exacto que se aprueba.
3. Receipt de efecto ligado a decisión, proyectado a memoria.
4. Checkpoint+replay para consumidores del bus, patrón notificaciones.
5. Puente de memorias: una escritura, proyecciones de lectura; experiencia entre actores no solo Laia.
6. Decisión de diseño: Slow propone SOPs o capabilities como único camino declarado.
7. Tests de caída del circuito completo (cinco escenarios end-to-end).
8. Backup fuera de la máquina con hashes y restore verificado periódico.

## Falsos positivos descartados

Slow no ejecuta sin humano. El correo entrante no dispara respuesta automática. La persona no es actor con autoridad (`PERSONA_IS_NOT_AN_ACTOR`). El portal de fichas no filtra notas ni autor. Los documentos `COHERENCIA-TRANSVERSAL.md` y `COHERENCIA-TRANSVERSAL-AUDITORIA-2.md` citados en el encargo no existen en el clon auditado (NOT FOUND).
