# Paquete de entrega y auditoría · 2026-12-24

Rama de entrega: **`informe/auditoria-observabilidad-2026-12-24`**
Base: `campaign/sops-empresa` (`abc91a3c4`) + sprints N1–N6 de `campaign/informes-sprints` + commits de hoy.

Este paquete reúne **todo el trabajo de ayer y de hoy** (23 y 24 de diciembre de 2026) y todos los descubrimientos de las auditorías, para que otra persona o Claude pueda auditarlo sin empezar de cero.

> El repositorio es **público**. Este paquete no contiene valores de secretos, credenciales ni datos de empresas. Las capturas y los datos locales de prueba viven en `artifacts/obs-check`, que no se versiona.

## Qué contiene

| Documento | Para qué sirve |
| --- | --- |
| [01 · Relación de trabajo](01-relacion-de-trabajo.md) | Todo lo hecho ayer y hoy: bloques, commits, resultados y estado. |
| [02 · Archivos tocados](02-archivos-tocados.md) | Cada archivo cambiado o nuevo, qué cambia y por qué. |
| [03 · Catálogo de descubrimientos](03-catalogo-de-descubrimientos.md) | Todos los hallazgos con ID, evidencia y estado. Es la fuente principal para la auditoría cruzada. |
| [04 · Preparación para auditar con Claude](04-prep-auditoria-claude.md) | Lectura recomendada, preguntas a falsificar, comandos y prompt listo para pegar. |
| [05 · Verificación y pendientes](05-verificacion-y-pendientes.md) | Pruebas ejecutadas, lo que no se pudo comprobar, decisiones y siguientes fases. |
| [06 · Reauditoría 24 dic (tarde)](06-reauditoria-2026-12-24.md) | Segunda pasada tras integrar `main` (`54db1324c`), los PR cerrados, hallazgos nuevos `RA-*` y mejoras aplicadas. |
| [hallazgos.json](hallazgos.json) | Los mismos hallazgos en formato máquina, para comparar entre auditorías. |

Auditorías de detalle (ya existían en esta rama y se incluyen):

- [Código sin uso](../../auditorias/2026-12-24-codigo-muerto.md) y su [JSON](../../auditorias/2026-12-24-codigo-muerto.json).
- [Duplicados e incoherencias sin web](../../auditorias/2026-12-24-duplicados-sin-web.md).
- [Multitenant por instalación](../../auditorias/2026-12-24-multitenant-por-instalacion.md) y su [anexo técnico](../../auditorias/2026-12-24-multitenant-anexo-tecnico.md).

Diseños:

- [Diseño de la UX de observabilidad con datos reales](../../2026-12-24-diseno-ux-observabilidad.md).
- [Diseño de botones que lanzan auditorías](../../2026-12-24-diseno-botones-auditoria.md).

## Commits de la rama de entrega

| Commit | Qué es |
| --- | --- |
| `f89320f41` | Observabilidad real: `/api/observation/overview`, espacio Informe, Contexto desde la traza, registro de 30 espacios, gates y diseño de botones. |
| `91a282e75` | Auditorías transversales: código sin uso, duplicados y multitenant. |
| `abeb92554` | Merge de `campaign/informes-sprints` (commits `8613992cd` y `e29b70995`, sprints N1–N6). |
| `d544126a7` | Paquete de reportes 2026-12-24 y prep para Claude. |
| `17483b7bf` | Integración de `main` actualizado (`54db1324c`): PR #178 y 96 commits nuevos. |
| `6042093fa` | Reauditoría: 400 en consulta inválida, Sentry honesto sin operador, validador estricto, limpieza de claves inertes y pruebas. |
| Commits anteriores en la cadena | Arreglos de SOPs, catálogo N1–N10, arreglo 1, conexiones parte 3 y trabajo previo ya presente en `campaign/sops-empresa`. |

El detalle de cada uno está en [01 · Relación de trabajo](01-relacion-de-trabajo.md).

## Reglas de lectura

- **Sin uso no es igual a muerto.** Los estados `andamiaje` y `sin-uso-revisar` no autorizan borrar nada.
- **Una prueba sintética no demuestra un proveedor real.** Lo que no se ejecutó figura como `NOT_RUN`.
- **Los datos del servidor no están.** Todo lo que depende de producción, GitHub real o la base de datos del servidor queda como `VERIFICAR`.
- **Nada de esta entrega se ha fusionado a `main` ni desplegado.**
