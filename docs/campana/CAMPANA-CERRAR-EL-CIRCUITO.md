# Campaña simulada: cerrar el circuito entero

Fecha: 2026-12-28. Autora: Muse, con permiso de Alfonso solo hoy, en rama `Muse`.
Estado: simulación. Nada construido. Cada gate: diagnóstico con evidencia, patchset simulado, contrato, puertas que pueden fallar, riesgos.
Base: auditoría de coherencia transversal 2026-12-28 (mañana, main `252f7fd`), reauditoría noche (main `88526b2`), auditoría profunda de commits del día.

## El problema en una frase

El circuito conversación → propuesta → autorización → ejecución → receipt de efecto → evento consumido → memoria → recuperación por otro actor está interrumpido en el centro, no en los bordes. Hoy se cerraron bordes reales (aprobar viendo, CAS en grafo, checkpoint en dos consumidores, tope diario). El centro sigue abierto en cuatro cortes:

1. **Identidad inventada**: ausencia de identidad degrada a identidad fabricada (`tenantId ?? "default"`, `personaId ?? "agntia-laia"`, actor = owner, `tenantId:"code"`/`owner:"founder"`). La puerta nueva fail-closed convive con fallbacks viejos: dos semánticas según el camino de entrada.
2. **Slow no propone SOPs**: catálogo filtrado `kind === "capability"` (`app.ts:617`). Los 104 SOPs no se pueden proponer conversando.
3. **Receipt sin efecto**: `receiptId: decisionId` al encolar (`gate.ts:218`); memoria nace `effectConfirmation:"not_established"`. Se recuerda que se hizo, sin prueba.
4. **Memoria partida**: `MemoryService`, Cognition V2 `FiveMemories` y `professional-memories` sin puente; `remember_fact` promete transversal y escribe donde no leen los demás.

Cortes secundarios: bus sin ack en kernel/cognitivo, replay una página de 200 sin bucle, `publicationKey` en 1 de ~73 emisores, purga sin tombstone, `entity.updated` sin antes/después y emit tras transacción, atribución perdida en `OperationProposal`, `remember()` sin rol y colapso por hash, recall degrada con explicación no siempre mostrada.

## Por qué este orden

Cada corte alimenta al siguiente. Sin identidad cierta no hay atribución. Sin atribución el receipt no prueba quién hizo qué. Sin receipt de efecto la memoria afirma sin probar. Sin memoria común ningún actor recupera lo de otro. Invertir el orden construye sobre arena.

## Los 8 gates

| Gate | Nombre | Cierra |
|---|---|---|
| 1 | Mapa y orden | Este documento |
| 2 | Identidad fail-closed | Corte 1: una sola semántica, cero fallbacks |
| 3 | Atribución completa | Persona, conversación, actor en propuesta, evento y memoria |
| 4 | Slow propone SOPs | Corte 2: decisión y contrato de catálogo |
| 5 | Receipt de efecto | Corte 3: prueba ligada a decisión |
| 6 | Puente de memorias | Corte 4: una verdad, tres vistas |
| 7 | Bus durable entero | Ack kernel/cognitivo, replay hasta agotar, publicationKey total, tombstone |
| 8 | Pruebas de caída y encargo | Circuito completo bajo fallo; encargo final para Claude |

## Reglas de la campaña

- Simulado: patchsets y contratos, cero código en main.
- Cada gate para y espera el "sigue" de Alfonso.
- Puertas que pueden fallar: cada contrato trae su test de caída.
- Nada de cantidad en verde: un gate bien o no cuenta.
- Al final, encargo ejecutable para el agente que construye, con orden y criterios de aceptación.

## Gate 1 cerrado

Mapa, orden y reglas quedan fijados. Siguiente: Gate 2, identidad fail-closed.
