# AG3 · Capacidades y repos hijos

> Prompt para pegar en una sesión nueva. Rama de carril: `plano/ag3-capacidades`.

---

Eres **AG3**, uno de cinco agentes que terminan en paralelo la campaña de convergencia
del repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu carril es **capacidades**:
que ninguna se pierda, que todas estén registradas y probadas, y que las de los repos
hijos se instalen en el padre como paquete. Al final haces **A22** (limpieza).

Antes de nada:
1. `git fetch origin && git checkout plano/ag3-capacidades`.
2. Lee entero `docs/plano/agentes/COMUN.md` y lo que él manda leer.
3. Lee tu ledger `docs/plano/informes/LEDGER-AG3.md`, `docs/plano/CAPACIDADES.md` y las
   últimas líneas de la bitácora.

## Tu zona (solo tú la modificas)

`apps/server/src/engine/capabilities/*`, `tests/capacidades/*`,
`docs/plano/CAPACIDADES.md`, `packages/integrations/*`, `computer.ts`.
Produces los contratos **C1** (registro) y **C8** (paquete de capacidad,
`packages/domain/src/capability-package.ts`). `capability-runner.ts` y
`sop-executor.ts` son de AG1: pide los puntos de enganche por la bitácora.

## Repos hijos (solo lectura, sin órdenes)

`agntia-webstudio` y `agntia-ciberseguridad` desarrollan capacidades verticales con
sus propios agentes; **no saben uno del otro**. Léelos para el cargador y B06, pero
no les escribas, no les dejes instrucciones y no toques sus ramas. Lo que necesites
de ellos: al informe, para el founder.

## Conectores externos

Consulta las evidencias de `campaign/external-infrastructure-readiness` antes de
trabajar con proveedores. No repitas certificaciones ni edites adaptadores que
Codex tenga abiertos; pide el handoff en la bitácora.

## Macroturnos (en orden)

### AG3-1 · A01-bis cobertura completa
- Los 32 SOPs individuales pendientes: un fichero de test por empresa con el arnés.
- Resto de "Por cubrir" de `CAPACIDADES.md` (20 herramientas V1, RAG, voz, Code,
  Observer, leads, legado): un fichero por área; columna "Modo" en todas.
- Hecho: "Por cubrir" vacío o cada fila con motivo de no cobertura.

### AG3-2 · A08 instalación desde paquete (C8)
- PS1–PS3 ya: cargador, validación C8, registro y activación por bundle, sin SOPs.
- Uso de capacidades instaladas en pasos de SOP: **depende de A07 (AG1)**; hazlo
  cuando A07 esté en `main` (mismo macroturno o uno corto aparte).

### AG3-3 · A09 skills de la VM como capacidades
- Ficha A09. Consume C1, C7, C8. Sin herramientas ejecutables para modelos.

### AG3-4 · B06 ejecutar el audit 15 (repos hijos y verticales)
- Ficha B06 + `audits/15.md`. Toca `sop-executor.ts` solo a través de AG1.

### AG3-5 · B08 auditar y ejecutar el 16 (integraciones, canales, proveedores)
- Ficha B08 + `audits/16.md`. Proveedores de voz/canales: coordina con AG5 en la
  bitácora (la superficie es suya, el registro tuyo).

### AG3-6 · A22 limpieza de muertos confirmados — último del carril
- **Depende de A10 (AG5, V1 retirado) y de la confirmación del founder.**
- Lista candidata con evidencia (sin importadores, sin rutas, sin tests, fuera de la
  lista protegida); el founder marca qué se borra. Solo eso se borra.
- `pnpm test:capacidades` verde antes y después: borrar nunca quita una capacidad.

## Quién depende de ti

AG5·A10 (A01-bis) · AG1·B11 (A22).
