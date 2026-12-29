# Campaña de integración del circuito operativo

29 de diciembre de 2026. Auditoría y diseño. Solo INT-1A está hecho, en su rama y **sin unir**. No sustituye a las campañas de Muse ni de Freebuff: las compara con el código y dice cómo unirlas sin perder nada.

> El repositorio no pierde patrimonio; solo gana capacidades demostradas.

## En un minuto

- **Freebuff ha hecho una buena base.** Sus 63 pruebas pasan también aquí y su rama no choca en texto con `main`. Pero no conviene unirla entera: hay partes que corregir antes.
- **Hay un fallo que ya está en `main`.** Si el repaso automático pasa entre tu «sí» y el momento de hacerlo, la operación se cancela y queda como «incierta». No se hace nada de más, pero tu aprobación se pierde.
- **El riesgo entre empresas es real por dentro.** El camino normal lo corta. Una pieza interna, llamada con la empresa equivocada, devuelve el procedimiento de la otra. La protección de la base de datos no lo evita.
- **Ya había recibos.** El nuevo de Freebuff repite el nombre de otro, nadie lo lee y a veces dice «confirmado» cuando solo está aceptado.
- **Los gates 6, 7 y 8 de Freebuff son pruebas,** no cambios. Queda trabajo ahí.
- **Slow no propone acciones en producción.** Unir esto no lo enciende.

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
