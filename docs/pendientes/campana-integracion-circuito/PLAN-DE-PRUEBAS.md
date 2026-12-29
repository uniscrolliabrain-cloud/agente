# Plan de pruebas

**Regla de gasto:** ningún modelo, imagen, vídeo, correo ni mensaje de pago. Modelos y proveedores, siempre simulados.

## 1. Cómo se ejecutan

```bash
# Un archivo o varios
npx tsx --import ./tests/setup.ts --test --test-timeout=60000 --test-force-exit tests/ARCHIVO.test.ts
# Tipos, estilo y todo
pnpm typecheck
pnpm lint
PARTE=1/2 pnpm test:parte
PARTE=2/2 pnpm test:parte
```

Para PostgreSQL, un contenedor desechable de la versión 17 que solo escuche en `127.0.0.1:55432`:

| Variable | Base que exige |
|---|---|
| `B01_RLS_FIXTURE_URL` | `agntia_b01_rls_test` |
| `BACKUP_TEST_DATABASE_URL` | `agntia_backup_fixture`, con otra vacía `agntia_restore_fixture` |
| `CIRCUITO_TEST_POSTGRES_URL` | Cualquiera del servidor desechable: crea y borra una base por prueba |
| `COGNITION_TEST_POSTGRES_URL` | `agntia_cognition_test` para `viva-c10`; una vacía por grupo para el resto |

- `trans01-runtime-login-preflight` necesita un servidor que acepte conexiones locales sin contraseña (`trust`).
- Sin esas variables, esas pruebas **se saltan**. Saltada no es aprobada: se anota `SKIP`.
- Nunca se apunta a una base real.

## 2. Pruebas de partida (ya ejecutadas)

Batería completa sobre la mezcla de `main` y Freebuff, con Node 22, en dos partes: 3.083 pruebas, 3.047 pasan, 0 fallan, 31 saltadas y 5 por hacer.

