> **Evidencia histórica, no mandato de implementación.** Los nombres nativos Actor, AgentActor, persona y actorId describen contratos observados, no entidades autónomas. El runtime común ejecuta el trabajo informático; los personajes representan y comunican. Las referencias P01–P33 y los pendientes de auditoría son históricos, no obligaciones. UI Lab no es referencia activa. Consultar [misión vigente](../README.md).

> **Nota de lectura posterior — subordinado a [misión AGNTES](../README.md).** 34 módulos empresariales más cuatro megaapps de 18; no inferir cobertura UX de módulos ni convertir inventario en backlog. Evidencia y propuestas locales no fijan prioridades globales. Revalidar contra código actual cuando sea necesario; no asumir ejecución ni crear infraestructura duplicada.

# M10 — Workspaces y contratos
Snapshot VIVA 956f5ed54faf5a16d0162181bc015eb57cbdcb9f.
- packages/workspaces/src/index.ts de3d77cd06b38a1218b9c2f655fcfc443f752a4c: ALL_WORKSPACES exporta 34 generales y tres ACME (obras, clientes, suministros). 37 módulos no equivalen a 108 superficies UX.
- contracts/workspace-module.ts 457576b6989429e02a801e8f4b2e625ed34a5073: manifest, capabilities, views, publishes, consumes, commands, queries; servicios estructurales db/bus. Madurez scaffold/contract-ready/implemented/integrated/verified/blocked.
- workspace-context.ts e476d7f80fa78dc896cb86d863931aeef4e19bf6: tenant/owner/actor/role/persona/correlación; no autoridad.
- workspace-query.ts a35de86a0a7a2b493c627082460ae799b8073e8d: parámetros, versión, cursor, límite 500, ok/empty/forbidden.
- workspace-command.ts 3d2bd9544df582d8ff7b7abe125d2f10ff178a: payload genérico, schema concreto por comando, idempotencyKey opcional; ok/rejected/deferred.
- workspace-view.ts 5e947dbce4def8b65923236187c620a2948458e7: nueve kinds, intent/query/actions; adaptación a RuntimeViewSpec.
- workspace-event.ts 4725eb652f8f65776109014d101fb332d8004b30: declaración y envelope, adaptación a SystemEvent.
- capability-declaration.ts 386aefbd00610c9529eeacc8e5cd2cea870509ef: query/action/composite, riesgo, efectos, aprobación; adaptación a CapabilityContract, no ejecución probada.
- 04-holded/src/contract.ts f39f99f23e33161078e9a8a2caaf6fdcc1fe7bca: implemented, siete capacidades invoice.create_draft/issue/void, credit_note.create, payment.register, expense.record, counterparty.upsert; cinco eventos publicados declarados.
- 14-zendesk/src/contract.ts dfc2ba1d17a812b9e699d92d938007b9d59750bb: implemented, siete capacidades ticket.create/assign/escalate/resolve/reopen/list/read; cuatro eventos publicados declarados.
- src/runtime/tenant-rows.ts 4b742ab0658926bf873e353651b3f9ba9c801867: scanByPrefix tenant, fallback list(owner,kind) depende de store scoped; rechaza tenant vacío o con delimitador. Verificar montaje y autorización, no asumir aislamiento por helper.
Decisión P09/P11/P24–28: reutilizar contratos, no crear framework paralelo. Pendiente inspección handlers, adapters server, rutas, vistas y reconciliación FRACTAL. Once archivos completos y árbol. Sin tests ni cambios funcionales.
