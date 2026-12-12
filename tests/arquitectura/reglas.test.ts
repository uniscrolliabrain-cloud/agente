// ARQUITECTURA_GUARDIA_V1 (plano, 2026-12-09) - reglas del plano que se
// comprueban solas. Fallan en CI cuando un agente se sale de la arquitectura,
// aunque no haya leido la documentacion. Ver docs/plano/01-CONTEXTO-TRANSVERSAL.md.
//
// Las listas PERMITIDO_* fotografian el estado de main el 2026-12-09: lo que ya
// existia queda permitido (es legado que retiran los aspectos A10, A19 y la
// jardineria). Solo se puede QUITAR de esas listas; anadir algo exige una
// decision del founder registrada en docs/plano/informes/BITACORA.md.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const ROOT = process.cwd();
const SERVER = join(ROOT, "apps/server/src");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|tsx|mjs)$/.test(name) && !/\.test\./.test(name)) out.push(path);
  }
  return out;
}
const rel = (p: string) => relative(ROOT, p).split("\\").join("/");
const serverFiles = walk(SERVER);

// Regla 1 - "Los LLM casi no hacen nada": ningun fichero nuevo da herramientas
// ejecutables a un modelo. Las existentes son legado a retirar (A10, J04).
const PERMITIDO_DEFINE_TOOL = new Set([
  "apps/server/src/engine/conversation.ts", // chat V1: se borra en A10
  "apps/server/src/engine/model.ts", // tareas LLM: se retira en J04
  "apps/server/src/computer-tools.ts", // herramientas del sandbox Computer: revisar en A09
]);
test("regla 1: ningun fichero nuevo define herramientas ejecutables para un LLM", () => {
  const offenders = serverFiles.filter((f) => /\bdefineTool\s*\(/.test(readFileSync(f, "utf8")))
    .map(rel).filter((f) => !PERMITIDO_DEFINE_TOOL.has(f));
  assert.deepEqual(offenders, [], "Un LLM no ejecuta: usa una propuesta de Slow (C4) y la puerta de autoridad (C5)");
});

// Regla 2 - datos por empresa: ninguna ruta nueva se monta con el store crudo.
const PERMITIDO_STORE_CRUDO = new Set([
  "/api/auth", "/api/auth/oauth", "/api/billing", "/api/notifications",
]);
test("regla 2: ninguna ruta nueva se monta con el store crudo (usa tdb)", () => {
  const app = readFileSync(join(SERVER, "app.ts"), "utf8");
  const mounts = [...app.matchAll(/app\.route\("([^"]+)",\s*[a-zA-Z]+\(\s*db\b/g)].map((m) => m[1]);
  const offenders = [...new Set(mounts)].filter((m) => !PERMITIDO_STORE_CRUDO.has(m));
  assert.deepEqual(offenders, [], "Monta las rutas nuevas con el store por empresa (tdb)");
});

// Regla 3 - el tenant sale solo de la sesion. Las rutas de administracion de
// plataforma existentes quedan permitidas.
const PERMITIDO_TENANT_EN_PETICION = new Map([
  ["apps/server/src/admin-routes.ts", 16],
  ["apps/server/src/admin-tenants.ts", 8],
  ["apps/server/src/app.ts", 1],
  ["apps/server/src/kernel-routes.ts", 1],
]);
test("regla 3: nadie nuevo lee el tenant de la query o de la ruta", () => {
  const offenders: string[] = [];
  for (const f of serverFiles) {
    const n = (readFileSync(f, "utf8").match(/req\.(query|param)\(\s*["']tenantId["']\s*\)/g) ?? []).length;
    if (!n) continue;
    const allowed = PERMITIDO_TENANT_EN_PETICION.get(rel(f)) ?? 0;
    if (n > allowed) offenders.push(`${rel(f)}: ${n} (permitidos ${allowed})`);
  }
  assert.deepEqual(offenders, [], "El tenant sale de la sesion (currentTenantScope / ctx), nunca de la peticion");
});

// Regla 4 - lo dormido no se borra (lista protegida del contexto transversal §3).
const PROTEGIDOS = [
  "apps/server/src/engine/cognition/v2/slow-observation.ts",
  "apps/server/src/engine/cognition/v2/longitudinal/memory.ts",
  "apps/server/src/engine/cognition/v2/jev-classifier.ts",
  "apps/server/src/engine/cognition/v2/business-read.ts",
  "apps/server/src/engine/cognition/v2/runtime.ts",
  "apps/server/src/engine/voice-v2/contracts.ts",
  "apps/server/src/engine/voice-v2/coordinator.ts",
  "apps/server/src/engine/voice-v2/fast-adapter.ts",
  "apps/server/src/engine/capabilities/child-bindings.ts",
  "packages/domain/src/child-inventory.ts",
  "packages/domain/src/child-selection.ts",
  "apps/server/src/engine/execution/pattern-drafts.ts",
  "apps/server/src/engine/execution/pattern-publication.ts",
  "apps/server/src/engine/security-v2/event-relay.ts",
  "apps/server/src/engine/security-v2/sdk-adapter.ts",
  "apps/server/src/engine/reality/reader.ts",
  "apps/server/src/engine/observer/diagnostic-session.ts",
  "apps/server/src/code/bridge.ts",
  "apps/server/src/code/cognition/session.ts",
  "apps/server/src/code/chat-history.ts",
  "apps/server/src/code/providers.ts",
  "apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts",
  "apps/web/src/workspaces/code-v1/adapters/CodeTransport.ts",
  "apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx",
  "apps/server/src/engine/cognition/v2/code-work.ts",
  "apps/server/src/engine/execution/code-run.ts",
  // Piezas V1 de las que depende la cognicion de Agntia Code (migrar antes, J03 PS0):
  "apps/server/src/kernel/observers/meta.ts",
  "apps/server/src/kernel/graph/progress.ts",
  "apps/server/src/kernel/cognition/card-store.ts",
  "apps/server/src/engine/context/cognition-cards.ts",
  "apps/server/src/engine/learning/observer.ts",
  "apps/computer/Dockerfile.code-service",
];
test("regla 4: los ficheros dormidos protegidos siguen existiendo y no estan vacios", () => {
  const missing = PROTEGIDOS.filter((p) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), "utf8").trim().length < 50);
  assert.deepEqual(missing, [], "Lo dormido se enciende, no se borra (docs/plano/01-CONTEXTO-TRANSVERSAL.md §3)");
});

// Regla 5 - el PDP no recibe allow generales: toda regla allow por defecto es
// de un sujeto concreto y lleva condicion.
test("regla 5: ninguna politica por defecto concede un allow general", async () => {
  const { defaultPolicies } = await import("../../apps/server/src/engine/authz/policies.ts");
  const general = defaultPolicies().filter((p) => p.effect === "allow" && (!p.condition || !p.subject?.kind));
  assert.deepEqual(general.map((p) => p.id), [], "Un allow por defecto necesita sujeto y condicion (p. ej. ownedBy)");
});

// Regla 6 - latencia de Fast: el turno sigue midiendo su tiempo y la persona no
// se revalida por token (contexto transversal §5.9).
test("regla 6: el camino rapido de Fast conserva su medicion y su revalidacion acotada", () => {
  const src = readFileSync(join(SERVER, "engine/cognition/v2/runtime.ts"), "utf8");
  assert.match(src, /cognition_turn_timing/, "No quites FAST_TURN_TIMING_V1");
  assert.match(src, /Date\.now\(\) - personaVerifiedAt < 1000/, "No vuelvas a revalidar la persona en cada token");
});

// Regla 7 - fluidez de Agntia Code (trabajo del founder 2026-12-05..08): los runs
// no pueden colgarse ni quedarse pensando; cada envio deja recibo y la
// continuacion automatica esta acotada.
test("regla 7: Agntia Code conserva watchdog, timing de runs y recibos de chat", () => {
  const bridge = readFileSync(join(SERVER, "code/bridge.ts"), "utf8");
  assert.match(bridge, /CODE_RUN_WATCHDOG_V1/, "No quites el watchdog de los runs de Code");
  assert.match(bridge, /stoppedBy/, "No quites el timing de los runs (CODE_RUN_TIMING_V1)");
  assert.match(bridge, /findChatReceipt/, "No quites los recibos de chat de Code (reintentos sin duplicar)");
  assert.match(bridge, /runIdleMs/, "No quites el corte por inactividad del run");
});

// Regla 8 - KERNEL_SIN_DOMINIO_V1 (DISENO-KERNEL §4): el kernel (contratos,
// politica, puerta, interprete, ejecutor de operaciones y adaptador de paquetes)
// no importa codigo de clientes, personas, integraciones ni paquetes concretos,
// ni contiene vocabulario de proveedores o clientes. Todo lo concreto va en
// paquetes C8 y en datos de cada empresa. No hay lista permitida.
const KERNEL_FILES = [
  ...readdirSync(join(SERVER, "engine/authority")).filter((n) => n.endsWith(".ts")).map((n) => join(SERVER, "engine/authority", n)),
  join(SERVER, "engine/capabilities/package-tools.ts"),
  join(ROOT, "packages/domain/src/kernel-contracts.ts"),
  join(ROOT, "packages/domain/src/operation-proposal.ts"),
  join(ROOT, "packages/domain/src/capability-package.ts"),
];
const KERNEL_IMPORT_PROHIBIDO = /from\s+["'][^"']*(clientes\/|\/personas\/|packages\/integrations\/|vm-skill-package|cyber-package|google-read-package|security-v2)/;
const KERNEL_VOCABULARIO = /\b(google|gmail|calendar|drive|whatsapp|odoo|stripe|email|factura|invoice|lead|laia|juan|marcos|pedro|antonio|agntia|sevende|iadev|composio|slack)\b/i;
test("regla 8: el kernel no contiene dominio de clientes ni proveedores", () => {
  const offenders = KERNEL_FILES.flatMap((file) => {
    const text = readFileSync(file, "utf8");
    return [
      ...(KERNEL_IMPORT_PROHIBIDO.test(text) ? [`${rel(file)}: import de dominio`] : []),
      ...text.split("\n").flatMap((line, i) => KERNEL_VOCABULARIO.test(line) ? [`${rel(file)}:${i + 1}: ${line.trim().slice(0, 80)}`] : []),
    ];
  });
  assert.deepEqual(offenders, [], "Lo concreto va a un paquete C8 o a los datos de la empresa, nunca al kernel");
});
