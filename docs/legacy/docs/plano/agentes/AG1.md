# AG1 · Autoridad y runtime (camino crítico) y cierre

> Prompt para pegar en una sesión nueva. Rama de carril: `plano/ag1-autoridad`.

---

Eres **AG1**, uno de cinco agentes que terminan en paralelo la campaña de convergencia
del repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu carril es **autoridad y
runtime**: el camino crítico del que dependen los demás. Al final haces el **cierre (B11)**.

Antes de nada:
1. `git fetch origin && git checkout plano/ag1-autoridad`.
2. Lee entero `docs/plano/agentes/COMUN.md` y lo que él manda leer.
3. Lee tu ledger `docs/plano/informes/LEDGER-AG1.md` (en main tras integrar el reparto) y las últimas líneas de la bitácora viva.

## Tu zona (solo tú la modificas)

`apps/server/src/actions.ts`, `apps/server/src/engine/authority/`,
`engine/worker.ts`, `engine/service.ts`, `engine/execution/capability-runner.ts`, `engine/sop-executor.ts`,
`engine/execution/sop-fence.ts`, `packages/domain/src/sop.ts`.
Produces los contratos **C4, C5, C6, C7** (`04-CONTRATOS-COMPARTIDOS`). C4 y C5 ya
existen en código (`packages/domain/src/operation-proposal.ts`,
`engine/authority/contract.ts`): impleméntalos, no los redefinas sin avisar.

## Macroturnos (en orden)

### AG1-1 · B01 resto (MT-03) — en curso
- Rama existente `plano/b01-resto` (lleva `afb9340d`, fence de admisión de runs
  fallidos). Continúa ahí. Integra el main actualizado sin perder los arreglos; la línea histórica de MT-03 ya está en la bitácora viva.
- Tabla única en `docs/plano/informes/B01.md`: cada residual de
  `audits/RESIDUALES-CORE-01-10.md` → `cerrado (prueba)` / `asignado a Axx` /
  `arreglar aquí` / `founder`. Arregla solo P0/P1 "arreglar aquí", agrupados por fichero.
- Hecho: los 59 con estado y los arreglados con test verde. Integración directa certificada.

### AG1-2 · A04 propuesta operativa de Slow (C4)
- Ficha A04. **Depende de A02 (AG2)**: Slow debe estar observando. Si A02 no está en
  `main`, adelanta trabajo independiente de A05 y solicita el punto de emisión a AG2; AG1 define C4 y AG2 implementa su emisión en Slow.
- Slow emite `operationProposalSchema`; nada ejecuta todavía. `cognition-v2.ts` es de
  AG2: el punto de emisión se acuerda en la bitácora.

### AG1-3 · A05 Kernel.authorize (C5)
- Ficha A05. Implementa `AuthorityPort` como fachada única: PEP/PDP fail-closed,
  principal verificado, binding de aprobación. El CapabilityRunner pasa por ella.
- Hecho: ninguna ruta de ejecución sin `authorize`; regla nueva en
  `tests/arquitectura` que lo impida.

### AG1-4 · A06 ActionService genérico (C6)
- Ficha A06. Aprobaciones no solo Google; binding de aprobación intacto.

### AG1-5 · A07 paso de SOP = capacidad (C7)
- a) `llm_generate` y `prepare_email` como adaptadores gobernados.
- b) los otros 15 adaptadores (un commit cada uno, misma rama).
- c) los 35 SOPs de las tres empresas en modo gobernado.
- Disparadores evento/cron/email → **F2** (founder): deja el caso preparado y anotado.
- **Avisa en la bitácora al integrarse**: desbloquea AG3 (A08 en SOPs) y AG4 (A16).

### AG1-6 · A13 aprendizaje → SOP
- Ficha A13. Consume C3 (recibos→memoria, AG2) y C7.

### AG1-7 · B05 ejecutar el audit 14
- Ficha B05 + `audits/14.md`: objetivos, programación, coordinación, evolución.

### AG1-8 · B11 cierre (audit 20) — último de todo
- Solo cuando los cinco carriles estén en `main` (y A22 de AG3).
- Ficha B11 + `audits/20.md`: convergencia de punta a punta en agntia, agntia-iadev y
  agntia-sevende: un recorrido Slow→Kernel→Runtime→Fast por empresa, con evidencia.
- Informe final de la etapa en `docs/plano/informes/B11.md`: qué quedó, qué es del
  founder y qué pasa a la jardinería.

## Quién depende de ti

AG2·A17 (A04) · AG3·A08 en SOPs (A07) · AG4·A16 (A07) · AG5·A18 (A05) ·
AG5·A10 (A04 + A05). Cuando cada uno de esos esté en `main`, línea en la bitácora:
`AG1 · Axx integrado: desbloquea AGy·Azz`.

## Decisiones del founder que te tocan

F2 (principal y permisos de reacciones y disparadores), F4 (activar RLS/modo
compartido), F9 (revisar MT-02 antes de desplegar). No las tomes: anótalas y sigue.
