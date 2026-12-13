# J00 · Auditoría previa a la jardinería

> Campaña de jardinería · Depende de: A01–A22 y B01–B11 cerrados · Rama: `jardineria/j00-auditoria-previa` · Informe: `docs/plano/jardineria/informes/J00.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Abrir la campaña con datos frescos: qué ha cambiado tras los 22 aspectos, qué está vivo, dormido, duplicado o muerto ahora, y la lista de candidatos de cada aspecto J.

## Qué revisar

- docs/plano/informes/A01..A22.md
- docs/inventario/*.md (línea base)
- docs/plano/jardineria/00-CAMPANA.md (métricas)

## Patchsets

- PS1: regenerar el índice de imports de todo el monorepo (incluye dinámicos) y medir la línea base actual.
- PS2: por cada aspecto J01–J18, lista de candidatos con evidencia en docs/plano/jardineria/informes/J00-candidatos.md.
- PS3: preguntas abiertas para el founder (duplicados dudosos, legado que quizá quiera conservar).

## Aceptación

- Lista de candidatos por aspecto, revisada por el founder.
- Ningún cambio de código.

## Prohibido

- Borrar o mover nada en este aspecto.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J00.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
