# Gate 7 — Bus durable entero

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Regla: el repo no pierde nada, solo gana. Terminar y recablear; intervención grande = diagnóstico para auditoría cruzada.
Depende de Gates 3, 5 y 6: causa, efecto y memoria viajan por el bus.

## Diagnóstico

- Append durable con idempotencia gobernada ya existe: la base es buena.
- Dispatch en vivo sin ack en kernel y cognitivo (`subscriber.ts`: "dispatch, not durable acknowledgement"). Si el proceso cae entre commit y consumo, el evento existe y nadie lo procesó, y nadie lo sabe.
- Checkpoint/replay generalizado hoy a notificaciones (`recoverListener`, cursor) y reacciones, con test. Kernel y cognitivo siguen fuera.
- Replay: cursor en store antes del límite y fallo explícito sin SQL (hoy), pero una sola página de 200 por llamada sin bucle hasta agotar (`bus.ts:407-460`). Recuperación de más de 200 eventos queda incompleta si el consumidor no repite.
- `publicationKey` en 1 de ~73 emisores: idempotencia de publicación casi sin usar; reintentar puede duplicar.
- Purga sin tombstone (`retention.ts`, reglas 7-365 días): borrar eventos no deja marca; un consumidor que vuelve no distingue "no pasó nada" de "pasó y se purgó". Huecos de `seq` indetectables.
- Métricas volátiles, 32 emisiones sin atraso del bus ni outcome: no se ve el atasco hasta que duele.

## Qué termina y qué recablea

Termina: el consumo durable para todos los consumidores, no solo dos.
Recablea: `recoverListener` existente se extiende a kernel y cognitivo; `publicationKey` existente se adopta en los emisores; la purga existente gana tombstone.
Diagnóstico para auditoría cruzada: cambiar el almacén del bus o su modelo de entrega. No hace falta; queda diagnosticado.

## Contrato

1. **Todo consumidor con cursor.** Kernel, cognitivo, notificaciones, reacciones: checkpoint persistido, ack tras procesar, replay desde cursor al arrancar. Dispatch en vivo queda como acelerador, nunca como única vía.
2. **Replay hasta agotar.** Bucle de páginas con cursor hasta vaciar; recuperación completa o error explícito, nunca parcial silenciosa.
3. **PublicationKey en todo emisor.** Cada publicación declara clave de idempotencia ligada a causa (Gate 3); republicar lo mismo no duplica. Emisores sin clave: lista visible que baja a cero, no silencio.
4. **Tombstone en purga.** Purgar deja marca con rango de `seq` y motivo; consumidor que detecta hueco lo declara y pide resincronización, no sigue como si nada.
5. **Atraso visible.** Métrica de atraso por consumidor (eventos sin ack, edad del más viejo) en observabilidad; atasco se ve antes de doler.
6. **Orden y causa.** Replay respeta orden por tenant y cadena de causa; un efecto no se consume antes que su decisión.

## Patchset simulado

- Extender `recoverListener` a consumidores kernel/cognitivo reutilizando el mecanismo de notificaciones.
- `bus.ts`: bucle de replay hasta agotar con cursor; sin cambiar su almacén.
- Emisores: adopción de `publicationKey` por familias, con lista de pendientes visible en CI.
- `retention.ts`: tombstone al purgar; detección de hueco en consumidores.
- Observabilidad: atraso por consumidor sumado a las métricas existentes.

## Puertas que pueden fallar

- Test de caída: commit de evento, matar proceso antes de consumo kernel/cognitivo; al volver, ambos consumen exactamente una vez.
- Test: 1.000 eventos acumulados se recuperan enteros en replay, sin repetir llamada a mano.
- Test: republicar con misma `publicationKey` no crea segundo evento ni segundo efecto.
- Test: purgar un rango y volver con cursor anterior → hueco detectado y declarado, no salto silencioso.

## Riesgos si se hace mal

- Ack antes de procesar = pérdida con buena conciencia. Ack solo tras efecto o registro durable del consumo.
- Replay sin idempotencia en consumidores = efectos duplicados al recuperar. Cursor + publicationKey + claim van juntos o no van.

## Criterio de cierre del gate

Ningún evento confirmado se pierde ni se duplica por caída; recuperación completa tras parada larga; purga detectable; atasco visible.

Siguiente: Gate 8, pruebas de caída del circuito completo y encargo final.
