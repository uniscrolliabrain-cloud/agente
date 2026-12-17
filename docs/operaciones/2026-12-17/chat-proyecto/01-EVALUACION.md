# Evaluación del chat

Método: lectura de `main` en `154adf3` y turnos del runtime V2 con PGlite, un modelo simulado y datos sintéticos. NOT_RUN: producción, proveedores reales, Transversal activado y voz.

## Medición

Viajes a la base de datos de un turno de Fast V2 con persona:

| Turno | Hasta la primera palabra | Total |
|---|---|---|
| Hilo nuevo, 0 tarjetas | 118 | 153 |
| Hilo nuevo, 10 tarjetas | 397 | 550 |
| 3 turnos previos, 10 tarjetas | 865 | 1189 |
| 9 turnos previos, 10 tarjetas | 1231 | 1555 |

Con una espera simulada de 2 ms por viaje, el último caso tarda 3,4 s hasta la primera palabra. En ese caso, 720 lecturas son `SELECT` por clave a `records`, en su mayoría para comprobar otra vez usuario, empresa y pertenencia. El historial cuesta 556 viajes.

Experimento: reutilizar `singlePass` en las lecturas previas, recordar las revocaciones dentro de cada pasada y volver a autorizar al final baja de 1231 a 694. No es una implementación revisada.

## Comprobado con pruebas

- Un contexto preparado solo se reutiliza con la misma consulta exacta, y cualquier turno nuevo lo invalida.
- Al cambiar el tono de la persona, los mensajes que recibe el modelo pasan de 5 a 1.

## Comprobado leyendo el código

| Hallazgo | Dónde |
|---|---|
| Una respuesta de más de 15 s falla y la web descarta el texto | `runtime.ts`, carril `fast`; `useChat.ts` |
| Slow atiende por orden de llegada; los encargos esperan a la observación | `workers.ts`, `slow.ts` |
| Agotadas las 100 llamadas diarias de Slow, el trabajo espera al día siguiente | `slow.ts` |
| El encargo dice que hay operaciones «en Revisión», pero solo entran si se llama a la ruta de envío | `errands/index.ts`, `app.ts` |
| La búsqueda de tarjetas parte las palabras con tilde o ñ | `storage.ts`, `split(/\W+/u)` |
| El tiempo de enrutado transversal no se exporta | `fast-timing.ts` |
| La bandeja pregunta cada 10 s aunque existe `/api/events/stream` | `TransversalInbox.tsx` |
| Todo comparte un máximo de 5 conexiones | `db.ts` |
| Un comentario sitúa la base de datos en EE. UU., a unos 100 ms por consulta. Sin verificar | `fly.toml` |

## V1 frente a V2

| | V1 | V2 |
|---|---|---|
| Reglas para hablar | Concretas y útiles | Casi todo avisos de permisos |
| Buscar datos | 20 herramientas, hasta 6 pasos | Ninguna |
| Salto de modelo | Sí | No (lo añade la PR 153) |
| Historial | El que manda el navegador | El diario del servidor |
| Trazabilidad | Parcial | Completa |
| Errores | A menudo los ignora | Corta y registra |

Conclusión: V2 como base, con las reglas, lecturas, embeddings y salto de modelo de V1. Es un juicio a partir del código: falta comparar respuestas reales.

## Propuestas técnicas

1. **Época de autoridad.** Un número por persona y empresa que la base de datos sube al cambiar permisos, perfil o revocaciones. Revalidar pasa a ser una lectura.
2. **Historial en una consulta**, en lugar de varias por turno previo.
3. **Preparar el turno siguiente al acabar el anterior.**
4. **Prompt ordenado:** lo fijo, el historial y al final las tarjetas, para aprovechar la caché del proveedor.
5. **Fast pide lecturas.** Kernel las autoriza, Runtime las ejecuta y quedan guardadas con su respuesta. Máximo inicial: 2 por turno. Enviar, borrar o cambiar sigue el circuito de propuesta y aprobación.
6. **Pasos visibles.** Cada petición lleva una descripción corta escrita por el modelo. El estado lo pone el runtime.
7. **Pre-Slow.** Reglas y nombres al instante, más un modelo barato cuando la persona para de escribir. El borrador nunca ejecuta nada.
8. **En lugar de Fast Express:** responder directamente si hay contexto, Presenter para lo conocido y una frase puente solo si hay espera real.
9. **Slow lee el diálogo completo**, con la respuesta de Fast marcada como dicha por el asistente, no como hecho.
