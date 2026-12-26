# Circuito completo: 12 tareas en paralelo

Objetivo: que una persona pueda recorrer en la web lo que promete el README: Slow propone, el Kernel autoriza, el Runtime ejecuta y Fast comunica.

- Rama base: `campaign/circuito-completo/base`. Nadie trabaja en ella salvo integración.
- Rama de cada agente: `campaign/circuito-completo/c01` a `c12`, ya creadas desde la base.
- Contratos: [`packages/domain/src/circuito.ts`](../../../../packages/domain/src/circuito.ts). Es la única definición de los datos que cruzan servidor y web.
- Las rutas, puertos y componentes nuevos ya están conectados. Mientras no se construyen responden `501 CIRCUITO_PENDIENTE` o no muestran nada.

## Reglas comunes

1. Lee `AGENTS.md`, este archivo y tu ficha. Trabaja solo en tu rama.
2. Modifica solo los archivos de tu ficha. Puedes crear archivos nuevos. `app.ts`, `runtime.ts`, `useChat.ts`, `App.tsx`, `connected-spaces.ts`, `cognition-v2-routes.ts` y `circuito.ts` son de integración.
3. Si necesitas cambiar un contrato o un archivo ajeno, no lo cambies ni hagas una copia. Escribe en tu PR, bajo «Pido a integración», el archivo, el cambio exacto y el motivo. Sigue con lo demás.
4. La empresa, la persona y el rol salen de la sesión, nunca del cuerpo, la URL ni el modelo. Revisa el permiso antes y después de leer. Sin permiso o sin dato, dilo; nunca muestres datos de ejemplo en sesión real.
5. No actives nada en producción: ni secretos, ni variables, ni empresas, ni despliegues. No fusiones tu PR.
6. Usa lo que ya existe: kernel, runtime, almacén, bus y registro de capacidades. No crees otro sistema paralelo.

## Cuándo está terminada una tarea

- Una persona puede usarla desde la pantalla, o LAIA la usa en un turno real. Código que nadie llama no cuenta.
- Hay pruebas en `tests/circuito/cNN-*.test.ts` con `node:test` (no `vitest`), con la aplicación real, dos empresas, una persona sin permiso y un fallo. `tests/capacidades/harness.ts` ya prepara dos empresas.
- `pnpm circuito CNN` dice LISTO.
- El PR va en borrador **contra la rama base**, no contra `main`, con título `CNN: ...`, y la comprobación `unit` está en verde. Esa es la suite completa. El fallo de «Workers Builds» es conocido y no cuenta.
- El PR dice qué funciona, qué no, qué pruebas pasaron y qué no se ejecutó. Un trabajo a medias bien explicado se integra; uno que dice estar completo sin estarlo retrasa a todos.

## Orden de integración

C01, C02, C06 a C08, C04 y C05, C09, C03, C10, C12 y C11. Nadie tiene que esperar a otro para empezar.
