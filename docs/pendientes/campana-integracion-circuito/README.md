# Campaña de integración del circuito operativo

29 de diciembre de 2026. Auditoría, diseño y ejecución. No sustituye a las campañas de Muse ni de Freebuff: las compara con el código y dice cómo unirlas sin perder nada.

> El repositorio no pierde patrimonio; solo gana capacidades demostradas.

## En un minuto

- **Freebuff ha hecho una buena base.** Sus 63 pruebas pasan también aquí y su rama no choca en texto con `main`. Pero no conviene unirla entera: hay partes que corregir antes.
- **Hay un fallo que ya está en `main`.** Si el repaso automático pasa entre tu «sí» y el momento de hacerlo, la operación se cancela y queda como «incierta». No se hace nada de más, pero tu aprobación se pierde.
- **El riesgo entre empresas es real por dentro.** El camino normal lo corta. Una pieza interna, llamada con la empresa equivocada, devuelve el procedimiento de la otra. La protección de la base de datos no lo evita.
- **Ya había recibos.** El nuevo de Freebuff repite el nombre de otro, nadie lo lee y a veces dice «confirmado» cuando solo está aceptado.
- **Los gates 6, 7 y 8 de Freebuff son pruebas,** no cambios. Queda trabajo ahí.
- **Slow no propone acciones en producción.** Unir esto no lo enciende.

## Cómo ha quedado, 29-12-2026

Alfonso pidió terminarla con lo que ya había, sin código nuevo de más y con pocas pruebas. Esto manda sobre el diseño de abajo.

| Gate | Resultado |
|---|---|
| INT-0 | Hecho. H19 no era de la app: un paso apagaba a Pedro y otro lo llamaba después |
| INT-1A | Hecho y en `main` (PR 293) |
| INT-1B | Hecho. Cada puerto de la puerta para si la empresa pedida no es la de la petición |
| INT-2 | Hecho lo que protege. Un aviso sin empresa se guarda a nombre de su dueño y sale en el registro. **No** se ha puesto el bus estricto: perdía avisos de fondo |
| INT-3 | Hecho. El origen se guarda sin entrar en la huella y pasa a la tarea como `humanOrigin` |
| INT-4 | Hecho con lo que había: un procedimiento se publica al ponerlo en el rol y se retira al quitarlo. Cupo aparte. Sin estados nuevos ni cargador: hoy no hay forma cómoda de cargar uno. **No se guardan versiones antiguas.** Slow sigue apagado |
| INT-5 | Una sola lectura, `businessEffectState`. No se ha traído `effect-receipt.ts` |
| INT-6 | Hecho. «Se aprobó y se lanzó», con la respuesta que consta |
| INT-7A y 7B | Hecho sin código: ver la tabla |
| INT-8 | **Reducido.** Batería completa y cortes de INT-1A. Faltan las doce situaciones de T-8 y la revisión de otro agente |
| INT-9 mínimo | Hecho. Quien se va no entra, no aprueba y no se le empieza ni sigue ningún trabajo. Restaurar una sola empresa ya existía y pasa sus pruebas (`backup-tenant.ts`) |
| INT-12 mínimo | Restauración real: 17 s, 31 tablas y 25.767 filas idénticas. **Falta** la copia fuera: necesita el permiso de Google |

### Quién escucha los avisos

| Oyente | Si hay un corte |
|---|---|
| Notificaciones y reacciones | Se recuperan con `recoverListener`. Uno que falla tres veces se aparta y se avisa |
| Memoria, recibos del kernel, entregas y fichas de Cognition | Se recuperan con `DurableProjector`. Uno que falla cinco veces para su cola y salta la alerta `dead_letter` |
| Índices de auditoría, de pensamientos y de estados | Se pierde la copia, no el dato: el aviso original sigue en `system-events` |
| Métricas, aviso en el móvil y pantalla en directo | Se pierden. Son del momento |

## Orden recomendado

| Paso | Gate | Qué se gana |
|---|---|---|
| 1 | INT-0 | Todos parten de lo mismo |
| 2 | INT-1A | Tus aprobaciones no se pierden |
| 3 | INT-1B | Ninguna empresa ve lo de otra |
| 4 | INT-2 | Nada se apunta a quien no es ni se pierde |
| 5 | INT-3 | Se sabe quién lo pidió y por qué |
| 6 | INT-7A | Se sabe qué avisos no pueden perderse |
| 7 | INT-4 | Slow propone procedimientos publicados |
| 8 | INT-5 | Una sola respuesta a «¿se hizo?» |
| 9 | INT-7B | Los avisos importantes aguantan una caída |
| 10 | INT-6 | Fast lo recuerda y lo cuenta bien |
| 11 | INT-8 | Todo junto aguanta golpes |
| 12 | INT-9 e INT-12, lo mínimo | Empresa y copias seguras |
| Si hace falta | INT-10, INT-11, INT-T | Canales, dinero y legal, idiomas |

## Documentos

| Documento | Para qué |
|---|---|
| [Auditoría del estado real](AUDITORIA-ESTADO-REAL.md) | Qué hay, qué se ha probado y los 20 hallazgos |
| [Matriz de compatibilidad](MATRIZ-COMPATIBILIDAD.md) | Freebuff, Muse y `main`, por gate y por archivo |
| [Arquitectura objetivo](ARQUITECTURA-OBJETIVO.md) | Cómo queda, sin motores nuevos |
| [Campaña](CAMPANA-INTEGRACION.md) | Los gates, uno a uno |
| [Plan de pruebas](PLAN-DE-PRUEBAS.md) | Qué se prueba y las sondas usadas |
| [Riesgos y decisiones](RIESGOS-Y-DECISIONES.md) | Lo que decide Alfonso |
| [Encargo](HANDOFF-EJECUCION.md) | Para Freebuff o Codex, cuando se apruebe |

## Límites de esta auditoría

No se ha usado ningún modelo ni proveedor real. No se ha entrado en los datos de producción. Lo que no está probado se marca como HIPÓTESIS o PENDIENTE.
