# Elia

Un personaje de Agntia World con quien se habla en la pantalla **Elia**. Tiene quince años, vive en la isla y conoce el programa como lo conoce quien lo usa. Es la misma en el chat y en el juego. De serie piensa con Salamandra 7B, en este servidor con Ollama, y lo que se le cuenta no sale de la máquina. Quien dirige puede cambiarle el motor.

## Qué pone el modelo y qué no

| Lo dice | Sale de |
|---|---|
| Cómo se usa el programa, su isla, quién es y sus historias | [elia-ficha.ts](../../apps/server/src/elia-ficha.ts), contado por ella |
| «¿Te acuerdas de…?» | Lo que esa persona le contó, con sus palabras y su fecha |
| Lo que no está en ninguna ficha del programa | Se le recuerda que no lo sabe, y se apunta |
| Peligro, ligue o sexo, y claves | [elia-cuidado.ts](../../apps/server/src/elia-cuidado.ts), sin modelo |
| Todo lo demás: la charla | Salamandra, con su identidad y las charlas de muestra |

Contesta siempre el modelo con sus palabras; las fichas, las lecciones y los recuerdos son apuntes que lee antes. Lo único fijo es lo de peligro y límites. Puede equivocarse, sobre todo con Salamandra: es lo que se ha querido, para que la charla no se corte. Para cambiar su carácter o enseñarle algo se edita `elia-ficha.ts`. Las fichas de la empresa (Clientes, Facturas…) se escriben solas desde [fichas.ts](../../packages/domain/src/fichas.ts).

## Cómo piensa

Salamandra es pequeña: pone las palabras. Lo demás lo hace el código, sin gastar modelo ([elia-mente.ts](../../apps/server/src/elia-mente.ts)):

1. **Escucha.** Mira qué le hacen: saludo, pena, idea, reto, encargo…
2. **Color.** Seis polos (explora, aplica, genera, comprueba, expande, protege). Si la charla se va entera a uno, ella tira al contrario.
3. **Marco.** Elige una de las 13 maneras de mirar que ya usaba el diario ([selector.ts](../../apps/server/src/engine/longitudinal/selector.ts)). En un saludo o una pena, ninguna.
4. **Grafo.** Une lo de ahora con lo que esa persona contó antes y con sus historias. Una corrección tapa el dato viejo.
5. **Voz.** Coge de [elia-frases.ts](../../apps/server/src/elia-frases.ts) y [elia-voz.ts](../../apps/server/src/elia-voz.ts) solo lo que toca el tema. El catálogo entero no va nunca al modelo.
6. **Se oye antes de hablar.** Se le ocurren hasta tres respuestas, las juzga y dice la mejor. Si ninguna vale, dice una frase suya de ese tema.

Quien dirige lo ve en «Por dentro», debajo de cada respuesta. `ELIA_MENTE=0` vuelve a la Elia de antes sin perder nada.

Las historias que cuenta cuando se le pide «una historia» son las escritas en su ficha, tal cual. Que no es humana y que los impuestos son de Juan lo dice siempre.

Límite medido: Salamandra admite 8.192 tokens y aquí se usan 4.096, porque con 8.192 Ollama se quedó sin memoria. Diez mil no caben hoy. Contesta en 4 a 18 segundos.

## Cicerone del juego

En Gaming, el botón «Elia» lleva hasta ella. Si le piden un plan, propone uno de [planes.ts](../../packages/domain/src/planes.ts) y sale «Vamos», que lleva al sitio o empieza la misión. No repite plan hasta enseñarlos todos. Solo habla si le hablan. Para añadir un plan se escribe en ese archivo; `apps/web/tests/planes.test.ts` comprueba que el sitio existe.

## Reglas

- Solo contesta cuando alguien le habla. No tiene herramientas ni ve datos de la empresa.
- Cada persona tiene su charla y sus recuerdos. Ni otra persona ni otro agente los lee. Se ven y se borran en «Recuerdos».
- Guarda frases que la persona dice de sí misma, sin reescribirlas. No guarda claves ni lo que se dice en un momento de peligro.
- Dice que es un personaje de inteligencia artificial.

## Acompañar y aprender

- El botón de la pluma, arriba, abre Elia desde cualquier pantalla. Ella sabe desde cuál (`pantalla`) y contesta «¿qué hago aquí?». Volver lleva al mismo sitio.
- Cuando habla de una pantalla sale «Llévame». Solo navega.
- Si no sabe algo del programa, la pregunta se apunta sin el nombre de quien la hizo. Quien dirige la contesta en «Recuerdos › Enseñar a Elia» y desde entonces la sabe para toda la empresa.

## Motores

En «Recuerdos › Cambiar de motor» o en «Ajustes › Modelos», quien dirige elige entre los modelos de Ollama, los gratis y los de OpenRouter ([motores.ts](../../apps/server/src/motores.ts)). Vale para toda la empresa y se guarda en la base.

