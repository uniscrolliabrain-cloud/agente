# Hojas de cálculo

Motor de las hojas de la empresa y cómo usarlo desde una interfaz. La pantalla **Hojas de cálculo** (`apps/web/src/workspaces/hojas-v1`) ya lo usa.

- Cliente: `apps/web/src/api/hojas.ts`. Cálculo: `packages/domain/src/hoja-calculo.ts`, el mismo para la pantalla y para los agentes. Ejemplo en memoria: `apps/web/src/demo/hojas.ts`.
- Una hoja es privada de quien la crea hasta que la comparte. Compartida, toda la empresa puede verla y cambiarla; solo quien la creó la borra o deja de compartirla.

## Datos

```json
{ "id": "…", "title": "Presupuesto enero", "shared": false, "mine": true, "version": 3, "updatedAt": "…",
  "tabs": [{ "id": "…", "name": "Enero", "cells": { "A1": { "v": "Cliente", "b": true }, "D2": { "v": "1.200 €" }, "D10": { "v": "=SUMA(D2:D9)" } } }] }
```

`v` es lo escrito tal cual, `b` negrita, `i` cursiva y `f` el fondo (`lila` u `oro`). Solo se guardan las celdas con algo.

## Acciones

| Acción | Función |
|---|---|
| Ver las hojas | `listSheets()` → `items` (sin celdas) |
| Abrir | `readSheet(id)` |
| Crear | `createSheet({ id: crypto.randomUUID(), title, tabs: [{ id: crypto.randomUUID(), name: "Enero", cells: {} }] })` |
| Guardar | `saveSheet(id, version, { tabs })` |
| Cambiar el nombre | `saveSheet(id, version, { title })` |
| Compartir / dejar de compartir | `saveSheet(id, version, { shared: true })` / `false` |
| Borrar | `removeSheet(id)` |

Cada guardado devuelve la `version` siguiente: úsala en el próximo. Si responde `409`, alguien la ha cambiado y hay que volver a abrirla. Para guardar solo, espera cerca de un segundo sin cambios y no lances dos guardados a la vez.

## Calcular y enseñar

```ts
const value = calculate(tab.cells);        // una vez por cambio
show(value("D10"));                        // "9.350 €"
value("D10").error;                        // true si la fórmula falla
```

| Función | Para qué |
|---|---|
| `put(cells, "B2", { v, b, i, f })` | Cambiar una celda. Devuelve celdas nuevas; guarda las anteriores para «Deshacer». |
| `shift(texto, columnas, filas)` | Copiar una fórmula a otra celda moviendo sus referencias. |
| `size(cells)` | Cuántas filas y columnas enseñar (mínimo 12 × 5). |
| `series(cells, columna)` | Datos para una gráfica, sin la fila de total. |
| `toCsv(cells)` | Descargar para Excel. |
| `at("D2")` / `nameOf(3, 1)` | Pasar de nombre a posición y al revés. |

Fórmulas: `+ - * / ^ %`, comparaciones, `&`, `SUMA`, `PROMEDIO`, `MAX`, `MIN`, `CONTAR`, `CONTARA`, `SI`, `REDONDEAR`, `SUMAR.SI` y `CONTAR.SI`. Los datos se separan con `;`. También valen los nombres en inglés.

Avisos: `#DIV/0`, `#CICLO`, `#VALOR`, `#NOMBRE`, `#NUM`, `#ERROR`.

## Límites

Columnas A–Z, 500 filas, 20 pestañas y 10.000 celdas por hoja; 300 hojas por persona.

## Desde el chat

Cualquier agente puede ver, crear y cambiar hojas cuando se lo pides (`apps/server/src/hojas-tools.ts`). Ve las tuyas y las que te han compartido. No puede borrarlas ni compartirlas. Lo que hace queda en su memoria con su nombre.
