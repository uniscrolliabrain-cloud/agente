# Gate 5 — Receipt de efecto

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Regla: el repo no pierde nada, solo gana. Terminar y recablear; intervención grande = diagnóstico para auditoría cruzada.
Depende de Gates 2-4: identidad, atribución y propuesta reales.

## Diagnóstico

- El receipt actual es aceptación, no efecto: `receiptId: decisionId` al encolar (`gate.ts:218`). Prueba que la puerta aceptó, no que el mundo cambió.
- La memoria nace sin probar: `effectConfirmation:"not_established"` (`cognition/v2/memory.ts:55,116,143`). "Hecho es hecho, el agente recuerda lo que hizo" (hoy) escribe el recuerdo, pero sin receipt de efecto que lo respalde.
- Outcome honesto ya existe en ejecución SOP, claim CAS con fence, worker con lease y dead-letter, conectores con timeout y outcome desconocido. **Las piezas de la prueba ya están**; falta recablearlas hasta la memoria. Esto es terminar, no construir de cero.
- Incertidumbre repartida sin cola única: outcome desconocido vive en cada conector sin sitio común donde reconciliar.

## Qué termina y qué recablea

Termina: el camino ejecución → prueba → memoria, hoy cortado entre outcome y recuerdo.
Recablea: el outcome existente del worker/conector se enlaza a la decisión que lo causó y alimenta la memoria que ya existe.
Diagnóstico para auditoría cruzada: reconciliador de proveedores (preguntar al proveedor si el efecto ocurrió) — intervención grande, no se decide aquí.

## Contrato

1. **Dos receipts, dos verdades.** Receipt de aceptación (existe) y receipt de efecto (nuevo, se suma): `{ decisionId, cause, effect: confirmed|failed|unknown, evidence, at }`. Ninguno sustituye al otro.
2. **Efecto confirmado con evidencia.** Confirmado exige evidencia del ejecutor: id del proveedor, versión de entidad tras CAS, mensaje enviado con su id. Sin evidencia, `unknown`, nunca confirmado por optimismo.
3. **Memoria que nace probada o marcada.** El recuerdo de trabajo nace `effectConfirmation:"confirmed"` solo con receipt de efecto enlazado; si el efecto es unknown, el recuerdo lo dice. La memoria deja de afirmar sin probar.
4. **Cola única de incertidumbre.** Todo `unknown` cae en una cola de reconciliación visible: qué se intentó, qué no se sabe, qué haría falta para saberlo. Nada se reintenta a ciegas; reintento solo con idempotencia declarada (`publicationKey` del Gate 7).
5. **La conversación puede responder.** "¿Lo hiciste?" se responde desde el receipt de efecto con su causa (Gate 3), no desde el recuerdo del modelo.

## Patchset simulado

- Worker: al cerrar outcome, emitir receipt de efecto enlazado a decisión y causa. Se suma al outcome existente, no lo cambia.
- Conectores: su outcome desconocido ya tipado alimenta la cola única; sin tocar su lógica.
- Memoria V2: `effectConfirmation` se rellena desde el receipt; recuerdos viejos quedan `not_established`, honestos, no se reescriben.
- Presentación: estado de una operación muestra aceptación y efecto por separado; cola de incertidumbre visible en la app.

## Puertas que pueden fallar

- Test: ejecutar, matar el proceso tras el efecto y antes del receipt; al volver, el estado es `unknown` en cola, nunca confirmado ni repetido.
- Test: efecto confirmado sin evidencia es imposible por tipo.
- Test: "¿lo hiciste?" tras fallo responde fallo con causa; tras unknown responde no lo sé y dónde está en cola.
- Test: ningún recuerdo nuevo nace confirmado sin receipt enlazado.

## Riesgos si se hace mal

- Confirmar por ausencia de error: el clásico. Confirmado exige evidencia positiva.
- Cola de incertidumbre invisible = cementerio. Visible o no sirve.

## Criterio de cierre del gate

Toda ejecución termina en efecto confirmado con evidencia, fallo, o unknown en cola visible; la memoria solo afirma lo probado; la conversación responde desde la prueba.

Siguiente: Gate 6, puente de memorias.
