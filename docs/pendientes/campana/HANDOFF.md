# Por dónde va la campaña

Se actualiza en cada PR. Quien siga empieza aquí y luego lee la [campaña](README.md).

**Punto de trabajo:** `cierre/convergencia`. Reúne 2a–2e, 3 y el código de marca del 4 sobre las novedades de `antesala` (Elia y Ajustes de modelos). El responsable pidió revisar juntos estos cambios desde un solo PR. La integración del [PR #254](https://github.com/uniscrolliabrain-cloud/agente/pull/254) depende de sus controles de GitHub. [Instrucciones para continuar](RELEVO.md).

| Bloque | Estado | PR | Comprobado |
|---|---|---|---|
| 0. Arrancar | En `antesala` | [#243](https://github.com/uniscrolliabrain-cloud/agente/pull/243) | CI en verde y etiqueta [antes-del-cierre](https://github.com/uniscrolliabrain-cloud/agente/tree/antes-del-cierre) apuntando al `main` previo. |
| 1. Copias de seguridad | En `antesala` | [#246](https://github.com/uniscrolliabrain-cloud/agente/pull/246) | Volcado y recuperación local en PostgreSQL 17 con dos empresas sintéticas. Herramienta ausente en verde. PostgreSQL 16 en [CI inicial](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/51965315701). CI del PR en verde. Antesala sirvió el SHA `934fade60` con `antesala/probada` en verde. [Promoción #248](https://github.com/uniscrolliabrain-cloud/agente/pull/248) abierta. |
| 2. Limpieza | Reunido en convergencia | [#247](https://github.com/uniscrolliabrain-cloud/agente/pull/247) (2a) | 2a pasó el [CI](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/51985108272) tras actualizar el fixture de directorio. 2b–2e conservan sus commits y sus pruebas por separado. |
| 3. Multitenant | Reunido en convergencia | Rama `cierre/03-multitenant` | 20 pruebas en PostgreSQL 17, con el modo autónomo y el rol restringido del fixture RLS. Sin certificar Cognition V2 compartida de extremo a extremo. |
| 4. Marca por empresa | Reunido en convergencia | Commit `8eebd60c9` | Prueba de autorización del backend en verde y ocho [capturas sintéticas](capturas-marca/) de escritorio y móvil en claro y oscuro. |
| 5. Aplicación | Implementado en `cierre/05-aplicacion` | [Guía Android](../../manual/APLICACION-ANDROID.md) | Diez pruebas focales, tipos, build web, caché offline en Chromium, APK y AAB de ensayo en local. CI, emulador, firma de distribución, VAPID de la instalación y móvil pendientes de comprobar. |
| 6. Lo casi acabado | En `cierre/06-remates` | [Manual](../../manual/08-RUNTIME.md#edición-parcial-documentos-propios-recetas-y-verificación) | Edición exacta de selección, corpus con revisión explícita, decisión de borradores y evidencia del verificador. Los cuatro interruptores están desactivados de fábrica. |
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

- El plan de quince días se retiró del chat, la agenda y el motor. Los informes y citas guardados se conservan. Véase [Piezas guardadas](../GUARDADO.md).

- En el bloque 2b se conservaron las piezas con contrato, uso indirecto o sustitución sin demostrar. El resultado está en [Piezas sueltas](../PIEZAS-SUELTAS.md#resultado-del-bloque-2b).

- El bloque 2c guardó el árbol completo de `apps/ui-lab` en la rama [laboratorio](https://github.com/uniscrolliabrain-cloud/agente/tree/laboratorio). Build y 279 pruebas web en verde. Captura de acceso y 15 entradas del menú iguales antes y después en Chromium móvil y escritorio.

- El bloque 2d unificó cinco copias de fuentes y un manifiesto duplicado. Las seis automatizaciones históricas están guardadas en la etiqueta de rescate.

- El bloque 2e registra [qué llama a modelos](../../manual/MODELOS.md). Los caminos de fondo identificados usan diez minutos de presencia por defecto y los carriles del chat mantienen sus perfiles.

- La revisión automática rechazó unir la promoción #248 antes de completar los bloques restantes. El control de origen y el health exacto habían pasado.

## Pruebas de la convergencia

- En local pasaron los tipos de servidor, worker y web, los builds de app y sitio, 41 pruebas de arquitectura, 139 de capacidades, 14 focales y las siete auditorías de CI. Las capturas usan Chromium y respuestas de ensayo con la cabecera de empresa. No se usaron modelos de pago ni se enviaron mensajes.
- El despliegue de vista previa del proyecto antiguo de Vercel UI Lab marcó error al retirar su carpeta. No se cambiaron sus ajustes. El estado del CI y de la integración se comprueba en el PR.

- La pausa de diez minutos de fábrica hacía esperar a cinco pruebas que encolan sin nadie delante (`c05-agent-disable-worker`, `model-worker`, `workflows`). Ahora marcan presencia antes; sus comprobaciones no cambian.
- Bloque 5: "Ahora no" se recuerda en el aparato, el aviso de instalar y la pantalla sin conexión siguen el diseño de la app, y Android App se compila y abre en el emulador en cada PR que lo toca, sin firma.
- La pantalla de marca se rehízo con el diseño de Ajustes: vista previa, imágenes de cualquier tipo que se achican en el navegador y vuelta a la marca de AgntiaPro (`DELETE /api/company/brand`).

## Falta el responsable

- El servidor necesita configurar `AGNTIA_AUTONOMOUS_TENANT` con el identificador de la empresa de ensayo solo después de certificar el bloque 3.
- La prueba completa de Cognition V2 con RLS en el rol real de aplicación sigue pendiente. Los cortes de arranque se conservan.

- Para pasar a `main`, comprobar `antesala/probada` y que `/api/health` de antesala devuelve el mismo SHA.
- El servidor necesita `pg_dump` y `pg_restore` compatibles con su PostgreSQL si ejecuta el backup desde la app.
- Sigue pendiente una copia fuera del servidor, según la preparación.

## No salió

- La prueba de navegador histórica se detiene en el selector antiguo de comunicaciones `.comms` tanto antes como después de separar el laboratorio. La comparación de acceso y menú se ejecutó por separado.

- La suite local del bloque 1 encontró cuatro fallos de espacio en las pruebas de archivos. El CI de GitHub dio verde en el SHA publicado.
- La prueba PostgreSQL se ejecutó sobre un clúster temporal en memoria. El contenedor local se quedó sin espacio antes de arrancar.
