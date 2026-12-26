# Auditorías transversales de observabilidad

Informes de solo lectura para contrastar entre auditorías. No se escriben aquí datos de empresa ni valores de secretos.

## Informes

- [2026-12-24 · Código sin uso](2026-12-24-codigo-muerto.md) — inventario con evidencia, huella SHA-256 y nivel de riesgo. Versión para máquina: [`2026-12-24-codigo-muerto.json`](2026-12-24-codigo-muerto.json).
- [2026-12-24 · Duplicados e incoherencias sin web](2026-12-24-duplicados-sin-web.md) — gates, helpers, esquema, notificaciones y capas de observabilidad.
- [2026-12-24 · Multitenant por instalación](2026-12-24-multitenant-por-instalacion.md) — qué código del multitenant compartido puede salir y qué modelo más ligero encaja con un cliente por instalación.
- [2026-12-24 · Anexo técnico multitenant](2026-12-24-multitenant-anexo-tecnico.md) — coste por petición, dependencia de la membership en 25 ficheros, tablas a migrar y riesgos de backup.

## Entrega y preparación para auditar

- [Paquete de entrega 2026-12-24](../entregas/2026-12-24/README.md) — relación de todo el trabajo de ayer y hoy, inventario de archivos, catálogo consolidado de descubrimientos, preparación y prompt para Claude CLI, verificación y [`hallazgos.json`](../entregas/2026-12-24/hallazgos.json).
- Rama de entrega: `informe/auditoria-observabilidad-2026-12-24` (estos informes se redactaron sobre `abc91a3c4` y se entregan con los commits `f89320f41`, `91a282e75` y el merge `abeb92554`).

## Base de la auditoría

- Fecha: 2026-12-24.
- Rama original de redacción: `campaign/sops-empresa`.
- HEAD de redacción: `abc91a3c4` (`origin/main` de entonces: `7b839fa7f`).
- Reauditoría posterior (24-dic, tarde): rama `informe/auditoria-observabilidad-2026-12-24`, con `main` `54db1324c` integrado (`17483b7bf`) y mejoras en `6042093fa`; ver [06 · Reauditoría](../entregas/2026-12-24/06-reauditoria-2026-12-24.md). Las cifras de multitenant se actualizaron allí (`RA-13`).
- El árbol de trabajo ya tenía cambios del bloque 1 anterior (workflows observatorio/certificar, `run-gates.ts`, dashboard de Grafana, README de observabilidad e `ObservabilityApp.tsx`). Esta auditoría no los modifica.
- Solo se han creado ficheros dentro de `docs/observabilidad/auditorias/`. No se ha borrado, renombrado ni editado código.

## Alcance

- Incluido: servidor (`apps/server/src`), `scripts/audits`, raíz (`package.json`, `*.ps1`), servicios y workflows.
- Excluido por instrucción: **todo lo de la web** (`apps/web`, `apps/ui-lab` y el punto 4 del orden propuesto). No se analiza ni se propone borrado allí.
- `docs/legacy/` es evidencia histórica: se usa como pista, no como prueba ni como instrucción.

## Regla de interpretación

**Sin uso no es igual a muerto.** Un fichero sin referencias puede ser andamiaje para una función futura. Ningún informe autoriza un borrado. Los estados separan el andamiaje del código que se puede revisar:

| Estado | Significado |
| --- | --- |
| `andamiaje` | Sin uso hoy, preparado para una función futura. **No borrar.** |
| `sin-uso-revisar` | Sin referencias vivas y sin intención futura localizada. **No borrar sin confirmar** con el responsable. |
| `limpieza` | Clave de `package.json` sin consumidores; no es andamiaje y no cambia el comportamiento. Se quita solo si se autoriza. |
| `no-tocar` | Pieza viva, excluida por alcance o pendiente de datos del servidor. |

## Método reproducible

Cada afirmación de referencia se comprueba con búsquedas sobre ficheros versionados:

```bash
git grep -n -E 'patrón' -- ':!docs/legacy' ':!docs/observabilidad'
git ls-files 'apps/server/src/**/*.ts'
sha256sum <ruta>
```

Así se distingue una referencia real en código, test, script, workflow o configuración de una mención histórica en `docs/legacy/` o en un handoff.
