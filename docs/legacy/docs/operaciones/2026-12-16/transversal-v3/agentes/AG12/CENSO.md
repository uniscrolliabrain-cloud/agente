# Censo de cableado R3 y rescate — AG12

Base auditada: 410be41a. PR #137 y #138: inventarios de archivos consultados.
Comparación GitHub de las ramas campaign/comunicacion-transversal/ag01..ag12: todas ahead=0; behind respectivamente 190,193,188,197,187,193,191,184,181,181,195,198. Rescate (campaign/comunicacion-transversal/rescate): ahead=0, behind=4. Ancestría confirmada; no garantiza conservación funcional de cada cambio.

| Capacidad | Productor / consumidor y evidencia en base | Estado | Bandera/montaje |
|---|---|---|---|
| Selección manual | apps/web/src/hooks/useChat.ts:89,151 → apps/server/src/engine/cognition/v2/runtime.ts:272–282 | conectada | ruta de persona existente; bandera exacta pendiente |
| Perfil y contexto profesional | runtime.ts:279,288; actor-knowledge.ts; conversation-profile.ts | conectada | runtime |
| Proyección de capacidades | runtime.ts:340–346,380 | conectada | runtime |
| Composición Fast | runtime.ts:447–450; professional-prompt.ts:37,71 | conectada | runtime; verificar prompt efectivo tras transferencia |
| RAG profesional | apps/server/src/engine/cognition/v2/rag.ts:34–110 | parcial: implementación localizada; traza completa por comprobar | pendiente |
| Aislamiento historial | human-turns.ts:151–164,196–197; runtime.ts:303 | conectada | runtime |
| Estado interlocutor durable por hilo | useChat.ts:89,151; runtime.ts:308 persiste persona por run | parcial | no evidencia de revisión durable por hilo |
| Transferencia natural | runtime.ts:272–282,450; useChat.ts:151 | sin evidencia de conexión | TRANSVERSAL_V3 no localizado en archivos consultados |
| Evento conversation.routed | apps/server/src/engine/events/schemas.ts:820 | registrado; productor por verificar | pendiente |
| Continuidad entre profesionales | human-turns.ts:161,196 | parcial: aislamiento existente; puente por cablear | pendiente |
| Notificaciones | apps/server/src/engine/events/consumers/notifications.ts:40,74,92–101; apps/server/src/app.ts:1263; apps/server/src/notifications-stream.ts:35 | parcial: recuperación y canal existentes; conexión transversal no certificada | app.ts importa ruta |
| Control JEV | apps/server/src/engine/cognition/v2/jev-egress.ts:37,115; jev-classifier.ts:43,118,125 | parcial: infraestructura existente; intención conversacional no certificada | pendiente |

Las rutas abreviadas runtime.ts, human-turns.ts, professional-prompt.ts, actor-knowledge.ts y conversation-profile.ts corresponden a los módulos de Cognition v2 y agents/personas referidos por runtime.ts. No se afirma ausencia global de importadores sin búsqueda exhaustiva. Pendiente: inspeccionar diffs específicos, flags, productores y consumidores restantes, pruebas de censo. Todos los controles de ejecución: NOT_RUN.
