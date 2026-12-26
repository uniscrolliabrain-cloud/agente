import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import test from "node:test";
import { PatternCatalog } from "../../apps/server/src/engine/execution/pattern-catalog.ts";
import { assertDirectSopStepSupported, isGovernedSopAdapter, assertSopFence, sopCapabilityFence } from "../../apps/server/src/engine/execution/sop-fence.ts";
import { TenantScopedCapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { resolveTenantCapabilityBundle } from "../../packages/domain/src/capability.ts";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { sops as dev } from "../../clientes/agntia-iadev/sops.ts";
import { sops as sales } from "../../clientes/agntia-sevende/sops.ts";
import { arrancar } from "./harness.ts";

const read = (file:string) => readFileSync(file, "utf8");
const target = "docs/plano/cierre-final-202612/agentes/AG1/C1.md";
const companies = { agntia: agencySops, "agntia-iadev": dev, "agntia-sevende": sales };

test("AG1 C1 | matriz reproducible de consumidores, contratos, rutas y revocación", async t => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const {capabilities, toolExecutors} = h.server.agent;
  const full = await capabilities.list();
  const boot = new CapabilityRegistry();
  bootstrapCapabilities(boot);
  const installed = await boot.list();
  for(const c of installed) assert.deepEqual(await capabilities.get(c.id),c);
  const ids = installed.map(c => c.id).sort();
  const rows = read("docs/plano/informes/AG3-MT01-MATRIZ.md").split("\n")
    .filter(line => line.startsWith("| `")).map(line => line.split("|").map(x => x.trim()));
  assert.equal(rows.length, 103);
  const keys = rows.map(row => row[1]!.replaceAll("`",""));
  assert.deepEqual(keys.filter(k=>k.startsWith("bootstrap.")).map(k=>k.slice(10)).sort(),ids);
  const chat = [...read("apps/server/src/engine/conversation.ts")
    .matchAll(/defineTool\(\{\s*name:\s*"([^"]+)"/g)].map(m=> "chat.v1."+m[1]).sort();
  assert.equal(chat.length,20);
  assert.deepEqual(keys.filter(k=>k.startsWith("chat.v1.")).sort(),chat);

  // Explicit test publication. The global registry alone grants no rights.
  let enabled = ids, version = 1;
  const catalog = new PatternCatalog(new TenantScopedCapabilityRegistry({async resolve(tenantId){
    return resolveTenantCapabilityBundle({id:"active",tenantId,version,capabilityIds:tenantId==="a"?enabled:[]},tenantId,installed);
  }},0));
  const snapshot = await catalog.snapshot("a"), foreign = await catalog.snapshot("b");
  const entries = new Map(snapshot.entries.map(c=>[c.capabilityId,c]));
  const suites = readdirSync("tests/capacidades").filter(f=>f.endsWith(".test.ts"))
    .map(f=>({file:f,source:read("tests/capacidades/"+f)}));
  const details = new Map<string,string>();
  const consumers = new Map<string,Set<string>>();
  const blocked = new Map<string,Set<string>>();
  let historical = 0, total = 0;
  for (const [tenant,sops] of Object.entries(companies)) {
    const suite = read("tests/capacidades/sops-"+tenant+".test.ts");
    for (const sop of sops) {
      const key = "sop.ejecutar."+tenant+"."+sop.id;
      assert.ok(keys.includes(key),key);
      const tools = [...new Set(sop.steps.map(step=>step.tool))].sort();
      const fence = sopCapabilityFence(sop,snapshot);
      assert.deepEqual(fence.capabilityDigests.map(([id])=>id),tools);
      assert.throws(()=>sopCapabilityFence(sop,foreign),/SOP_CAPABILITY_UNAVAILABLE/);
      const missing:string[] = [];
      for(const id of tools){
        const c = entries.get(id)!;
        assert.ok(toolExecutors.has(id),key+" "+id);
        assert.equal(c.authority,"none");
        if(!consumers.has(id)) consumers.set(id,new Set());
        consumers.get(id)!.add(key);
        if(!c.sopGovernedPath){
          assert.equal(isGovernedSopAdapter(c),false);
          assert.throws(()=>assertDirectSopStepSupported(c),/SOP_GOVERNED_ADAPTER_REQUIRED/);
          missing.push(id);
          if(!blocked.has(id)) blocked.set(id,new Set());
          blocked.get(id)!.add(key);
        }
        enabled = ids.filter(x=>x!==id);
        version++;
        const revoked = await catalog.snapshot("a");
        assert.throws(()=>sopCapabilityFence(sop,revoked),/SOP_CAPABILITY_UNAVAILABLE/);
      }
      enabled = ids;
      version++;
      const restored = await catalog.snapshot("a");
      assert.throws(()=>assertSopFence(fence,sopCapabilityFence(sop,restored)),/SOP_CAPABILITY_REVISION_CHANGED/);
      const prior = suite.includes('id: "'+sop.id+'"');
      if(prior) historical++;
      total++;
      details.set(key,[prior?"Caso legacy":"Residual MT04",sop.steps.map(s=>s.tool).join(" → "),
        missing.length?"Sin ruta SOP gobernada para "+missing.join(", "):"Ruta declarada"].join(" · "));
    }
  }
  assert.deepEqual([total,historical,total-historical],[35,11,24]);
  for(const [id,c] of entries){
    const effects = c.sideEffects.map(e=>e.kind+":"+e.target).join(", ");
    details.set("bootstrap."+id,[effects||"Sin efecto declarado",toolExecutors.has(id)?"Ejecutor":"Sin ejecutor en el mapa",
      "SOP "+(c.sopGovernedPath??"sin ruta"),(consumers.get(id)?.size??0)+" SOPs"].join(" · "));
  }
  const union = new Set([...blocked.values()].flatMap(set=>[...set]));
  const lines = ["# C1 · Inventario de AG1","",
    "El test ag1-inventory.test.ts cruza las 103 filas de AG3 con createApp, PatternCatalog y los tres catálogos. El bundle de prueba publica solo el bootstrap en A y nada en B. No representa permisos de producción.",
    "", "Se cuenta cada contrato una vez por SOP aunque se repita el paso. Se conservan el orden y las repeticiones en la secuencia. El comodín, los grupos y las operaciones de Chat V1 no suman contratos. Coincidir en nombre o destino no demuestra equivalencia.",
    "",full.length+" contratos en createApp. "+ids.length+" contratos de arranque, "+ids.filter(id=>toolExecutors.has(id)).length+" con ejecutor en el mapa. 35 SOPs, 11 con caso legacy y 24 residuales. Operaciones de Chat V1 identificadas por declaración, sin prueba de ejecución individual.",
    "", "## Bloqueos por herramienta en la ruta SOP gobernada","",
    union.size+" de "+total+" SOPs requieren al menos una herramienta sin ruta. Los grupos se solapan.","",
    ...[...blocked].sort().map(([id,set])=>"- "+id+" afecta a "+set.size+(set.size===1?" SOP.":" SOPs.")),
    "", "## Correspondencia con AG3","","| Entrada | Consumidor o referencia histórica | Evidencia y límites |","|---|---|---|"];
  for(const [index,row] of rows.entries()){
    const k=keys[index]!;
    const matching=suites.filter(s=>s.source.split("\n").some(line=>line.includes("test(")&&line.includes(k)));
    if(matching.length && !details.has(k)) details.set(k,"Caso identificado en "+matching.map(s=>s.file).join(", "));
    const evidence = details.get(k) ?? (chat.includes(k)?"conversation.ts · defineTool · pendiente de ejecución":
      k==="sop.ejecutar.*"?"Alias del catálogo, sin efecto adicional":"Referencia histórica, sin equivalencia acreditada · "+row[8]);
    lines.push("| "+row[1]+" | "+row[6]+" | "+evidence+" |");
  }
  const report=lines.join("\n")+"\n";
  if(process.env.AG1_WRITE_MATRIX==="1") writeFileSync(target,report);
  assert.equal(read(target),report,"Regenerar y revisar la matriz C1");
});