Bloque de Freebuff, 63 de 63. PostgreSQL 17 sobre la mezcla, 70 de 70. Copia y restauración de prueba, 1 de 1. **Falla ya en `main`:** la conversación completa (H19); INT-0 averigua por qué antes de seguir. El detalle, en la [auditoría](AUDITORIA-ESTADO-REAL.md#2-pruebas-ejecutadas).

## 3. Pruebas nuevas por gate

T-0 a T-9 y T-12 están escritas; el archivo de cada una, en el [README](README.md). **T-10, T-11 y T-T, no abiertas.** T-1B se comprueba antes de leer nada, así que no depende de RLS ni del modo de capacidades; de punta a punta se prueba en `tenant` (las doce), `legacy` (`bandeja-y-apartados`) y `published` (`viva-c10`).

| Id | Unitarias | Integración | Adversariales | De punta a punta |
|---|---|---|---|---|
| **T-0** | — | Sondas del anexo | — | Batería de partida |
| **T-1A** | Regla del repaso por estado de la tarea | Repaso antes, durante y después del paso | Tarea borrada; reserva incierta; dos repasos a la vez | Aprobar, reiniciar y ver un solo efecto |
| **T-1B** | Comprobación con ámbito igual, distinto y ausente | Cada puerto, en `legacy`, `tenant` y `published` | B con ámbito A, con y sin RLS; rol de B dentro de A; error de lectura | A y B, mismo identificador y a la vez |
| **T-2** | Clasificación de emisores | Aviso con ámbito, explícito, de instalación y desconocido | Resolvedor caído; persona en dos empresas | Trabajo de fondo que avisa y se ve |
| **T-3** | Misma propuesta sin y con causa | Cadena de conversación a tarea | Causa de otra conversación, otra persona u otra empresa | Pregunta, propuesta, sí y resultado |
| **T-7A** | Tabla frente a suscripciones reales | — | Consumidor nuevo sin clasificar: falla | — |
| **T-4** | Envoltura, versiones, cupo | Cargador contra la partición real y en `legacy` | Borrador, retirado, huella cambiada, copia de otra empresa, capacidad ausente, 100 capacidades | Publicar, proponer, aprobar, ejecutar y retirar |
| **T-5** | Tabla de estados completa | Reserva y evidencia hasta la vista | «Falló» con prueba positiva; rechazo con prueba; aceptado con número; tiempo agotado | Duda, reconciliación y respuesta |
| **T-7B** | — | Corte antes, durante y después de confirmar | Repetido, hueco, apartado, relevo caducado | Proceso muerto y al día |
| **T-6** | Frase por estado | Decisión y efecto como recuerdos distintos | Olvidar y repasar eventos; memoria caída | «¿Lo hiciste?» en cada estado |
| **T-9** | — | Baja, cambio de papel, cambio de empresa | Sesión vieja, enlace firmado, aprobación de alguien ya dado de baja | Alta, trabajo, baja y restauración |
| **T-12** | — | Restauración en base vacía | Copia dañada; destino con datos: se niega | Parada con trabajo en curso |
| **T-10** | Firma y estados | Aviso entrante hasta el recibo | Repetido, desordenado, falso | Uno por canal, simulado |
| **T-11** | — | Cobro, devolución | Aviso repetido; borrado con factura | Modo de prueba |
| **T-T** | Orden de idioma y texto ausente | Fecha, zona y moneda | Texto largo; de derecha a izquierda solo si se abre ese idioma | Capturas en móvil |

## 4. T-8: las doce situaciones

**Resultado, 29-12-2026:** 14 pruebas para las doce, dos vueltas seguidas en PostgreSQL 17.11, 14 de 14 cada una, ninguna saltada. En las 2 y 3 se mata un proceso de verdad. GitHub las repite dos veces en cada unión que toque el circuito (`backup-postgres.yml`, PostgreSQL 16).

Mismo recorrido, sobre PostgreSQL, con dos empresas y proveedor simulado:

1. Dos empresas a la vez, con los mismos identificadores.
2. Muere el proceso tras aprobar y antes de empezar.
3. Muere después de llamar al proveedor y antes de guardar.
4. El proveedor no contesta y luego resulta que sí lo hizo.
5. Dos workers cogen lo mismo.
6. La misma petición llega dos veces.
7. Se retira el procedimiento o el permiso entre el «sí» y la ejecución.
8. La persona causa baja con trabajo aprobado.
9. Un evento llega repetido, desordenado o con hueco.
10. Cae el proyector y se recupera sin repetir efectos hacia fuera.
11. «Borrar y olvidar» durante un repaso de eventos.
12. Se restaura una copia, y un encargo a otra persona conserva autor, empresa y zona horaria.

En las doce se mira lo mismo: cuántos efectos hubo, qué dice el recibo, qué recuerda Fast y si la otra empresa vio algo.

## 5. Qué vale como evidencia

- Orden ejecutada, commit exacto, versión de PostgreSQL y recuento de pasan, fallan y saltadas.
- Una prueba simulada demuestra la lógica. **No demuestra el proveedor real.**
- «Existe», «instanciado», «conectado», «montado» y «probado» se anotan por separado.
- No se cambia una prueba para que pase. Si una esperaba algo erróneo, se explica en el gate.

## 6. Anexo: sondas de esta auditoría

Son sondas: escriben lo que pasa y no exigen un resultado. En INT-0 se convierten en pruebas. Van en `tests/zz-sonda/` y se ejecutan con la orden del apartado 1. Las 6, 9, 10, 12 y 13 necesitan código que solo está en la rama de Freebuff para enseñar su fallo.

<details><summary>mantenimiento.test.ts — H01</summary>

```ts
// SONDA: ¿el barrido de mantenimiento rompe una operacion ya aprobada que espera al worker?
import test from "node:test"; import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { digest as cd } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
const A = EMPRESAS.a;
for (const barrido of [false, true]) test("barrido=" + barrido, async t => {
  const keys = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"] as const, prev = keys.map(k => process.env[k]);
  t.after(() => keys.forEach((k, i) => { if (prev[i] === undefined) delete process.env[k]; else process.env[k] = prev[i]; }));
  process.env.TENANT_CAPABILITY_BUNDLES = "required"; process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED = "false"; process.env.CAPABILITY_RUNNER_PROFILE = "governed_v2";
  const h = await arrancar(); t.after(() => h.cerrar()); const id = "demo.nota.guardar"; let calls = 0;
  const contract = capabilityContractSchema.parse({ id, name: id, kind: "tool", risk: "low", requiresApproval: true, idempotency: "idempotent", sideEffects: [{ kind: "write", target: "notes", reversible: true }] });
  const pkg = { manifest: { packageName: "@demo/notas", version: "1.0.0", contractVersion: 1, origin: "test", capabilities: [contract] }, executors: { [id]: async () => { calls++; return { output: {}, outcome: "confirmed" as const }; } } } as never as Parameters<typeof installCapabilityPackages>[2][0];
  await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors }, [{ packageName: "@demo/notas", version: "1.0.0", origin: "test", manifestDigest: cd(pkg.manifest) }], [pkg]);
  await h.db.put(`${A}:${A}`, "capability-bundles", { id: "active", tenantId: A, version: 1, capabilityIds: [id] });
  await h.db.put(`${A}:${A}`, "agent-roles", { id: "rol", name: "R", sops: [], active: true, allowedTools: [id], permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const p = await h.json<{ reviewId: string; revision: string }>("a", "/api/operations", { method: "POST", body: { schemaVersion: 2, id: "p", surface: "n", rationale: "r", target: { kind: "capability", capabilityId: id, contractDigest: cd(contract) }, input: { x: 1 }, evidence: [], idempotencyKey: "barrido-0001", executorRoleId: "rol" } });
  const ok = await h.json<{ status: string; taskId: string }>("a", `/api/operations/reviews/${p.reviewId}/decide`, { method: "POST", body: { revision: p.revision, decision: "approve" } });
  assert.equal(ok.status, "accepted");
  if (barrido) await h.server.agent.db.recoverInterruptedActions();   // lo mismo que hace maintain() y el arranque
  const o = `${A}:${h.ownerId}`; let task: AgentTask | null = null;
  for (let i = 0; i < 6; i++) { await h.server.agent.worker.tick(); task = await h.db.get<AgentTask>(o, "tasks", ok.taskId); if (["succeeded", "failed"].includes(String(task?.status))) break; }
  const r = await h.db.get<{ status: string; error?: string }>(o, "actions", p.reviewId);
  console.log("SONDABARRIDO", JSON.stringify({ barrido, tarea: task?.status, error: task?.error, revision: r?.status, efectos: calls }));
});
```

</details>

<details><summary>aislamiento.test.ts — H02, H04, H05, H08</summary>

```ts
// SONDA de auditoría (no se sube): aislamiento de procedimientos v2 y recibos.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS, type Arnes } from "../capacidades/harness.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";
import { AuthorityGate, digest } from "../../apps/server/src/engine/authority/gate.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
const A = EMPRESAS.a, B = EMPRESAS.b;
const proc = (name: string, version = 1) => ({ schemaVersion: 2, id: "cierre", version, name, steps: [{ id: "g", capabilityId: "save_artifact", input: { title: name, summary: "s", data: {} }, required: true }] });
async function base(t: { after(fn: () => void): void }) {
  const keys = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"] as const, prev = keys.map(k => process.env[k]);
  t.after(() => keys.forEach((k, i) => { if (prev[i] === undefined) delete process.env[k]; else process.env[k] = prev[i]; }));
  process.env.TENANT_CAPABILITY_BUNDLES = "required"; process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED = "false"; process.env.CAPABILITY_RUNNER_PROFILE = "governed_v2";
  const h = await arrancar(); t.after(() => h.cerrar());
  for (const T of [A, B]) {
    await h.db.put(`${T}:${T}`, "capability-bundles", { id: "active", tenantId: T, version: 1, capabilityIds: ["save_artifact"] });
    await h.db.put(`${T}:${T}`, "agent-roles", { id: "rol", name: "R", sops: ["cierre"], active: true, allowedTools: ["save_artifact"], permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  const ports = createGatePorts({ service: h.server.agent, tenants: new TenantService(h.db, testConfig()), users: h.server.users });
  return { h, ports };
}
const intenta = async (fn: () => Promise<unknown>) => { try { return { valor: await fn() }; } catch (e) { return { error: (e as Error).message }; } };
const body = (key: string, version = 1) => ({ schemaVersion: 2, id: "p-" + key, surface: "t", rationale: "r", target: { kind: "sop", sopId: "cierre", version }, input: {}, evidence: [], idempotencyKey: "sonda-" + key, executorRoleId: "rol" });

test("1 camino HTTP real: B no ve ni ejecuta el procedimiento de A", async t => {
  const { h } = await base(t);
  await h.db.put(`${A}:kernel`, "procedures", proc("De A"));
  const b = await h.json<Record<string, unknown>>("b", "/api/operations", { method: "POST", body: body("http-b01") });
  const a = await h.json<Record<string, unknown>>("a", "/api/operations", { method: "POST", body: body("http-a01") });
  console.log("SONDA1", JSON.stringify({ b, a: a.status }));
});
test("2 mismo id en las dos empresas: cada una ejecuta el suyo", async t => {
  const { h } = await base(t);
  await h.db.put(`${A}:kernel`, "procedures", proc("De A")); await h.db.put(`${B}:kernel`, "procedures", proc("De B"));
  for (const e of ["a", "b"] as const) await h.json(e, "/api/operations", { method: "POST", body: body("mismo-" + e + "1") });
  for (let i = 0; i < 8; i++) await h.server.agent.worker.tick();
  const tit = async (T: string) => (await h.db.list<{ title: string }>(`${T}:${h.ownerId}`, "agent-artifacts")).map(x => x.title);
  console.log("SONDA2", JSON.stringify({ A: await tit(A), B: await tit(B) }));
});
test("3 puertos: el parametro tenantId frente al ambito ambiental", async t => {
  const { h, ports } = await base(t);
  await h.db.put(`${A}:kernel`, "procedures", proc("De A"));
  const sops = (x: { valor?: unknown; error?: string }) => x.error ?? (x.valor as { kind: string; name?: string }[]).filter(y => y.kind === "sop").map(y => y.name);
  const enA = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: A, actorId: h.ownerId }, fn);
  console.log("SONDA3", JSON.stringify({
    pidoB_ambitoA: sops(await intenta(() => enA(() => ports.slowTargets!(B)))),
    pidoA_ambitoA: sops(await intenta(() => enA(() => ports.slowTargets!(A)))),
    pidoB_sinAmbito: sops(await intenta(() => ports.slowTargets!(B))),
    pidoA_sinAmbito: sops(await intenta(() => ports.slowTargets!(A))),
    resolverB_ambitoA: await intenta(() => enA(async () => { const r = await ports.resolveTarget(B, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }); return r && { id: r.id, name: r.procedure?.name }; })),
    reglasB_ambitoA: await intenta(() => enA(async () => (await ports.rules(B)).length)),
    rolB_ambitoA: await intenta(() => enA(async () => ports.executorRole(B, "rol", (await ports.resolveTarget(A, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }))!))),
  }));
});
test("4 puerta completa: contexto y propuesta de B con ambito de A", async t => {
  const { h, ports } = await base(t);
  await h.db.put(`${A}:kernel`, "procedures", proc("De A"));
  const user = { id: h.ownerId };
  const actor = { kind: "human", id: user.id, tenantId: B, userId: user.id, roles: ["owner"], profile: { name: "x", language: "es" }, active: true } as never;
  const gate = new AuthorityGate(ports);
  const p = { ...body("cruce-01"), tenantId: B, proposer: { kind: "human", actorId: user.id, surface: "t" }, createdAt: new Date().toISOString(), authority: "none" } as Record<string, unknown>; delete p.surface;
  const r = await intenta(() => runInTenantScope({ tenantId: A, actorId: user.id }, () => gate.authorize(p as never, { tenantId: B, actor })));
  const cat = await intenta(() => runInTenantScope({ tenantId: A, actorId: user.id }, () => gate.slowCatalog(B, user.id, "rol")));
  // si la empresa A tuviera un rol guardado con el nombre de la B, la ultima barrera cae
  await h.db.put(`${A}:${B}`, "agent-roles", { id: "rol", name: "R", sops: ["cierre"], active: true, allowedTools: ["save_artifact"] });
  await h.db.put(`${A}:${B}`, "capability-bundles", { id: "active", tenantId: B, version: 1, capabilityIds: ["save_artifact"] });
  const cat2 = await intenta(() => runInTenantScope({ tenantId: A, actorId: user.id }, () => gate.slowCatalog(B, user.id, "rol")));
  console.log("SONDA4", JSON.stringify({ autorizar: r, catalogo: cat, catalogoSinBarreraDeRol: cat2 }));
});
test("5 el registro guardado no dice de que empresa es; el cambio de version pisa la anterior", async t => {
  const { h, ports } = await base(t);
  await h.db.put(`${B}:kernel`, "procedures", proc("De A"));   // copia equivocada de A en B
  const r = await runInTenantScope({ tenantId: B, actorId: h.ownerId }, () => ports.resolveTarget(B, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }));
  await h.db.put(`${B}:kernel`, "procedures", proc("De A", 2));
  const v1 = await runInTenantScope({ tenantId: B, actorId: h.ownerId }, () => ports.resolveTarget(B, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }));
  console.log("SONDA5", JSON.stringify({ seAceptaEnB: r?.procedure?.name, v1TrasPublicarV2: v1 }));
});
test("6 el cargador contra la particion real", async t => {
  const { h } = await base(t);
  const ruta = "../../scripts/cargar-procedimientos.ts";
  const m = await import(ruta).catch(() => null) as { cargarProcedimientos: Function } | null;
  if (!m) return;
  console.log("SONDA6", JSON.stringify(await intenta(() => m.cargarProcedimientos(h.db, A, [proc("De A")], {}, () => {}))));
});
test("7 cambia el digest de un objetivo ya guardado al anadir version y nombre", async t => {
  const { h, ports } = await base(t);
  await h.db.put(`${A}:kernel`, "procedures", proc("De A"));
  const r = await runInTenantScope({ tenantId: A, actorId: h.ownerId }, () => ports.resolveTarget(A, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }));
  console.log("SONDA7", JSON.stringify({ campos: Object.keys(r!).sort(), digest: digest(r).slice(0, 12) }));
});
```

</details>

<details><summary>rls.test.ts — H03 (necesita SONDA_PG con una base vacía)</summary>

```ts
// SONDA: con RLS real y rol restringido, ¿frena la base una lectura con el ambito equivocado?
import test from "node:test"; import assert from "node:assert/strict"; import { randomUUID } from "node:crypto";
import { createProvisioningStore } from "../../apps/server/src/db.ts"; import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { enableRls } from "../../apps/server/src/db-rls.ts"; import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts"; import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
test("rls", async t => {
  process.env.MULTI_TENANT_SHARED = "true"; const db = await createProvisioningStore(process.env.SONDA_PG!), role = "s_" + randomUUID().replaceAll("-", ""); t.after(() => db.close());
  await db.rawQuery("SELECT 1"); assert.equal(await enableRls(db), true);
  const p = (name: string) => ({ schemaVersion: 2, id: "cierre", version: 1, name, steps: [{ id: "g", capabilityId: "cap", input: {}, required: true }] });
  await db.rawQuery("INSERT INTO records(owner,kind,id,data,tenant_id) VALUES('empresa-a:kernel','procedures','cierre',$1::jsonb,'empresa-a') ON CONFLICT DO NOTHING", [JSON.stringify(p("De A"))]);
  await db.rawQuery(`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOBYPASSRLS`); await db.rawQuery(`GRANT SELECT,INSERT,UPDATE,DELETE ON records TO ${role}`);
  const restricted = <T>(fn: () => Promise<T>) => db.transaction(async () => { await db.rawQuery(`SET LOCAL ROLE ${role}`); return fn(); });
  const scoped = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "default");
  const cap = capabilityContractSchema.parse({ id: "cap", name: "c", kind: "tool", risk: "low", idempotency: "idempotent", sideEffects: [{ kind: "write", target: "x", reversible: true }] });
  const ports = createGatePorts({ service: { db: scoped, tenantCapabilities: { resolveBundle: async () => ({ capabilities: [cap] }) } } as never, tenants: {} as never, users: {} as never });
  const ver = (pido: string, ambito: string) => restricted(() => runInTenantScope({ tenantId: ambito, actorId: "u" }, async () => (await ports.resolveTarget(pido, "u", { kind: "sop", sopId: "cierre", version: 1 }))?.procedure?.name ?? null));
  console.log("SONDARLS", JSON.stringify({ sinAmbitoSqlDirecto: (await restricted(() => db.rawQuery("SELECT id FROM records WHERE kind='procedures'"))).length,
    pidoB_ambitoB: await ver("empresa-b", "empresa-b"), pidoB_ambitoA: await ver("empresa-b", "empresa-a") }));
  await db.rawQuery(`DROP OWNED BY ${role}`); await db.rawQuery(`DROP ROLE ${role}`);
});
```

</details>

<details><summary>segunda.test.ts — H02, H06, H07, H09, H10, H12</summary>

```ts
import test from "node:test";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";
import { AuthorityGate, type GatePorts, type ResolvedTarget } from "../../apps/server/src/engine/authority/gate.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { EventBus } from "../../apps/server/src/engine/events/bus.ts";
import { proposeFromSlow } from "../../apps/server/src/engine/authority/slow-proposals.ts";
import { OperationExecutor, singleStep } from "../../apps/server/src/engine/authority/operations.ts";
import { agentActor } from "../../packages/domain/src/actor.ts";
const A = EMPRESAS.a, B = EMPRESAS.b, S = (n: string, v: unknown) => console.log(n, JSON.stringify(v));
const intenta = async (fn: () => Promise<unknown>) => { try { return { valor: await fn() }; } catch (e) { return { error: (e as Error).message.slice(0, 120) }; } };
test("8 modo legacy (el de produccion): parametro frente a ambito", async t => {
  const h = await arrancar(); t.after(() => h.cerrar());
  await h.db.put(`${A}:kernel`, "procedures", { schemaVersion: 2, id: "cierre", version: 1, name: "De A", steps: [{ id: "g", capabilityId: "save_artifact", input: {}, required: true }] });
  const ports = createGatePorts({ service: h.server.agent, tenants: new TenantService(h.db, testConfig()), users: h.server.users });
  const enA = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: A, actorId: h.ownerId }, fn);
  const n = async (fn: () => Promise<ResolvedTarget[]>) => intenta(async () => (await fn()).filter(x => x.kind === "sop").map(x => x.name));
  S("SONDA8", { catalogoB_ambitoA: await n(() => enA(() => ports.slowTargets!(B))), catalogoB_sinAmbito: await n(() => ports.slowTargets!(B)),
    resolverB_ambitoA: await intenta(() => enA(async () => (await ports.resolveTarget(B, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }))?.procedure?.name)),
    resolverB_sinAmbito: await intenta(async () => (await ports.resolveTarget(B, h.ownerId, { kind: "sop", sopId: "cierre", version: 1 }))?.procedure?.name ?? null) });
  for (const T of [A, B]) await h.db.put(`${T}:${T}`, "agent-roles", { id: "rol", name: "R", sops: ["cierre"], active: true, allowedTools: ["save_artifact"] });
  const actor = { kind: "human", id: h.ownerId, tenantId: B, userId: h.ownerId, roles: ["owner"], profile: { name: "x", language: "es" }, active: true } as never;
  S("SONDA8b", await intenta(() => enA(() => new AuthorityGate(ports).authorize({ schemaVersion: 2, id: "x1", tenantId: B, proposer: { kind: "human", actorId: h.ownerId, surface: "t" }, target: { kind: "sop", sopId: "cierre", version: 1 }, input: {}, rationale: "r", evidence: [], idempotencyKey: "cruce-legacy", createdAt: new Date().toISOString(), authority: "none", executorRoleId: "rol" } as never, { tenantId: B, actor }))));
});
const mem = (over: Partial<GatePorts>) => { const rows = new Map<string, Record<string, unknown>>(), k = (...x: string[]) => x.join("|");
  return { rows, ports: { member: async () => ({ roles: ["owner"], canApprove: true }), executorRole: async () => true, rules: async () => [], trigger: async () => null, validateInput: async () => true, slowProposalCurrent: async () => true,
    resolveTarget: async () => ({ kind: "capability", id: "cap", digest: "d".repeat(64), tags: [], risk: "low", effects: ["write"], requiresApproval: false, operation: "cap" }),
    store: { transaction: async (w: () => Promise<unknown>) => w(), get: async (o: string, c: string, i: string) => rows.get(k(o, c, i)) ?? null, listPaged: async () => [], insertIfAbsent: async (o: string, c: string, v: { id: string }) => rows.has(k(o, c, v.id)) ? null : (rows.set(k(o, c, v.id), structuredClone(v) as never), v), compareAndSwap: async () => null },
    enqueue: async () => ({ taskId: "t" }), release: async () => {}, audit: async () => {}, now: () => new Date(), ...over } as never as GatePorts }; };
test("9 tope del catalogo: con muchas capacidades el SOP no llega a Slow", async () => {
  const cap = (i: number) => ({ kind: "capability", id: "c" + i, digest: "d".repeat(64), tags: [], risk: "low", effects: ["read"], requiresApproval: false, operation: "c" + i }) as ResolvedTarget;
  const run = async (n: number) => (await new AuthorityGate(mem({ slowTargets: async () => [...Array.from({ length: n }, (_, i) => cap(i)), { ...cap(99), kind: "sop", id: "cierre", version: 1, name: "Cierre" } as never] }).ports).slowCatalog("e", "u1", "rol")).filter(x => x.kind === "sop").length;
  S("SONDA9", { con39: await run(39), con40: await run(40) });
});
test("10 la misma nota de Slow antes y despues de llevar causa", async () => {
  const m = mem({}), gate = new AuthorityGate(m.ports), ctx = { tenantId: "e", actor: agentActor({ tenantId: "e", actorId: "u1", roleId: "rol" }) };
  const g = { authorize: (p: never) => gate.authorize(p, ctx) } as never;
  const ev = [{ tenantId: "e", kind: "card", id: "c", revision: 1 }], draft = { target: { kind: "capability", capabilityId: "cap", contractDigest: "d".repeat(64) }, input: {}, rationale: "r", evidence: ev };
  const job = { tenantId: "e", actorId: "u1", jobId: "j", executorRoleId: "rol" };
  const antes = await intenta(async () => (await proposeFromSlow(g, job, [draft], { authorizedEvidence: ev as never }))[0]!.status);
  const despues = await intenta(async () => (await proposeFromSlow(g, { ...job, origin: { threadId: "h", runId: "r", inputEventId: "e" } } as never, [draft], { authorizedEvidence: ev as never }))[0]!.status);
  S("SONDA10", { antes, despues });
});
test("11 bus: evento de fondo cuyo dueño es la empresa, sin ambito", async t => {
  const db = await createStore(); t.after(() => db.close());
  const ten = new TenantService(db, testConfig(), true);
  const bus = new EventBus(db, undefined, undefined, { tenantForOwner: o => ten.tenantIdFor(o) });
  const r = await bus.emit("empresa-a", "system.error", { kind: "system", id: "x" }, { message: "x" });
  const scoped = await runInTenantScope({ tenantId: "empresa-a", actorId: "s" }, () => bus.emit("empresa-a", "system.error", { kind: "system", id: "x" }, { message: "x" }));
  S("SONDA11", { sinAmbito: { persisted: r.persisted, tenantId: r.tenantId, error: r.error }, conAmbito: scoped.persisted });
});
test("12 el recibo de efecto cuando el paso falla o acaba en duda", async () => {
  const d = "c".repeat(64), run = async (runWithResult: () => Promise<unknown>) => {
    let task = { id: "t1", tenantId: "e", assignedBy: "u1", state: { roleId: "rol", operation: { decisionId: "d1", procedure: singleStep("cap"), digests: { cap: d }, input: {}, operation: "cap", requiresApproval: false, reads: [], step: 0, results: {} } }, evidence: [], plan: [] } as never as { state: Record<string, unknown> };
    const op = new OperationExecutor({ runner: { readWithResult: async () => ({}), runWithResult } as never, store: { get: async () => ({ status: "accepted", taskId: "t1", tenantId: "e", owner: "u1", roleId: "rol" }) as never, compareAndSwap: async () => null } });
    const r = await intenta(async () => ((await op.execute("u1", task as never, { signal: new AbortController().signal, guard: async () => {}, checkpoint: async (p: object) => (task = { ...task, ...p } as never), event: async () => {} } as never)).state as { operationOutcome: { steps: { status: string }[]; effectReceipt?: { status: string; externalEffect: boolean } } }).operationOutcome);
    return { r, guardado: Boolean((task.state as { operationOutcome?: unknown }).operationOutcome) };
  };
  const ok = await run(async () => ({ value: { id: "artefacto-local" }, claimId: "claim", contractDigest: d }));
  const mal = await run(async () => { throw Object.assign(Error("timeout"), { code: "outcome_unknown" }); });
  S("SONDA12", { localConfirmado: ok, enDuda: mal });
});
test("13 evidencias contradictorias en el recibo nuevo", async () => {
  const ruta = "../../packages/domain/src/effect-receipt.ts", m = await import(ruta).catch(() => null) as { deriveEffectReceipt: Function } | null; if (!m) return;
  const b = { id: "r", tenantId: "e", attemptId: "a", operation: "enviar", externalEffect: true, recordedAt: "2026-12-29T10:00:00Z" }, ev = (kind: string) => ({ kind, source: "x", ref: "y", observedAt: b.recordedAt });
  S("SONDA13", { fallidoConPositiva: m.deriveEffectReceipt({ ...b, outcome: "failed", evidence: [ev("provider_identifier")] }).status, rechazoYPositiva: m.deriveEffectReceipt({ ...b, outcome: "rejected", evidence: [ev("terminal_rejection"), ev("commit_receipt")] }).status,
    timeoutConIdDeAceptacion: m.deriveEffectReceipt({ ...b, outcome: "accepted", evidence: [ev("provider_identifier")] }).status });
});
```

</details>
