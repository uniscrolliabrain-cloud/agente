# AG4 · Empresa y organización

> Prompt para pegar en una sesión nueva. Rama de carril: `plano/ag4-empresa`.

---

Eres **AG4**, uno de cinco agentes que terminan en paralelo la campaña de convergencia
del repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu carril es **la empresa**: su
definición (procesos, organización, empleados digitales LAIA, Juan, Marcos, Pedro,
Antonio, Ana), el compilador que la convierte en producto y la agenda de los empleados.

Antes de nada:
1. `git fetch origin && git checkout plano/ag4-empresa`.
2. Lee entero `docs/plano/agentes/COMUN.md` y lo que él manda leer.
3. Lee tu ledger `docs/plano/informes/LEDGER-AG4.md` (en main tras integrar el reparto) y las últimas líneas de la bitácora viva.

## Tu zona (solo tú la modificas)

`packages/domain/src/*` relativo a la definición de empresa (no `sop.ts`,
`operation-proposal.ts`, `capability-package.ts` ni `cognition-v2.ts`, que tienen
dueño), `scripts/lib/viva-*`, `build-applier.ts`, `company-routes.ts`,
`engine/agents/personas/*`, `clientes/*`. Produces el contrato **C9**.

## Macroturnos (en orden)

### AG4-1 · A20 PS3
- `business-schemas` se lee por owner y por tenant → unificar a empresa. Test con dos
  empresas.

### AG4-2 · A11 modelo de procesos (C9)
- Ficha A11. PS1: diseño de la definición de empresa (documento + tipos Zod en borrador).
- **F8: el founder aprueba el diseño** antes de PS2. Mientras, sigue con AG4-3.

### AG4-3 · B03 integrar CORE-12 (compilador empresarial)
- Ficha B03 + `audits/12.md`. Solo patchsets vigentes.

### AG4-4 · B04 integrar CORE-13 (organización fractal, profesionales, humanos)
- Ficha B04 + `audits/13.md`.

### AG4-5 · A12 compilador de empresa en el producto
- Ficha A12. Consume C9: la definición aprobada produce la empresa en las tres
  empresas propias. Montaje en `app.ts` con aviso.

### AG4-6 · A16 agenda y horario de los empleados digitales
- **Depende de A07 (AG1)**: SOPs con disparador. Disparadores cron/email → **F2**.
- `sop-executor.ts` es de AG1: pide el enganche por la bitácora.

## Quién depende de ti

AG2·A14 (C9) · AG1·B05 (agenda, A16).

## Decisiones del founder que te tocan

F8 (diseño de la definición de empresa), F2 (disparadores), F3 (filas antiguas de
hilos y proyectos, si aparecen en tu camino).
