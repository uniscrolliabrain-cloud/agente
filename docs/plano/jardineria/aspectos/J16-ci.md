# J16 · CI y workflows

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j16-ci` · Informe: `docs/plano/jardineria/informes/J16.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Dejar los workflows imprescindibles.

## Qué revisar

- .github/workflows (14): ci, vercel-web, deploy-api-certified, deploy, ui-lab*, ux01-visual-gate, company-visual-check, code-pmv-*, configure-prod-db, generate-editorial-images, agrocircle-atlas-parallel (de otro proyecto)

## Patchsets

- PS1: tabla workflow → qué protege, si está vivo, si duplica a otro.
- PS2: retirar los muertos/duplicados con confirmación (agrocircle primero).
- PS3: añadir al CI el test de capacidades y el de documentación generada al día.

## Aceptación

- Cada workflow restante protege algo.
- Deploy certificado intacto.

## Prohibido

- Tocar deploy-api-certified sin el founder.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J16.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
