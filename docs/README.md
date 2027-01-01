# Documentación

Cinco carpetas:

| Carpeta | Qué hay | Empieza por |
|---|---|---|
| [`mapa/`](mapa/) | Qué hay y cómo está: cada tema y cada archivo del código | [Mapa de Agntia](mapa/MAPA.md) · [Mapa del código](mapa/CODIGO.md) · [Mapa de pantallas](mapa/pantallas/README.md) |
| [`manual/`](manual/) | Cómo funciona cada parte. Dentro, [datos](manual/resources/) y [estilo visual](manual/ux-estilo/README.md) de referencia | [Arquitectura](manual/03-ARQUITECTURA.md) · [Manual de entrada](manual/entrada/README.md), para Claude, Codex y otros agentes |
| [`pendientes/`](pendientes/) | Lo que falta, las ideas y las ramas | **[Handoff general](pendientes/HANDOFF.md)** · [Campaña de cierre](pendientes/campana/README.md) · [Plan de cierre](pendientes/CIERRE.md) · [Lista](pendientes/LISTA.md) · [Relevo del juego](pendientes/JUEGO-RELEVO.md) · [Ideas](pendientes/IDEAS.md) · [Plataforma](pendientes/PLATAFORMA.md) · [Sol World](pendientes/SOL-WORLD.md) · [Ramas](pendientes/RAMAS.md) · [Relevo de la traducción](pendientes/TRADUCCION-RELEVO.md) |
| [`coherencia/`](coherencia/) | Qué falta para que todo funcione como un solo sistema, y las auditorías que lo miraron | [Pendientes](coherencia/pendientes.md) · [Auditorías](coherencia/README.md) |
| [`legacy/`](legacy/) | Lo antiguo: campañas, informes, auditorías y planes con fecha. Es historia, no instrucciones | — |

No se crean más carpetas aquí. Un documento con fecha o de una campaña, al terminar, va a `legacy/` y se corrigen sus enlaces.

**Si algo nombra `docs/algo` y no existe, está en `docs/legacy/docs/algo`,** con la misma ruta por dentro. Dos excepciones: `resources` y `ux-estilo` están en `manual/`.
