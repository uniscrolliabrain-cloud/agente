# 01 — Presentación del chat: correlación entre lo que se dice y lo que se sabe

## Hechos observados

- `diceHecho()` + `SinRecibo` ya contradicen al modelo cuando no hay recibo (ChatViews.tsx / Recibos.tsx).
- `describeChatError` colapsa casi todos los fallos a un mensaje genérico. El `detail` existe pero su renderizado útil no está demostrado.
- La UI proyecta fuentes, vistas, creaciones y recibos. No proyecta de forma sistemática propuestas de Slow, capacidades invocadas, denegaciones de Kernel ni estado de claims/workers.

## Debilidades

- El usuario no distingue fácilmente “el modelo afirma X” de “el sistema ha admitido/ejecutado X”.
- Un fallo tardío (capacidad denegada, SOP sin ruta gobernada, resultado incierto) llega como “No se pudo completar el mensaje” o como una afirmación del modelo sin contradicción visible.
- No hay estado intermedio visible de “propuesto pero no admitido” o “ejecutado pero resultado incierto”.

## Preguntas abiertas

- ¿Dónde se renderiza el `detail` de `describeChatError` en el componente principal del chat?
- ¿Existe alguna proyección de propuestas o denegaciones que la UI podría consumir sin convertirse en fuente de verdad?
- ¿Cómo se presenta hoy un recibo en estado `encargado` o `no_se_sabe`?

## Dirección de hardening (sin implementar)

Proyectar en la superficie de chat, de forma no autoritativa:
- afirmación del modelo vs evidencia disponible;
- motivo tipado de fallo o bloqueo cuando exista;
- estado de propuestas/admissiones cuando la correlación esté presente.

No fusionar ledgers. No convertir la UI en autoridad.
