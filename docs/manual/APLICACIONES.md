# Aplicaciones

La pantalla de aplicaciones funciona como la de un móvil. Está en [escritorio-v1](../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx).

| Gesto | Qué hace |
|---|---|
| Deslizar a los lados | Cambia de página |
| Deslizar hacia abajo, o «Buscar» | Abre el buscador; también se puede preguntar a LAIA |
| Tocar un icono | La aplicación crece desde el icono |
| Tocar una carpeta | Se abre encima, desde su sitio |
| Mantener pulsado | Ordenar: se arrastra, también a otra página. Con teclado, las flechas |

El orden se guarda en cada navegador. La tarjeta de hoy solo enseña la fecha y los avisos de las [fichas](FICHAS.md).

## Añadir o terminar una aplicación

Todo está en [catalogo.ts](../../apps/web/src/workspaces/escritorio-v1/catalogo.ts): nombre, dibujo y qué abre. Una aplicación sin terminar usa `falta`, va en una carpeta y dice qué le falta. Hoy no hay ninguna. Las que solo guardan cosas son [fichas](FICHAS.md): basta con describirlas.

## Logos

Un archivo por aplicación en `logos/<id>.webp`. Mientras no esté, sale un dibujo con los colores de la marca. Se preparan con `python3 scripts/logos-apps.py <carpeta>`, que recorta, reduce y avisa de los que faltan. Las esquinas las redondea la pantalla.

Pruebas: `apps/web/tests/escritorio.test.ts`.
