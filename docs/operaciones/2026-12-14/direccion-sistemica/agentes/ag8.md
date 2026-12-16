# ag8 · Catálogo e inspección de operaciones

Rama `campaign/direccion-sistemica-ag8`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag8/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/server/src/chat-sop-catalog-routes.ts`, el catálogo de lectura de C8 y los puertos de resolución reutilizables de `apps/server/src/engine/authority/`. Coordina con ag4 la consulta y con ag12 el montaje y la ausencia de efectos.

## Macroturnos

1. **MT01 · Primer incremento.** Identifica capacidades instaladas, publicadas y disponibles para el actor. Recorre resolución de objetivo, esquema, política y preparación del Runtime. Marca los puntos de admisión, enqueue, claim y despacho donde se detiene la inspección.
2. **MT02 · Cableado.** Expón catálogo e inspección desde una referencia autorizada. Muestra contrato, entradas permitidas, requisitos, verificaciones y punto de parada. Reutiliza validación pura. Prepara espías y casos para demostrar cero tareas, claims, aprobaciones de ejecución, recibos de efecto y contactos con adaptadores durante la inspección.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag8.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

El founder ve qué operación corresponde, qué contrato aplica, qué falta y hasta dónde llegó la comprobación. Una capacidad ajena u obsoleta queda denegada o indisponible sin producir un efecto.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
