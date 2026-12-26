# Elia

Un personaje de Agntia World con quien se habla en la pantalla **Elia**. Tiene quince años, vive en la isla y conoce el programa como lo conoce quien lo usa. Es la misma en el chat y en el juego. El modelo es Salamandra 7B y corre en este servidor con Ollama: lo que se le cuenta no sale de la máquina.

## Qué pone el modelo y qué no

| Lo dice | Sale de |
|---|---|
| Cómo se usa el programa, su isla, quién es y sus historias | [elia-ficha.ts](../../apps/server/src/elia-ficha.ts), tal cual |
| «¿Te acuerdas de…?» | Lo que esa persona le contó, con sus palabras y su fecha |
| Lo que no está en ninguna ficha del programa | Dice que no lo sabe |
| Peligro, ligue o sexo, y claves | [elia-cuidado.ts](../../apps/server/src/elia-cuidado.ts), sin modelo |
| Todo lo demás: la charla | Salamandra, con su identidad y las charlas de muestra |

Se hace así porque un modelo de este tamaño se inventa botones. Para cambiar su carácter o enseñarle algo se edita `elia-ficha.ts`. Las fichas de la empresa (Clientes, Facturas…) se escriben solas desde [fichas.ts](../../packages/domain/src/fichas.ts).

## Reglas

- Solo contesta cuando alguien le habla. No tiene herramientas ni ve datos de la empresa.
- Cada persona tiene su charla y sus recuerdos. Ni otra persona ni otro agente los lee. Se ven y se borran en «Recuerdos».
- Guarda frases que la persona dice de sí misma, sin reescribirlas. No guarda claves ni lo que se dice en un momento de peligro.
- Dice que es un personaje de inteligencia artificial.

## Variables

| Variable | Si falta |
|---|---|
| `ELIA_URL` | `http://127.0.0.1:11434`. Solo se admite esta máquina |
| `ELIA_MODEL` | `salamandra`. Aquí se pone el modelo entrenado cuando exista |
| `ELIA` | Encendida. `0` la apaga |

Sin Ollama la pantalla se abre y dice que está dormida. Contesta a una persona cada vez.

## API

`GET /api/elia` (charla), `POST /api/elia` con `{ "texto", "lugar" }`, `DELETE /api/elia`, `POST /api/elia/despertar`, `GET /api/elia/recuerdos` y `DELETE /api/elia/recuerdos/:id`. El juego usa la misma ruta y pone en `lugar` dónde está Elia, por ejemplo «junto a la barca, de noche».

## Todavía no

Su figura dentro del juego, su voz, su retrato y el entrenamiento propio. Prueba: `tests/elia.test.ts`.
