# Gate 8 — Pruebas adversariales del circuito y handoff de ejecución

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.
Depende de Gates 2–7. Las pruebas deben usar los stores/adaptadores reales de integración, no mocks que oculten las fronteras críticas.

## Propósito

Probar el recorrido completo y las garantías de recuperación. No contar tests por volumen: cubrir fallos entre commits, dispatch, ejecución externa, receipt, proyección y lectura.

## Matriz mínima de escenarios

1. **Identidad:** cada entrada relevante sin identidad rechaza con error tipado y cero escrituras; fallbacks legacy no se invocan por el camino canónico.
2. **Atribución:** conversación → propuesta → decisión → ejecución → receipt → evento → memoria conserva tenant, actor, persona si aplica, causa y correlation ID.
3. **SOP:** Slow propone un SOP publicado con digest actual y huecos explícitos; el Kernel revalida; no hay ejecución por el LLM.
4. **Caída de bus:** persistir evento y matar proceso antes de dispatch; consumidor durable lo recupera.
5. **Caída durante proyección:** matar después de aplicar datos y antes de checkpoint; reintento no duplica ni pierde.
6. **Efecto externo incierto:** timeout/caída después de posible efecto; queda unknown, sin reintento automático.
7. **Memoria cruzada:** otro actor recupera solo lo autorizado, con fuente, autor, fecha y estado epistemológico.
8. **Revocación/olvido:** invalidar proyecciones, caches y resultados de retrieval; replay no resucita datos revocados. Tombstones mínimos compatibles con retención legal.
9. **Delegación:** “Laia pide a Juan que llame mañana” conserva asignado y fecha absoluta con zona horaria resuelta desde la configuración de empresa/usuario; no fijar Atlantic/Canary como literal.
10. **Replay de volumen:** superar varios lotes y reiniciar durante replay; cursor continúa y el resultado es idempotente.
11. **Backup/restauración:** copia externa cifrada, hashes verificados, restauración aislada ensayada y comprobación de que el circuito recupera estado coherente.
12. **Separación de registros:** Code, Gonzo/juego y Elia no comparten datos sin regla de cruce explícita.

## Semántica de éxito

No exigir “exactly once” para toda la cadena. Exigir:
- procesamiento durable al menos una vez;
- proyección idempotente;
- efecto externo con idempotency key del proveedor o reconciliación;
- incertidumbre explícita cuando no se pueda demostrar el resultado.

## Gates 9–12: no confundir cierre interno con productización

Gates 9–12 son extensiones de seguridad, canales, dinero/legal y operación. Se ejecutan según capacidades y modelo de negocio realmente activados. No deben bloquear el cierre interno por funcionalidades comerciales que no se vayan a lanzar ni provocar un rediseño de multi-tenancy por defecto.

## Handoff

El encargo operativo completo está en `docs/campana/HANDOFF-FREEBUF-EJECUCION-CIRCUITO.md`. Freebuf debe empezar por reproducir inventarios y pruebas; no implementar directamente la lista de deseos de los documentos.

## Criterio de cierre

El circuito sobrevive a fallos en sus fronteras, conserva causa y permisos, distingue efecto de aceptación, recupera memoria autorizada y no duplica efectos. Toda prueba no ejecutada se declara NOT RUN.
