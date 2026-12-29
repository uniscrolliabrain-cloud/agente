# El libro de Agntia

Una wiki dentro de la aplicación que explica todo el software. Tiene nueve partes y varios miles de páginas. Se busca, se navega por enlaces, se le pregunta a LAIA y se descarga como ebook.

## De dónde sale

`scripts/libro/generar.ts` lee el repositorio y escribe `dist/libro/libro.json`. Se ejecuta en `pnpm build:server`, así que cada versión publicada lleva su libro. Tarda unos segundos y no llama a ningún modelo ni a la red. Si fallara, la versión sale igual, sin libro.

| Parte | De dónde |
|---|---|
| Empieza aquí, y lo sencillo de aplicaciones y agentes | A mano, en `packages/domain/src/libro-textos.ts` |
| Fichas de la empresa | `packages/domain/src/fichas.ts` |
| Lo que saben hacer los agentes | Las herramientas del chat y las capacidades registradas |
| Recetas | `clientes/agntia/sops.ts` |
| El juego | Los datos de sus zonas, criaturas, vecinos, misiones, piezas y sonidos |
| Documentos e historia | Los `.md` del repositorio, menos `docs/legacy` |
| Por dentro | Cada archivo de código con sus funciones, y cada ruta, aviso, interruptor y caja de datos |
| Lo que está comprobado | El nombre de cada prueba |

## Quién ve qué

Todos ven lo que explica cómo se usa. Lo que explica el programa por dentro, sus documentos y sus recetas, solo quien fundó Agntia. Lo decide el servidor (`apps/server/src/libro-routes.ts`), también para los agentes. De un interruptor sale el nombre, nunca su valor, y el generador no lee archivos de claves.

## Los agentes

`libro_buscar` y `libro_abrir` para todos; `libro_codigo` lee o busca en el código real y solo se ofrece a quien fundó Agntia. Son de lectura. Preguntar gasta lo mismo que cualquier mensaje; leer y buscar en la pantalla no gasta.

## Cambiarlo

- **Una aplicación nueva** necesita su explicación en `libro-textos.ts`, salvo que sea una ficha. Si falta, falla `tests/libro.test.ts`.
- **Un archivo nuevo** se explica con el comentario de su primera línea.
- **Verlo en local:** `npx tsx scripts/libro/generar.ts`.