- Con uno de casa, lo del programa se dice tal cual está en la ficha. Uno de fuera lo cuenta con sus palabras, solo con lo que dice la ficha.
- Los límites, los recuerdos, las historias y lo aprendido son iguales con todos.
- Con uno de fuera, lo que se le cuenta va a ese proveedor, con `data_collection: deny` salvo los gratis, y la pantalla lo dice. Si falla uno gratis, contesta otro gratis; si falla uno de pago, Elia avisa y no cambia por su cuenta.
- Quien dirige ve debajo de cada respuesta qué motor la pensó.

## Hacer caso

- Con un modelo de fuera no se le dan frases hechas ni marcos (`FIJO_GRANDE`): solo quién es, la charla y los recuerdos que vengan a cuento.
- `ordenDe` (`packages/domain/src/planes.ts`) entiende «sígueme», «quédate» y «llévame». En el juego su cuerpo obedece al momento; las palabras llegan después.

## Variables

| Variable | Si falta |
|---|---|
| `ELIA_URL` | `http://127.0.0.1:11434`. Solo se admite esta máquina |
| `ELIA_MODEL` | El gratis de NVIDIA si está `ENVIDIA_API`; si no, `salamandra`, el de casa |
| `ELIA_MENTE` | Encendida. `0` contesta como antes |
| `ELIA_CLEAN_ROOM` | Clean room encendido; `0` recupera el flujo legado |
| `ELIA` | Encendida. `0` la apaga |

Sin Ollama la pantalla se abre y dice que está dormida. Contesta a una persona cada vez.

## API

`GET /api/elia` (charla), `POST /api/elia` con `{ "texto", "lugar" }`, `DELETE /api/elia`, `POST /api/elia/despertar`, `GET /api/elia/recuerdos` y `DELETE /api/elia/recuerdos/:id`. Solo quien dirige: `GET` y `POST /api/elia/aprender`, `DELETE /api/elia/aprender/dudas|lecciones/:id`, y `GET` y `PUT /api/elia/motor`. El juego usa la misma ruta y pone en `lugar` dónde está Elia, por ejemplo «junto a la barca, de noche».

## Todavía no

Su voz, su retrato, contextos de 10.000 tokens y el entrenamiento propio. Pruebas: `tests/elia.test.ts` y `tests/elia-mente.test.ts`.


## Modo modelo original (clean room)

Por defecto, Elia funciona en **clean room**: el modelo seleccionado recibe únicamente el mensaje actual del usuario. No se inyectan identidad/personaje, instrucciones propias, ejemplos, RAG, recuerdos, lecciones, historial, contexto de pantalla ni notas cognitivas. Tampoco se guardan recuerdos nuevos. La conversación se conserva para mostrarla en la interfaz, pero no se envía al modelo.

El modo se puede desactivar con `ELIA_CLEAN_ROOM=0`; eso devuelve el flujo legado completo. No se borran fichas, recuerdos, lecciones ni conversaciones.

Cada fuente está separada y permanece apagada salvo activación explícita:

| Variable | Fuente | Valor inicial |
|---|---|---|
| `ELIA_CONTEXT_IDENTITY` | Identidad, biografía y personalidad añadidas | OFF |
| `ELIA_CONTEXT_EXAMPLES` | Ejemplos de conversación | OFF |
| `ELIA_CONTEXT_RAG` | Fichas y recuperación documental | OFF |
| `ELIA_CONTEXT_MEMORY` | Recuerdos privados recuperados | OFF |
| `ELIA_CONTEXT_LESSONS` | Lecciones enseñadas | OFF |
| `ELIA_CONTEXT_HISTORY` | Historial de conversación enviado al modelo | OFF |
| `ELIA_CONTEXT_COGNITION` | Notas del módulo cognitivo | OFF |
| `ELIA_CONTEXT_USER` | Nombre, lugar y pantalla | OFF |
| `ELIA_CONTEXT_AUTO_LEARN` | Guardar recuerdos nuevos | OFF |

Para activar una fuente concreta, establece su variable en `1`. Los cambios de entorno requieren reiniciar el proceso servidor. Las capas apagadas siguen almacenadas y se pueden reactivar sin reconstruirlas.

El modo clean room no altera los pesos, el tokenizer ni el modelo seleccionado. Tampoco elimina el alineamiento o las instrucciones que ya formen parte del propio checkpoint o del proveedor. Para certificar que se está usando el modelo español original, hay que comprobar el identificador y el hash de los pesos descargados: este cambio aísla el contexto de Agntia, no sustituye ni deshace un fine-tuning previo.

La seguridad del proveedor/modelo y los controles de infraestructura (autenticación, límites de petición, rate limiting y validación de entrada) permanecen activos. También siguen activos los filtros de seguridad del servidor ante peligro, contenido sexual/romántico inapropiado para una menor, credenciales/datos sensibles y respuestas crueles. Estos filtros no se envían como prompt ni añaden contexto al modelo: actúan antes de llamarlo o al validar su salida.
