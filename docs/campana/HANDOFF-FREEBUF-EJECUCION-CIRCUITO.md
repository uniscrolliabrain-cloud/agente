# HANDOFF PARA FREEBUF — ejecución de “Cerrar el circuito”

**Repositorio:** `uniscrolliabrain-cloud/agente`  
**Documentación fuente:** `docs/campana/` en rama `Muse`  
**Rol:** Freebuf ejecuta y verifica. Muse documenta. Alfonso decide alcance y autoriza cambios sensibles.  
**Estado:** handoff preparado; no se ha modificado código ni desplegado nada.

## Misión

Cerrar el circuito operativo real de AgntiaPro usando el código existente como primera opción:

`entrada → identidad → causa/atribución → propuesta SOP/capability → decisión Kernel → Runtime → receipt de efecto → evento durable → proyección de memoria → recuperación autorizada`.

No se trata de reescribir arquitectura, crear otro bus, otra memoria o un segundo runtime. Se trata de identificar qué existe, qué está montado, qué se ejecuta y qué está probado; después completar exclusivamente los huecos demostrados.

## Invariantes que no puedes romper

1. **Slow propone; Kernel dispone/autoriza; Runtime ejecuta; Fast comunica.**
2. Personas/agentes/avatares no adquieren herramientas, credenciales, permisos, runtime propio ni autoridad de escritura por el hecho de ser personajes.
3. No confundir propuesta, aprobación, intento de ejecución, aceptación, efecto externo, consumo de evento y proyección de memoria.
4. Un receipt de aceptación nunca se presenta como receipt de efecto.
5. Confirmed exige evidencia positiva; timeout/caída produce unknown. No reintentar unknown sin idempotencia o reconciliación.
6. No prometer exactly-once global. Usar procesamiento durable al menos una vez, proyecciones idempotentes y protección/reconciliación por efecto.
7. No convertir hipótesis/reported/unknown en verified. No mejorar el nivel epistemológico de históricos sin evidencia.
8. No mezclar memoria privada, profesional, empresa, Elia, Agntia Code y Gonzo/juego. Cruce solo autorizado por política.
9. No eliminar fallbacks, rutas legacy, stores, datos, eventos ni contratos. Primero hacer el camino antiguo inalcanzable y demostrarlo; la retirada requiere autorización posterior.
10. No cambiar main, no desplegar y no hacer migraciones destructivas.

## Rama y flujo de trabajo

- Lee el HEAD actual de `Muse` antes de empezar. La documentación puede recibir correcciones.
- Crea una rama de ejecución separada desde ese HEAD (por ejemplo `work/cerrar-circuito`) y conserva `Muse` como fuente documental.
- No hagas commits de implementación en `main` ni despliegues.
- Un gate por vez. Antes de pasar al siguiente, entrega a Alfonso diff, pruebas ejecutadas, NOT RUN, riesgos y rollback.
- Si no puedes crear una rama o no tienes permisos, detente y entrega patchset; no cambies de rama silenciosamente.

## Orden de ejecución obligatorio

### Fase 0 — Reproducir la realidad

- Lee los 12 gates, la regla no-perder y este handoff.
- Inspecciona HEAD y estado del árbol.
- Repite auditoría sobre el código del commit real; no reutilices números de línea antiguos.
- Prepara matriz por capacidad: `exists / instantiated / wired / runtime-mounted / tested`.
- Enumera emisores, consumidores, workers/ticks, stores, adaptadores, rutas de entrada, fallbacks y pruebas.
- Señala contradicciones entre docs y código. No implementes hasta tener mapa verificable.

### Fase 1 — Gate 2: identidad

- Un solo camino de resolución por entrada: chat, correo, webhook, cron, voz, Code y cualquier otra entrada activa.
- Tenant, actor, persona, rol y owner son distintos.
- Sin identidad resuelta: error tipado o bandeja explícita de no resueltos; cero ejecución/escritura.
- No borres fallbacks legacy. Recablea camino canónico y añade tests que demuestren que no son alcanzables. Registros históricos ambiguos se inventarían; no reasignar ni borrar.
- Rotación de secretos expuestos: no hacerla sin aprobación de Alfonso y plan de impacto.

### Fase 2 — Gate 3: causa y atribución

- Mantén una cadena navegable desde la entrada hasta la memoria: tenant, actor, persona si aplica, conversación, correlation/cause, proposer, approver, executor y destinatario/asignado.
- No inventes autoría de históricos; marca unknown.
- Delegación/fecha: almacenar instante absoluto y zona horaria IANA resuelta desde perfil/empresa/configuración. No fijar una zona como literal universal.
- Cambios de entidad: comprobar si existe outbox/transacción equivalente antes de añadir otro. No emitir evento fuera de transacción si deja cambios sin evento.

