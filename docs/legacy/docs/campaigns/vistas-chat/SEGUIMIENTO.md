# Seguimiento: pantallas servidas en el chat

Rama `campaign/vistas-chat`, desde `origin/claude/guardar-sprints` (217a9725f). Sin instalar y sin fusionar.

| Nodo | Estado | Prueba |
|---|---|---|
| V1 · Catálogo | PASS | `tests/chat-views.test.ts` |
| V2 · El agente elige | PASS | `tests/chat-views.test.ts` |
| V3 · Piezas y vista grande | PASS | `apps/web/tests/chat-views.test.ts`; capturas a 390 y 1440 px, claro y oscuro |
| V4 · Preparar la espera | PASS | `tests/waiting-cards.test.ts` |
| V5 · Enseñarlo mientras piensa | PASS | `tests/waiting-cards.test.ts`, `apps/web/tests/chat-views.test.ts`, navegador |
| V6 · Cierre | PASS | `ChatCard.tsx` compartida con la tarjeta de sprints; manual 09 y 13 |

`pnpm typecheck`: PASS. Batería completa: 2.490 pasan, 0 fallan, 29 omitidas y 5 por hacer (las mismas omitidas que antes de la campaña).

## Medido en navegador

En una copia de la base de datos, con clientes y trabajos de ejemplo y un modelo simulado al que se le fija el retraso.

| Caso | Resultado |
|---|---|
| Respuesta rápida (1,2 s) | No aparece |
| Candidata que ha cambiado | No aparece |
| El servidor tarda 2,5 s en confirmar | No aparece |
| Espera larga | Aparece a los 1,5 s |
| Al llegar la respuesta | El texto se mueve 0 px |
| Se toca | La hoja sigue abierta al llegar la respuesta |
| Primera palabra, antes de la campaña | mediana 1.090 ms (12 turnos) |
| Primera palabra, con la campaña | medianas 963 y 871 ms (12 turnos cada una) |

La diferencia de tiempos está dentro de la variación normal: no hay retraso añadido.

## Lo que hay que saber

- La vista queda debajo de la respuesta. No se desplaza la pantalla para enseñarla, porque movería lo que se está leyendo.
- Arreglo de paso: al enviar, el campo de escribir cambia de tamaño y la conversación podía dejar de acompañar a la respuesta. Ahora solo la suelta la persona.
- El orden de Slow añade a su petición una lista corta, sin llamadas nuevas.

## Pendiente

| Asunto | Estado |
|---|---|
| Conversación con un modelo real que elija la vista (`tests/transversal/conversacion-real.ts`, parte 9) | NOT_RUN: gasta tokens |
| Slow real ordenando candidatas | NOT_RUN: gasta tokens; probado con un modelo simulado |
| Informes de sprints como candidata | SKIP: `professional-memories` aún no existe |
| Edición de formularios | SKIP: fuera de la campaña |
