# Fase de cableado (después de la campaña, secuencial: fundador + Claude)

Durante la campaña nadie toca el código existente. Esta fase sí lo hace, en este orden, en la rama `campaign/transversal-v3/cableado` creada desde main. Cada paso es un commit pequeño, con sus tests, y queda **apagado** salvo `TRANSVERSAL_V3=1` y el tenant en `TRANSVERSAL_V3_TENANTS`.

> **Hecho el 2026-12-16** en `campaign/transversal-v3/cableado`. Diferencias con este plan: la composición está en `engine/transversal/compose.ts`; las tablas las instala ese módulo con su inventario propio (`transversal/rls.ts`) y solo si la bandera está activa; el chat web tenía tres superficies, no una (`ChatPanelUX`, `SidebarChat` y `MessageBubble`); la autoridad usa `tenantAccess`, porque el PDP no tiene política de hilos para personas y lo denegaba todo. Pendiente: la certificación con el modelo real y tu sesión (paso 8).

## Orden

1. **Integrar los 12 carriles en la rama de cableado** (merge de `ag01` … `ag12`). No puede haber conflictos porque las carpetas son disjuntas. Ejecutar todos los tests de `tests/transversal/**` y `pnpm typecheck`.
2. **Esquemas y RLS:** llamar a los `ensureSchema` de AG04, AG08, AG09 y AG10 desde `engine/cognition/v2/storage.ts` y registrar sus tablas en `rls.ts`. Ejecutar los tests de Postgres y el workflow de RLS.
3. **Bus:** registrar en `engine/events/schemas.ts` y `types.ts` los eventos de `TRANSVERSAL_BUS_EVENTS`, salvo `conversation.routed`, que ya existe. Conectar `TransversalEventSink` al `EventBus` real.
4. **Construir los puertos reales** en un único `engine/transversal/index.ts` (`createTransversalPorts(deps)`), siguiendo los `WIRING.md` de AG01 a AG10.
5. **Runtime de Cognition V2 (`runtime.ts`):** el patch de AG11. Antes de componer el prompt: `orchestrateTurn`, emitir las `presentations` como `CUSTOM` y, si cambia el interlocutor, usar `nextInterlocutor` como `personaId` y añadir `bridge` como segmento de datos. Sin la bandera, el código no se ejecuta.
6. **Chat web:** el patch de AG07 en `useChat.ts` y `ChatPanelUX.tsx`. Consumir `agntia.interlocutor.v1`, actualizar `personaId` y mostrar la transición. El selector manual sigue funcionando igual.
7. **Encargos, entregas y humanos:** los patches de AG08 (kernel y Slow), AG09 (notificaciones) y AG10 (rutas del canal humano).
8. **Certificación:** convertir los escenarios de AG12 para que usen los puertos reales y ejecutar su sonda contra el entorno real, con tu tenant y la bandera activa.

## Archivos existentes que solo se tocan aquí

`engine/cognition/v2/runtime.ts`, `engine/cognition/v2/storage.ts`, `engine/cognition/v2/rls.ts`, `engine/events/schemas.ts`, `engine/events/types.ts`, `app.ts`, `cognition-worker-entry.ts`, `apps/web/src/hooks/useChat.ts`, `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`, `apps/web/src/api/chat-stream.ts` (si hace falta tipar `CUSTOM`).

## Criterio de aceptación final

En la web real, con tu sesión y tu tenant:

1. «LAIA, pásame con Marcos» → el chat muestra «Conectando con Marcos…» y Marcos responde con su perfil y sabe de qué se hablaba.
2. «Marcos, dile a Ana que prepare una propuesta con esto» → hay un encargo durable con recibo, y el kernel lo ha decidido.
3. «Vuelve a ponerme con LAIA» → vuelve LAIA, con continuidad.
4. El resultado del encargo de Ana llega estando con LAIA.
5. «Ponme con Juan» (humano) → mensaje durable entregado al volver Juan.
6. Recargar la página conserva el interlocutor y el historial; otro tenant recibe 403 y una persona revocada no habla.
