# Gate 7 — Bus durable: inventariar y cerrar huecos reales

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.
**Prioridad de dependencia:** preparar la base durable antes de conectar receipts del Gate 5 y proyecciones de memoria del Gate 6.

## Diagnóstico corregido

La primera lectura vio dispatch en vivo sin ACK en el subscriber genérico y extrapoló el hueco a todo el sistema. Eso es demasiado amplio. En la rama hay infraestructura durable real: `DurableEventSink`, `DurableProjector`, `CognitiveProjector`, `ReceiptMemoryProjector`, cursores/leases y mecanismos de replay en rutas concretas. Su existencia no demuestra que todos los consumidores estén montados, pero tampoco permite afirmar que todos carezcan de checkpoint.

El trabajo no es “crear bus durable entero” desde cero. Es descubrir qué patrón durable existe, dónde se instancia, qué workers lo ejecutan, qué consumidores siguen en dispatch volátil y qué garantías tienen los emisores.

## Inventario obligatorio

Crear una matriz por consumidor/emisor con:
- nombre, evento(s), tenant/scope y propietario;
- publisher y transacción/outbox;
- sink/almacenamiento y clave de idempotencia;
- subscriber/worker real y bootstrap/montaje;
- cursor/lease/inbox/checkpoint y momento exacto del ACK;
- retry/backoff/dead-letter/replay y límites por lote;
- comportamiento ante duplicado, orden y evento revocado;
- métricas de lag, edad del evento más antiguo y fallos;
- tests de caída existentes y faltantes.

Clasificar cada fila: **implementado**, **instanciado**, **montado en runtime**, **probado**. No usar esos estados como sinónimos.

## Contrato mínimo

1. Dispatch en vivo puede acelerar; no puede ser el único mecanismo para un consumidor que promete procesamiento durable.
2. El ACK/checkpoint se confirma después de procesar o de registrar durablemente el trabajo derivado. Nunca antes.
3. Replay paginado continúa hasta agotar o informa cursor/estado pendiente de forma explícita. No asumir que una llamada recupera todo.
4. La idempotencia se define por semántica del evento/efecto. Añadir publication key a emisores que puedan repetirse y que carezcan de protección equivalente; no imponer una clave mecánica a eventos cuyo contrato ya garantiza unicidad.
5. La entrega puede ser al menos una vez. “Exactly once” solo puede afirmarse para una frontera concreta demostrada; los efectos externos requieren idempotency key del proveedor o reconciliación.
6. Orden por tenant/causa se documenta donde sea requisito. No bloquear todos los eventos globalmente por una suposición.
7. Retención y tombstones: detectar huecos cuando sea necesario sin retener payload personal contra política de borrado. Tombstone mínimo, no copia del evento purgado.
8. Métricas por consumidor: backlog, lag, edad del más antiguo, reintentos, dead-letter y último checkpoint. Alertas externas para workers críticos.

## Fases

**7A — Mapa y prueba del patrón existente**
- localizar todas las instancias de sink/projector, workers/ticks, subscribers genéricos, emitters y tablas;
- probar al menos un proyector durable de cada familia y un consumidor volátil;
- identificar si el gap es de implementación, montaje, scheduling, ACK, replay o test.

**7B — Completar los huecos demostrados**
- recablear consumidores kernel/cognitivo solo si no usan ya un proyector durable equivalente;
- cerrar replay multipágina sin perder cursor ni ocultar errores;
- aplicar idempotencia a emisores con riesgo real de duplicado;
- añadir tombstone/lag únicamente donde el contrato de retención y recuperación lo requiera.

## Puertas de aceptación

- Caída entre persistencia del evento y dispatch: consumidor durable recupera el trabajo.
- Caída durante proyección: reintento no duplica ni salta el evento.
- Más de un lote de eventos: replay continúa o informa claramente lo pendiente.
- Duplicado del mismo evento: efecto de proyección idempotente.
- Evento purgado/revocado: no resucita en memoria ni expone payload borrado.
- Las métricas demuestran el último checkpoint y el lag por consumidor.
- La matriz no contiene consumidores críticos sin propietario ni estrategia de recuperación.

## No hacer

No duplicar `DurableProjector`, inbox, cursor, lease, outbox ni event store; no migrar el almacén; no prometer exactly-once global; no cambiar retención sin revisión de privacidad/legal; no marcar como desconectado un consumidor sin comprobar su montaje real.

**Cierre:** todos los consumidores que requieren durabilidad tienen una ruta de recuperación probada; los demás están declarados explícitamente como best-effort.
