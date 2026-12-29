# Campaña de integración del circuito operativo

29 de diciembre de 2026. Auditoría, diseño y ejecución. No sustituye a las campañas de Muse ni de Freebuff: las compara con el código y dice cómo unirlas sin perder nada.

> El repositorio no pierde patrimonio; solo gana capacidades demostradas.

## En un minuto

Esto es lo que encontró la auditoría. Cómo ha quedado, más abajo.

- **Freebuff ha hecho una buena base.** Sus 63 pruebas pasan también aquí y su rama no choca en texto con `main`. Pero no conviene unirla entera: hay partes que corregir antes.
- **Había un fallo en `main`, ya corregido.** Si el repaso automático pasa entre tu «sí» y el momento de hacerlo, la operación se cancela y queda como «incierta». No se hace nada de más, pero tu aprobación se pierde.
- **El riesgo entre empresas es real por dentro.** El camino normal lo corta. Una pieza interna, llamada con la empresa equivocada, devuelve el procedimiento de la otra. La protección de la base de datos no lo evita.
- **Ya había recibos.** El nuevo de Freebuff repite el nombre de otro, nadie lo lee y a veces dice «confirmado» cuando solo está aceptado.
- **Los gates 6, 7 y 8 de Freebuff son pruebas,** no cambios. Queda trabajo ahí.
- **Slow no propone acciones en producción.** Unir esto no lo enciende.

## Cómo ha quedado, 29-12-2026

«Hecho» quiere decir que cumple su aceptación y que hay una prueba que falla si deja de cumplirla. Una primera vuelta dio por hechas puertas a medias; esta tabla la corrige.

| Puerta | Estado | Lo que hay | Prueba |
|---|---|---|---|
| INT-0 | Hecho | Base común. H19 no era de la app | Batería completa |
| INT-1A | Hecho | Un «sí» no se pierde en el repaso | `tests/kernel/aprobacion-y-repaso.test.ts` |
| INT-1B | Hecho | Sin empresa, o con la de otra, se para | `tests/kernel/circuito.test.ts` |
| INT-2 | Hecho | Todo el que avisa está clasificado. Lo que no se sabe de quién es va a una bandeja | `tests/kernel/inventario-avisos.test.ts`, `bandeja-y-apartados.test.ts` |
| INT-3 | Hecho | De la conversación al resultado y al revés | `tests/viva-c10-positive-slice.test.ts` |
| INT-4 | Hecho; Slow sigue apagado | Versiones que no se pisan, autor, vista previa, publicar y retirar | `tests/kernel/procedimientos.test.ts` |
| INT-5 | Hecho | Un solo recibo. Lo incierto lo aclara una persona | `tests/kernel/estados-del-efecto.test.ts` |
| INT-6 | Hecho | Aprobado, aceptado, hecho, en duda y comprobado son recuerdos distintos | `tests/kernel/estados-del-efecto.test.ts` |
| INT-7A | Hecho | [Lista de oyentes](../../mapa/avisos-internos.md), vigilada | `tests/kernel/inventario-avisos.test.ts` |
| INT-7B | Hecho | Retraso, parados y apartados se ven y se reintentan a mano | `tests/kernel/bandeja-y-apartados.test.ts` |
| INT-8 | **Falta la segunda revisión** | Las doce situaciones pasan dos veces seguidas en PostgreSQL | `tests/circuito/doce-situaciones.test.ts` |
| INT-9 mínimo | Hecho | Quien se va no entra, no aprueba y no deja nada por salir. Hay entrada de emergencia | `tests/circuito/baja-y-parada.test.ts` |
| INT-12 mínimo | **Falta la copia fuera** | Restaurada una copia real: 17 s, 31 tablas y 25.767 filas idénticas. Parar no deja un efecto sin estado | `tests/circuito/baja-y-parada.test.ts` |
| INT-10, INT-11, INT-T | **No abiertos** | Esperan una decisión | — |

### Para cerrar la campaña

1. Que otro agente o persona repita la revisión: [encargo listo](HANDOFF-EJECUCION.md).
2. El permiso de Google para guardar la copia fuera del servidor.

### Fallos que salieron al terminarla

- Si un envío acababa en duda, la memoria decía «no está hecho». Ahora dice que no se sabe.
- El trabajo aprobado de alguien que se iba quedaba en la cola y habría salido si volvía. Ahora se cancela.
- «Borrar y olvidar» podía parar la memoria de toda la empresa: vaciaba avisos ya leídos sin actualizar su huella. Corregido; en producción no llegó a pasar.
- Los botones «aclarar un envío en duda» y «deshacer un envío programado» llamaban a una dirección que el servidor no tiene. Corregido.
- Quitar a alguien de una empresa desde el panel de administración no dejaba marcada la empresa como «solo miembros».

### Sin pantalla todavía

Publicar procedimientos, ver el recibo entero y reintentar avisos parados funciona por la API, pero no tiene botones. Aclarar un envío en duda sí: usa el botón que ya había, que sale tras el repaso automático. Las pantallas nuevas esperan capturas y un «sí».

### Lo que sigue siendo verdad

- Nadie puede garantizar que algo de fuera pase exactamente una vez. Si el proveedor no lo aclara, se enseña la duda y no se repite.
- Las pruebas usan un proveedor de mentira: demuestran la lógica, no a los proveedores reales.
- Los procedimientos de antes, sin envoltura, siguen valiendo. De ellos no se sabe quién los publicó.
- El aviso rojo de Vercel en GitHub no es de la app: es un proyecto antiguo que sigue enlazado. Se quita desconectándolo en Vercel.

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
