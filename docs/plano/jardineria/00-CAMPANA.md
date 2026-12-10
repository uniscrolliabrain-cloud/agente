# Campaña de jardinería: refactor, limpieza profunda y documentación nueva

> v1 · 2026-12-09 · **Se ejecuta después** de los 22 aspectos del plano y de los audits pendientes (grupo B)
> (`docs/plano/02-INDICE-ASPECTOS.md`) y **después de una auditoría** (J00).
> Es una campaña abierta: cada aspecto empieza verificando el estado real,
> porque el repo habrá cambiado.

## Objetivo

Dejar el repo **mínimo, claro y sin basura** antes de entrar en la "chicha"
(capacidades, definiciones de empresa, humanización):

- tirar todo lo muerto y lo que la nueva arquitectura ha dejado obsoleto;
- una sola versión de cada pieza;
- ficheros y módulos de tamaño razonable;
- configuración, scripts, tests y CI con lo imprescindible;
- **toda la documentación actual a `legacy/`** y una documentación nueva,
  actual, simple, útil y minimalista;
- **sin perder ninguna capacidad**.

## La regla que manda

**El registro de capacidades (A01, `docs/plano/CAPACIDADES.md` +
`pnpm test:capacidades`) es la puerta de cada patchset.** Si después de un
borrado o refactor algún test de capacidad falla, el patchset no entra. Lo
que no tenga test de capacidad y vaya a desaparecer, primero se le añade test
o se demuestra que nadie lo necesita y el founder lo confirma.

## Línea base (medida el 2026-12-09 sobre `main` `de7378c3`)

| Métrica | Valor |
| --- | --- |
| Servidor (`apps/server/src`, sin tests) | 385 ficheros, 58.376 l |
| Web (`apps/web/src`) | 407 ficheros, 39.206 l |
| `packages/domain` / `workspaces` / `integrations` | 6.782 / 12.839 / 2.325 l |
| `scripts/` | 70 ficheros, 11.195 l; 67 scripts en `package.json` |
| Tests | 399 ficheros, 38.901 l |
| Documentación | 1.911 `.md` en `docs/` + 26 `.md` en la raíz (3.491 en total fuera de `node_modules`) |
| Workflows de CI | 14 |
| Variables de entorno leídas por el servidor | 204 |
| Marcadores `NOMBRE_V1` distintos | 2.044 |
| Fallos/desviaciones abiertos | `docs/inventario/FALLOS.md` |

J19 vuelve a medir y compara.

## Cómo se trabaja

- Lee `docs/plano/01-CONTEXTO-TRANSVERSAL.md` y
  [01-CONTEXTO-JARDINERIA.md](01-CONTEXTO-JARDINERIA.md).
- Índice y orden: [02-INDICE-JARDINERIA.md](02-INDICE-JARDINERIA.md).
- Prompt de arranque: el de `docs/plano/03-PROMPT-ARRANQUE.md` cambiando la
  ruta del aspecto a `docs/plano/jardineria/aspectos/JXX-*.md`.
- Informes en `docs/plano/jardineria/informes/JXX.md`.