### Fase 3 — Gate 7A: bus durable ANTES de receipts y memoria

- Inspecciona `DurableEventSink`, `DurableProjector`, `CognitiveProjector`, `ReceiptMemoryProjector`, cursores, leases, inbox, replay y subscribers genéricos.
- Comprueba instanciación y montaje en runtime, no solo definición.
- Matriz por consumidor: publisher, transacción/outbox, sink, subscriber/worker, ACK/checkpoint, replay, idempotencia, dead-letter, lag, tests.
- No crees un segundo bus/proyector/cursor. Solo recablea consumidores críticos que se demuestren volátiles o sin recuperación.
- Replay multipágina y purga/tombstone deben respetar retención/privacidad.

### Fase 4 — Gate 4: Slow propone SOPs

- El catálogo tipado ya conoce SOP/capability: no crees otro catálogo.
- Slow recibe referencias/versiones/digests correctos, no SOP convertido en capability.
- Selección determinista por área/intent; no cargar el catálogo entero.
- Propuesta contiene pasos existentes, datos disponibles, FALTA_DATO, evidencia y salida esperada.
- Kernel revalida publicación, digest, permisos, precondiciones y riesgo en el momento de aprobar.
- Mantén política humana actual. No introduzcas autoaprobación por riesgo en este gate. Fast no ejecuta.

### Fase 5 — Gate 5: receipt de efecto

- Mapea receipts/outcomes reales por ejecutor y reutiliza los existentes.
- Separar acceptance receipt y effect receipt. El receipt de consumo/proyección es una tercera frontera distinta.
- Confirmed solo con evidencia positiva; timeout = unknown.
- Publicar receipts por el sink durable del Gate 7.
- No reintentar unknown a ciegas; no crear reconciliador universal si exige rediseño.
- La conversación responde desde receipt/evidencia, no desde recuerdo generativo.

### Fase 6 — Gate 7B y Gate 6: completar bus y memoria

- Completa los huecos de bus descubiertos y vuelve a probar caídas.
- Mapea MemoryService, FiveMemories, professional-memories y registros separados (Elia, Code, Gonzo/juego): writer, store, reader, retrieval, embeddings, scope, revocación y tests.
- La fuente probatoria del hecho es evento/receipt durable; memorias son proyecciones tipadas.
- No fusiones almacenes ni crees memoria global. No copies todo a todos.
- La promesa de remember_fact debe coincidir con el scope real.
- RAG/embeddings degradados deben señalizar baja confianza; embeddings nunca autorizan lectura.
- Revocación/olvido invalida proyecciones, caches y replay sin incumplir retención legal.

### Fase 7 — Gate 8: integración adversarial

Ejecuta escenarios de caída entre cada frontera: persistencia→dispatch, efecto→receipt, proyección→checkpoint, revocación→replay. Usa integración real para stores/proveedores críticos; mocks solo para pruebas unitarias. Prueba backup externo y restauración en entorno aislado. “Exactly once” no se acepta como claim general.

## Gates 9–12: alcance condicionado

- Gate 9: seguridad de la instalación real, secretos, auth, permisos y límites que existan. No crear multi-tenancy comercial por anticipación.
- Gate 10: canales externos que se usen/vayan a vender. No implementar WhatsApp/voz por el simple hecho de que estén en el documento.
- Gate 11: privacidad/legal y dinero conforme a actividad real y jurisdicción; no inventar obligaciones ni dejar de cumplir las aplicables.
- Gate 12: coste, backup, despliegue, workers, observabilidad. La aprobación por riesgo solo se estudia después de Gate 5 + Gate 7 y requiere aprobación expresa de Alfonso.

## Criterios de parada obligatoria

Detente y eleva diagnóstico antes de:
- migrar o fusionar almacenes;
- borrar datos, historial, fallbacks o contratos;
- cambiar política de autorización;
- introducir un nuevo event store, bus, runtime o sistema de memoria;
- cambiar aislamiento/tenant model;
- activar envío, cobro, borrado o llamadas externas;
- modificar datos de producción o secretos.

## Formato de entrega por gate

1. Commit inspeccionado y diff.
2. Archivos/símbolos afectados.
3. Matriz antes/después: existe, montado, probado.
4. Tests ejecutados y resultados reales; NOT RUN explícito.
5. Prueba adversarial/caída y evidencia.
6. Compatibilidad y datos preservados.
7. Riesgos, rollback y observabilidad.
8. Decisión requerida a Alfonso.

**No marques un gate como cerrado porque el código compila.** Debe cumplir contrato, estar montado en runtime y pasar su prueba de frontera.
