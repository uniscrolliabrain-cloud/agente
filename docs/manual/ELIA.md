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
- Con uno de fuera, lo que se le cuenta va a ese proveedor, con `data_collection: deny` salvo los gratis, y la pantalla lo dice. Si falla, Elia avisa: no cambia de motor por su cuenta.
- Quien dirige ve debajo de cada respuesta qué motor la pensó.

## Variables

| Variable | Si falta |
|---|---|
| `ELIA_URL` | `http://127.0.0.1:11434`. Solo se admite esta máquina |
| `ELIA_MODEL` | `salamandra`, el de casa mientras no se elija otro |
| `ELIA` | Encendida. `0` la apaga |

Sin Ollama la pantalla se abre y dice que está dormida. Contesta a una persona cada vez.

## API

`GET /api/elia` (charla), `POST /api/elia` con `{ "texto", "lugar" }`, `DELETE /api/elia`, `POST /api/elia/despertar`, `GET /api/elia/recuerdos` y `DELETE /api/elia/recuerdos/:id`. Solo quien dirige: `GET` y `POST /api/elia/aprender`, `DELETE /api/elia/aprender/dudas|lecciones/:id`, y `GET` y `PUT /api/elia/motor`. El juego usa la misma ruta y pone en `lugar` dónde está Elia, por ejemplo «junto a la barca, de noche».

## Todavía no

Su figura dentro del juego, su voz, su retrato y el entrenamiento propio. Prueba: `tests/elia.test.ts`.
