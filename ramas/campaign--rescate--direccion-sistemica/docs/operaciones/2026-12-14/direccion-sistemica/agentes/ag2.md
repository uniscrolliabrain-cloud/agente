# ag2 · Botón transversal y contexto de navegación

Rama `campaign/direccion-sistemica-ag2`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag2/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/web/src/App.tsx`, `apps/web/src/hooks/useChat.ts`, `apps/web/src/api/chat.ts` y el montaje web del botón transversal. Coordina los IDs de ejercicios con ag3, la resolución de servidor con ag4 y la publicación de referencias de workspace con ag9 y ag10.

## Macroturnos

1. **MT01 · Primer incremento.** Usa el botón y el hilo existentes para LAIA. Sigue el cambio de pantalla hasta el turno y reemplaza la dependencia del prefijo en lenguaje natural por referencias tipadas. Define el tramo web del [contrato transversal](../CONTEXTO-TRANSVERSAL.md) con ag4.
2. **MT02 · Cableado.** Cablea superficie, workspace, sección, ejercicio y recurso con ID y revisión. Congela los datos al enviar y muestra la ubicación actual y el contexto fijado. Conserva el hilo al navegar. Las fuentes que el usuario fija y los bloques que elige se distinguen del recurso abierto. Prepara casos de navegación durante stream, regreso y cambio de empresa.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag2.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

Al pulsar el botón en Mi Empresa, ir a un proyecto y regresar, LAIA mantiene el hilo. Cada turno conserva la pantalla en que se envió y las referencias anteriores se invalidan al cambiar de sesión. LAIA puede atender todo el recorrido como único interlocutor.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
