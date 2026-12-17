# Unidades conversacionales

Fecha: 2026-12-17. Estado: **propuesta, sin implementar ni medir**. Evoluciona «Agntia Cognition Realtime» (rama `docs/cognition-realtime-2026-12-17`); no es un proyecto aparte.

## Idea

Una respuesta no es una llamada a un modelo. Es un proceso de varias inferencias coordinadas que la persona percibe como una sola voz.

Origen: el fundador planteó anticipación, contexto incremental, generaciones solapadas, segmentación semántica y caché de prefijos. Esta propuesta toma la **segmentación como base** y deja las generaciones solapadas como excepción.

## Por qué no cancelar y reiniciar

Con una API normal, el contexto de una inferencia en curso no se puede cambiar. Cancelar por cada novedad añade la latencia que se quiere quitar. Si la respuesta se genera por unidades, lo nuevo entra en la siguiente sin cancelar nada.

## Cómo funciona

Una unidad es una frase, una explicación, una pregunta o una conclusión. Siempre hay una publicándose y, como mucho, una preparada.

1. Al enviar, se fija el contexto de la respuesta: permisos, historial y tarjetas.
2. Un guion de 3 o 4 puntos acompaña a todas las unidades para que no pierdan el hilo.
3. Cada unidad guarda la versión del contexto con la que se generó.
4. Mientras una se publica, se genera la siguiente con la versión más reciente.
5. Si llega algo que cambia la unidad preparada, se descarta y se rehace.
6. Lo publicado no se modifica. Si era falso, la unidad siguiente lo corrige de forma explícita.

En voz, una frase de 15 palabras dura unos 6 segundos: margen para generar la siguiente. En texto hace falta un pequeño búfer de salida.

**Fast Express pasa a ser la primera unidad**, no otro motor. No puede afirmar datos que aún no están en el contexto.

## Cuándo solapar generaciones

Solo si llega algo importante y la unidad preparada ya no sirve. Se genera la nueva en paralelo y se cambia cuando está lista, siempre antes de publicar.

## Protocolo mínimo

| Evento | Función |
|---|---|
| `input.draft` | Lo que la persona está escribiendo |
| `context.append` | Contexto nuevo, con versión y procedencia |
| `unit.ready` | Unidad preparada, con su versión de contexto |
| `unit.published` | Unidad entregada; ya no cambia |
| `response.interrupt` | Parar y descartar lo preparado |

Los demás eventos planteados (`persona.switch`, `floor.hold`, `outcome.append` y otros) se añaden cuando un caso real los pida. Se reutiliza el bus de eventos existente.

## Reglas que no cambian

- Slow propone → Kernel valida → Runtime ejecuta → Fast comunica.
- Anticipar no es ejecutar: el borrador nunca dispara acciones de empresa.
- Un resultado solo se cuenta como hecho si tiene recibo del runtime.
- Si se retira un permiso, se descarta la unidad preparada.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Frases sueltas o repetidas | Guion común y texto ya publicado en cada llamada |
| Límite de Fast: 1.000 llamadas diarias y 4 a la vez por empresa. Con 5 unidades por respuesta, unas 200 respuestas al día | Revisar el límite y contar por respuesta |
| Repetir la preparación en cada unidad: hasta 1.231 viajes a la base de datos (ver [01-EVALUACION.md](01-EVALUACION.md)) | Preparar una vez por respuesta y después solo añadir |
| Perder la caché del proveedor | Lo nuevo, siempre al final |
| Guardar una respuesta a medias | El diario registra unidades publicadas y su versión |

Coste estimado: 5 unidades de 6.000 tokens de entrada a 0,10 $ por millón son unos 0,003 $ por respuesta, sin contar la salida.

## Fuentes revisadas

- [Nuance Labs, dirigir a la persona en directo](https://docs.nuancelabs.ai/talk): por defecto, el contexto nuevo afecta a la respuesta siguiente. `revise` corta y continúa desde lo ya escuchado.
- [vLLM, entrada en streaming](https://vllm.ai/blog/2026-01-31-streaming-realtime): lo nuevo entra entre trozos. Pide modelos entrenados para ello y servidor propio.
- [Stream2LLM](https://arxiv.org/abs/2604.16395): solapa recuperación y lectura del prompt dentro del motor. El «hasta 11 veces» es su mejor caso.

vLLM y Stream2LLM solo aplican si algún día hay GPUs propias.

## Experimento

Requisito previo: preparar el contexto una vez por respuesta (paso 4 del [plan](README.md)).

1. Solo texto, una empresa, detrás de un interruptor.
2. 20 conversaciones: respuesta normal frente a unidades, con el mismo modelo.
3. Medir primera palabra, **primer dato útil**, repeticiones, contradicciones, unidades descartadas y coste.
4. El fundador elige sin saber cuál es cuál si suena a una sola persona.

Se sigue adelante solo si mejora el primer dato útil y no empeora la coherencia. Después, voz.
