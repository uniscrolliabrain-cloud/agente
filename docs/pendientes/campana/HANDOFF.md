# Por dónde va la campaña

Se actualiza en cada PR. Quien siga empieza aquí y luego lee la [campaña](README.md).

**Siguiente paso:** comprobar el CI del PR de copias y promover solo cuando la antesala sirva el mismo SHA probado. Después, empezar la limpieza de sprints.

| Bloque | Estado | PR | Comprobado |
|---|---|---|---|
| 0. Arrancar | En `antesala` | [#243](https://github.com/uniscrolliabrain-cloud/agente/pull/243) | CI en verde y etiqueta [antes-del-cierre](https://github.com/uniscrolliabrain-cloud/agente/tree/antes-del-cierre) apuntando al `main` previo. |
| 1. Copias de seguridad | En marcha | [#246](https://github.com/uniscrolliabrain-cloud/agente/pull/246) | Volcado y recuperación local en PostgreSQL 17 con dos empresas sintéticas. Herramienta ausente en verde. PostgreSQL 16 en [CI inicial](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/51965315701). Gate del último commit y despliegue pendientes. |
| 2. Limpieza | Sin empezar | | |
| 3. Multitenant | Sin empezar | | |
| 4. Marca por empresa | Sin empezar | | |
| 5. Aplicación | Sin empezar | | |
| 6. Lo casi acabado | Sin empezar | | |
| 7. Cerrar | Sin empezar | | |

Estados: sin empezar, en marcha, en `antesala`, en `main`, parado (con el motivo).

## Decidido por el responsable

- Codex trabaja en autónomo y une sus propios PR. Lo que no salga bien lo corrige él después.
- La instalación autónoma se estrena con una empresa de prueba. Agntia se queda donde está.
- El laboratorio de diseño sale a una rama. Los 34 espacios reservados se quedan.
- La app de Android abre la web publicada. La voz no se toca, así que «hey Laia» con el móvil bloqueado no entra.

## Decidido por el camino

- El restore exige una base vacía con nombre `agntia_restore_…` y una carpeta nueva. Así se puede probar sin modificar la instalación habitual.
- `/api/health` expone el SHA de los builds hechos desde Git para acreditar la versión de antesala antes de promover.
- La [preparación del servidor](https://github.com/uniscrolliabrain-cloud/agente/blob/campana/preparacion/docs/pendientes/campana/PREPARACION.md) documenta la recuperación real de la copia previa a la campaña.

## Falta el responsable

- Para pasar a `main`, comprobar `antesala/probada` y que `/api/health` de antesala devuelve el mismo SHA.
- El servidor necesita `pg_dump` y `pg_restore` compatibles con su PostgreSQL si ejecuta el backup desde la app.
- Sigue pendiente una copia fuera del servidor, según la preparación.

## No salió

- La prueba PostgreSQL se ejecutó sobre un clúster temporal en memoria. El contenedor local se quedó sin espacio antes de arrancar.
