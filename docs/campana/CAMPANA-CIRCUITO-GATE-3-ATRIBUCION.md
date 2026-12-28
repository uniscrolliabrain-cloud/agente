# Gate 3 — Atribución completa

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Depende del Gate 2: sin identidad cierta, atribuir es etiquetar mentiras.

## Diagnóstico

La atribución se pierde en el centro del circuito:

- `OperationProposal` (`packages/domain/src/operation-proposal.ts:40-70`): proposer es slow/human/system, sin `personaId` ni `conversationId`. Cuando Laia propone algo en una conversación, la propuesta que llega a la puerta ya no sabe que fue Laia ni dónde se habló.
- `remember()` sin rol (`memory.ts:381-405`): id `mem-<hash texto>`, el mismo texto dicho por dos actores colapsa en un recuerdo con una sola atribución. Quién lo dijo se pierde por diseño.
- `entity.updated` sin antes/después: se sabe que algo cambió y qué campos, no quién lo cambió desde qué valor. Histórico irrecuperable.
- `correlationId` solo en HTTP: fuera de la petición, el hilo se corta; eventos, receipts y memoria no comparten identificador de causa.
- Escenario A de la auditoría: "Laia pide a Juan que llame mañana" es PARTIAL porque Juan no existe en el contrato de propuesta y "mañana" no tiene representación. La delegación entre actores no cabe en el tipo.

Consecuencia: aunque el Gate 5 cree receipt de efecto, sin atribución el receipt probaría que algo pasó, no quién lo causó ni en qué conversación. Y la memoria del Gate 6 no podría responder "¿quién me dijo esto?".

## Contrato

1. **Causa en todo.** Todo objeto del circuito (propuesta, decisión, ejecución, receipt, evento, memoria) lleva `cause: { tenantId, actorId, personaId?, conversationId?, correlationId, causedBy? }`. `causedBy` enlaza con la causa anterior: la cadena conversación → propuesta → decisión → efecto es navegable.
2. **Propuesta con delegación.** `OperationProposal` gana `personaId`, `conversationId` y `assigneePersonaId?` + `dueAt?` con zona horaria: "Laia pide a Juan que llame mañana" cabe en el tipo, con mañana como instante, no como texto.
3. **Memoria con autor.** `remember()` exige rol/actor; el id incluye actor: mismo texto, dos autores, dos recuerdos enlazados, no uno colapsado.
4. **Entidad con historia.** `entity.updated` lleva actor y valores antes/después de los campos cambiados; emit dentro de la misma transacción que el cambio (outbox), no después.
5. **CorrelationId de punta a punta.** Nace en la entrada (Gate 2) y viaja por bus, gate, worker y memoria. Un solo hilo para reconstruir cualquier historia.

## Patchset simulado

- `packages/domain`: tipo `Cause` compartido; `OperationProposal` extendido; migración de propuestas en vuelo con causa parcial marcada, no inventada.
- Gate y worker: propagar causa sin tocarla; prohibido reescribir actor en tránsito.
- `memory.ts`: firma con actor obligatoria; reindexado de recuerdos colapsados marcados `attribution: unknown` donde no se pueda recuperar, honesto, no fabricado.
- `business/graph.ts`: antes/después + outbox transaccional.
- Presentación: bandeja y dossier muestran quién propuso, en qué conversación, para quién y para cuándo.

## Puertas que pueden fallar

- Test escenario A completo: Laia propone, Juan es asignado con `dueAt` mañana 09:00 Atlantic/Canary, la propuesta en bandeja lo muestra todo sin abrir la conversación.
- Test: mismo texto recordado por Laia y por Juan = dos recuerdos, cada uno con su autor.
- Test: matar el proceso entre commit de entidad y emit; al volver, el evento existe (outbox) o el cambio no existe. Nunca cambio sin evento.
- Test: reconstruir la cadena entera de una operación solo con `correlationId`.

## Riesgos si se hace mal

- Causa opcional "por compatibilidad" = atribución que falta justo cuando importa. Obligatoria o no sirve; lo viejo se marca desconocido, no se rellena.
- Antes/después sin límite de tamaño infla el bus: valores truncados con hash del completo y referencia al registro.

## Criterio de cierre del gate

Toda propuesta, evento y recuerdo responde quién, dónde, para quién y por qué causa; escenario A pasa entero; ningún colapso de autoría.

Siguiente: Gate 4, Slow propone SOPs.
