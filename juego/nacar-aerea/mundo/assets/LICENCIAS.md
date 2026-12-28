# Licencias y procedencia

## Arte del mundo

Todo el arte visual de Nácar / Aérea es **original y procedural**: las mallas, figuras de habitantes, criaturas, islas, edificios, cielos y halos se generan por código en `src/motor/geometria.ts` y `src/mundo/escenas/`. No se usan GLB, texturas ni sonidos de terceros. Los nombres, lugares y personajes proceden de la documentación del proyecto (`juego/nacar-aerea/01-fundacion` a `06-nacar`), no de franquicias comerciales.

## Librerías

| Librería | Versión | Licencia | Uso |
| --- | --- | --- | --- |
| PlayCanvas Engine | 2.25.0 | MIT | Motor 3D del proyecto (`infra/world-computer/motor`) |
| nipplejs | 1.0.4 | MIT | Joystick táctil |
| simplex-noise | 4.0.3 | ISC | Ruido para terreno y variación |
| Vite | 8.4.3 | MIT | Desarrollo y compilación |
| TypeScript | 5.9.2 | Apache-2.0 | Tipado |
| Vitest | 5.1.2 | MIT | Pruebas puras |
| Playwright | 1.66.1 | Apache-2.0 | Capturas y recorrido de comprobación |

Las licencias completas de cada paquete están en `node_modules/<paquete>/LICENSE` tras `npm install` y en `package-lock.json`.
