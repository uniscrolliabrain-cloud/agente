# J13 · Scripts y package.json

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j13-scripts` · Informe: `docs/plano/jardineria/informes/J13.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Dejar solo los scripts operativos vivos.

## Qué revisar

- scripts/ (70)
- package.json (67 scripts)
- scripts/migrate-*, backfill-*, drop-* (migraciones puntuales)
- scripts/lib/viva-*, bootstrap-agency (sustituidos por el compilador de A12)

## Patchsets

- PS1: clasificar: operación vigente / migración ya aplicada / sustituido / muerto.
- PS2: migraciones aplicadas → legacy/scripts/; sustituidos y muertos → borrar con confirmación.
- PS3: package.json solo con scripts vivos; documentarlos en docs/DESARROLLO.

## Aceptación

- Cada script restante tiene uso.
- CI verde.

## Prohibido

- Borrar backup/restore/rollback/release.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J13.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
