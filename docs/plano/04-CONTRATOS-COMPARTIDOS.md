# Contratos compartidos entre aspectos

> Lo que da cohesión al desarrollo. Un aspecto **produce** un contrato y
> otros lo **consumen**. Reglas:
> - El productor lo define primero, lo documenta en la ruta indicada y lo
>   cubre con tests antes de que nadie lo consuma.
> - Un consumidor **no** redefine ni amplía un contrato ajeno: si necesita
>   un cambio, lo pide en la [bitácora](informes/BITACORA.md) y lo hace el
>   productor (o el founder decide).
> - Cambiar un contrato ya consumido exige actualizar a todos sus
>   consumidores en la misma rama o versionarlo.
>
> **Ya escritos en código (2026-12-09), con tests en `tests/contratos/`:**
> C1 (arnés `tests/capacidades/harness.ts`, `pnpm test:capacidades`,
> [CAPACIDADES.md](CAPACIDADES.md)), C4 (`packages/domain/src/operation-proposal.ts`),
> C5 (interfaz `apps/server/src/engine/authority/contract.ts` + `authorityDecisionSchema`),
> C8 (`packages/domain/src/capability-package.ts`). Constrúyelos **contra esos
> ficheros**, no contra la prosa.

| ID | Contrato | Lo produce | Dónde vive | Lo consumen |
| --- | --- | --- | --- | --- |
| C1 | **Registro de capacidades** (`CAPACIDADES.md` + `pnpm test:capacidades`) | A01 (arnés y 2 ejemplos ya escritos; A01 completa) | `docs/plano/CAPACIDADES.md`, `tests/capacidades/` | **todos**; puerta de la fase 2 |
| C2 | **Observación de Slow** (qué se encola, cuándo, con qué identidad y presupuesto) | A02 | `engine/cognition/v2/slow-observation.ts` | A03, A04, A14, A15 |
| C3 | **Memoria desde recibos** (tipos de evento → tipo de memoria) | A03 | proyector nuevo en `engine/cognition/v2/` | A13, A14 |
| C4 | **Propuesta operativa** (`operationProposalSchema`: target SOP / capacidad, proponente, input, evidencia) | A04 (esquema ya escrito; A04 lo conecta a Slow) | `packages/domain/src/operation-proposal.ts` | A05, A10, A15, A17, A18, B05 |
| C5 | **Puerta de autoridad** (`AuthorityPort.authorize/decide`, `authorityDecisionSchema`) | A05 (interfaz ya escrita; A05 la implementa) | `apps/server/src/engine/authority/contract.ts` | A06, A07, A10, A18, B05, B09 |
| C6 | **Aprobación genérica** (propuesta = `capabilityId` + input, hash de revisión) | A06 | `apps/server/src/actions.ts` | A18, J09 |
| C7 | **Paso de SOP = capacidad** (esquema del paso y adaptadores gobernados) | A07 | `packages/domain/src/sop.ts`, `engine/execution/sop-fence.ts` | A08, A09, A13, A16, B06 |
| C8 | **Paquete de capacidades** (manifiesto + ejecutores, `validateCapabilityPackage`) | A08 (contrato ya escrito; A08 hace el cargador) | `packages/domain/src/capability-package.ts` | A09, B06, B08 |
| C9 | **Definición de empresa** (`companyDefinitionSchema`) | A11 | `packages/domain/src/` + `docs/plano/DEFINICION-EMPRESA.md` | A12, A14, A16, B04, J14 |
| C10 | **Visibilidad de conocimiento** (privado / rol / empresa vía PDP) | A14 | `engine/authz/policies.ts`, `cognition-v2.ts` | A15, A17 |
| C11 | **Presupuesto de latencia de Fast** (cifras de `cognition_turn_timing`) | existente (founder) | `engine/cognition/v2/runtime.ts` | A02, A10, A15, B02 — nadie lo empeora |

## Contratos existentes que nadie debe romper

| Contrato | Dónde | Por qué |
| --- | --- | --- |
| Tenant solo desde la sesión | `tenant-scope.ts`, PEP | aislamiento multiempresa |
| PDP fail-closed + `OWNER_SELF_READ_V1` | `engine/authz/*` | ninguna lectura sin regla |
| Store por empresa (`tdb`) | `db-tenant.ts` | aislamiento de datos |
| Aprobación ligada a contenido exacto | `capability-runner.ts`, `actions.ts`, WhatsApp | ninguna aprobación reutilizable para otro contenido |
| `apiFetch` y cabecera `X-Tenant-Id` | `apps/web/src/api/client.ts` | la web nunca mezcla empresas |
| Demo solo en `isDemoSession()` | web | nada de datos falsos en sesión real |
