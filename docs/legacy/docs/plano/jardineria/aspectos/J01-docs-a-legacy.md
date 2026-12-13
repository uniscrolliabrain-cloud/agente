# J01 · Toda la documentación actual a legacy

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j01-docs-a-legacy` · Informe: `docs/plano/jardineria/informes/J01.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Mover la documentación existente a legacy/docs/ sin perder historial ni romper enlaces del código.

## Qué revisar

- docs/ (1.911 .md)
- 26 .md en la raíz (AUDIT-*, INFORME-*, ROADMAP_ACTUAL_DEC8.md, whitepaper.md, readme_actual.md…)
- .md dentro de apps/* y packages/*
- referencias a docs desde código, tests y workflows (grep 'docs/')

## Patchsets

- PS1: inventario de referencias a ficheros de docs desde código/tests/CI (hay tests que leen docs).
- PS2: git mv docs/ → legacy/docs/ y .md sueltos → legacy/root/ (salvo README.md, AGENTS.md, LICENSE, CHANGELOG.md).
- PS3: actualizar referencias o convertir los tests que dependían de documentos en tests de código.
- PS4: legacy/README.md: qué hay, que no es fuente de verdad y cómo buscar.

## Aceptación

- Suite y CI verdes.
- Ningún documento borrado.

## Prohibido

- Editar el contenido de los documentos legacy.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J01.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
