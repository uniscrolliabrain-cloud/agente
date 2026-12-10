# J11 · Web: una versión de cada cosa

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j11-web` · Informe: `docs/plano/jardineria/informes/J11.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Limpiar la web: muertos, duplicados, demo y componentes.

## Qué revisar

- 24 ficheros sin uso (docs/inventario/06 §4)
- components/command-center, command-center-editorial-legacy, command-center-editorial
- demo/router.ts (2.273 l en demo/)
- apps/web/src/lib/connected-spaces.ts

## Patchsets

- PS1: borrar muertos confirmados.
- PS2: un solo centro de mando (el editorial).
- PS3: revisar la demo: que solo cubra lo que la web pinta; decidir con el founder la demo pública.
- PS4: QA canónica y piloto verdes.

## Aceptación

- Sin vistas duplicadas.
- QA verde.

## Prohibido

- Cambiar la estética aprobada.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J11.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
