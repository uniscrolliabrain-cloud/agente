# Conversación continua por unidades

Actualizado: 2026-12-18. Estado: **diseño conceptual cerrado; sin implementar ni medir**. Reúne las ideas del fundador y las revisiones de GPT y Claude. Evoluciona «Agntia Cognition Realtime» (rama `docs/cognition-realtime-2026-12-17`); no abre otra campaña.

## Principio

**La continuidad de la conversación pertenece al runtime, no al modelo de lenguaje.**

Se puede cambiar de modelo, recibir conocimiento o resultados nuevos, cambiar de interlocutor o pasar de texto a voz sin perder el hilo. Una respuesta es un proceso de una o varias inferencias, y cada una hereda el contexto y lo ya dicho.

## Arquitectura

```text
Entrada continua        escritura · voz · anticipación opcional
        ↓
Contexto versionado     preparado una vez: identidad · permisos · historial · RAG
        ↓
Fast adaptativo         una inferencia por defecto
        ↓
Unidades, si hacen falta    primera (Express) → siguientes, con contexto nuevo → cierre
        ↓
Control de publicación  sin modelo: vigencia · recibos · duplicados · orden
        ↓
Chat · voz · avatar
```

## Unidades

Una unidad puede ser una frase, un párrafo, una explicación completa o una pregunta.

| Situación | Unidades |
|---|---|
| Conversación sencilla | Una inferencia |
| Conversación compleja | Varias |
| Trabajo de empresa | Según llegan resultados verificados |
| Voz y avatar | Más cortas: una sonando y otra preparada |

El sistema decide si necesita más de una según la complejidad, los resultados pendientes y el canal. Si son varias, comparten un guion breve y el texto ya publicado.

**Express es la primera unidad**: una forma de responder, no un motor. Puede usar otro modelo si las mediciones lo justifican. No afirma datos que aún no están en el contexto.

## Contexto versionado

Se prepara una vez por respuesta y después solo se le añade. Cada unidad guarda su versión y **qué elementos del contexto ha usado**.

Una versión nueva no invalida por sí sola la unidad preparada:

| Cambio | Unidad preparada |
|---|---|
| Permiso retirado o identidad cambiada | Se descarta siempre |
| Cambia o se revoca un elemento que usó | Se rehace |
| Llega un resultado que contradice lo que dice | Se rehace |
| Llega algo que no le afecta | Se publica; lo nuevo entra en la siguiente |

Si no se puede saber si le afecta, se rehace. Lo publicado no se modifica: si era falso, la unidad siguiente lo corrige de forma explícita.

## Control de publicación

Comprobaciones inmediatas, sin modelo: vigencia, permisos, recibos de los resultados, repetición y orden.

Slow no bloquea la publicación: es más lento, atiende por orden de llegada y tiene 100 llamadas diarias por empresa. Puede revisar después, y lo importante se corrige en la unidad siguiente.

## Generaciones solapadas

Preparar la siguiente unidad mientras se publica la actual ya es solapar. Generar dos versiones de la misma unidad solo se justifica si llega algo importante y la preparada ya no sirve. Se cambia antes de publicar, nunca después.

## Anticipación mientras se escribe

Optimización experimental, cancelable y solo cognitiva: intención, interlocutor probable y búsqueda de contexto. Nunca ejecuta acciones de empresa antes de enviar.

## Reuniones de empleados digitales

Comparten el sistema, no el contexto. Cada participante conserva su memoria y sus permisos. Es común solo lo que se dice en la sala.

## Protocolo mínimo

| Evento | Función |
|---|---|
| `input.draft` | Lo que la persona está escribiendo |
| `context.append` | Contexto nuevo, con versión y procedencia |
| `unit.ready` | Unidad preparada, con versión y elementos usados |
| `unit.published` | Unidad entregada; ya no cambia |
| `response.interrupt` | Parar y descartar lo preparado |

Se reutiliza el bus de eventos existente. Los demás se añaden cuando un caso real los pida.

## Reglas que no cambian

- Slow propone → Kernel valida → Runtime ejecuta → Fast comunica.
- Anticipar no es ejecutar.
- Un resultado solo se cuenta como hecho si tiene recibo del runtime.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Multiplicar llamadas. Fast tiene 1.000 diarias y 4 a la vez por empresa | Una inferencia por defecto |
| Repetir la preparación en cada unidad: hasta 1.231 viajes a la base de datos con datos de prueba ([01-EVALUACION.md](01-EVALUACION.md)) | Preparar una vez por respuesta |
| Frases sueltas o repetidas | Guion común y control de publicación |
| Perder la caché del proveedor | Lo nuevo, siempre al final |
| Guardar una respuesta a medias | El diario registra las unidades publicadas y su versión |

## Orden

1. **Medir** los tiempos reales del circuito actual.
2. **Preparar el contexto una sola vez** y reducir los viajes a la base de datos.
3. **Express** como primera unidad.
4. **Unidades variables con contexto incremental.** Van juntas: sin contexto nuevo, partir la respuesta solo añade llamadas.
5. **Solapar versiones** de una unidad, solo si los datos lo piden.
6. **Voz y avatares.**

La anticipación al escribir se prueba después del paso 2, como experimento independiente.

## Medición

| Qué | Para qué |
|---|---|
| Primera palabra | Reacción |
| **Primer contenido útil** | Valor real |
| Pausas entre unidades | Fluidez |
| Repeticiones y contradicciones | Coherencia |
| Unidades descartadas | Trabajo perdido |
| Coste total por respuesta | Viabilidad |

Prueba: 20 conversaciones en texto, en una empresa y detrás de un interruptor. Mismo modelo, respuesta normal frente a unidades. El fundador elige sin saber cuál es cuál si suena a una sola persona. Se sigue solo si mejora el primer contenido útil sin perder coherencia.

## Fuentes revisadas

- [Nuance Labs](https://docs.nuancelabs.ai/talk): por defecto, el contexto nuevo afecta a la respuesta siguiente. `revise` corta y continúa desde lo ya escuchado.
- [vLLM, entrada en streaming](https://vllm.ai/blog/2026-01-31-streaming-realtime): lo nuevo entra entre trozos. Pide modelos entrenados para ello y servidor propio.
- [Stream2LLM](https://arxiv.org/abs/2604.16395): solapa recuperación y lectura del prompt dentro del motor. El «hasta 11 veces» es su mejor caso.

vLLM y Stream2LLM solo aplican si algún día hay GPUs propias.
