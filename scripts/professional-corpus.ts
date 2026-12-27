// Revisa, indexa y vincula un documento propio sin arrancar el chat ni los workers.
import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { readConfig } from "../apps/server/src/config.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { loadInstalledPersonas } from "../apps/server/src/kernel/personas-bootstrap.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { readPublishedActorProfessionalContext } from "../apps/server/src/engine/agents/personas/actor-knowledge.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { RagService } from "../apps/server/src/engine/rag.ts";
import { EnvTenantConfigResolver } from "../apps/server/src/kernel/index.ts";
import { professionalRagBindingDigest, registerProfessionalRagBinding } from "../apps/server/src/engine/cognition/v2/professional-rag-bindings.ts";
import { ingestReviewedProfessionalDocument, prepareProfessionalCorpus } from "./lib/professional-corpus.ts";

class ReviewRequired extends Error {
  constructor(readonly digest: string) { super("Revisión requerida"); }
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { manifest: { type: "string" }, cognition: { type: "string" }, tenant: { type: "string" },
      persona: { type: "string" }, owner: { type: "string" }, ref: { type: "string" },
      confirmo: { type: "string" }, ingesta: { type: "string" }, help: { type: "boolean" } },
    allowPositionals: true,
  });
  const action = positionals[0];
  if (values.help || !action) {
    console.log("pnpm corpus:profesional plan|indexar|vincular --manifest <json> --cognition <json> --tenant <empresa> --persona <id> --owner <id de usuario> --ref <id> [--confirmo <digest>] [--ingesta <digest>]");
    return;
  }
  if (!["plan", "indexar", "vincular"].includes(action) || positionals.length !== 1) throw Error("CORPUS_ORDEN_INVALIDA");
  const { manifest, cognition, tenant, persona, owner, ref } = z.object({
    manifest: z.string(), cognition: z.string(), tenant: z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/),
    persona: z.string().min(1).max(100), owner: z.string().min(1).max(200), ref: z.string().min(1).max(100),
  }).parse(values);
  if (process.env.AGNTIA_PROFESSIONAL_CORPUS !== "true") throw Error("CORPUS_DESACTIVADO");
  const cfg = readConfig();
  if (!cfg.databaseUrl || process.env.MULTI_TENANT_SHARED === "true") throw Error("CORPUS_REQUIERE_POSTGRES_AUTONOMO");
  const db = await createStore({ databaseUrl: cfg.databaseUrl, dataDir: cfg.dataDir });
  try {
    const tenants = new TenantService(db, cfg);
    const users = new UserService(db);
    const readPublication = async () => {
      if (!tenants.allowsTenant(tenant) || !(await users.getById(owner))?.active ||
          (await tenants.findMembership(owner, tenant))?.role !== "owner" || (await tenants.tenantState(tenant)).suspended)
        throw Error("CORPUS_PROPIETARIO_DENEGADO");
      const registry = new PersonaRegistry();
      await loadInstalledPersonas(registry, db, [tenant]);
      const published = await readPublishedActorProfessionalContext(db, registry, { tenantId: tenant, actorId: owner }, persona);
      if (!published?.context || !published.knowledgeRefs.includes(ref)) throw Error("CORPUS_REFERENCIA_NO_PUBLICADA");
      return { ...published, context: published.context };
    };
    const published = await readPublication();
    const scope = { tenantId: tenant, actorId: owner, identityId: published.context.identityId,
      publicationId: published.publicationId, publicationDigest: published.publicationDigest,
      activationRevision: published.activationRevision, activationReceiptId: published.activationReceiptId };
    const identity = { tenantId: tenant, actorId: owner, owner };
    const root = resolve(import.meta.dirname, "..");
    const corpus = await prepareProfessionalCorpus(JSON.parse(await readFile(manifest, "utf8")), scope.identityId,
      JSON.parse(await readFile(cognition, "utf8")), async path => {
        const candidate = await realpath(resolve(root, path)).catch(() => realpath(resolve(root, "docs/legacy", path)));
        const rel = relative(root, candidate);
        if (!rel || isAbsolute(rel) || rel.split(sep)[0] === "..") throw Error("CORPUS_ARCHIVO_FUERA_DEL_REPO");
        if ((await stat(candidate)).size > 2_000_000) throw Error("PROFESSIONAL_CORPUS_SIZE");
        return readFile(candidate);
      });
    const assertCurrent = async () => {
      if (JSON.stringify(await readPublication()) !== JSON.stringify(published)) throw Error("CORPUS_PUBLICACION_CAMBIO");
    };
    const rag = new RagService(new TenantScopedStore(db, async () => tenant), tenants, new EnvTenantConfigResolver());
    const loaded = await runInTenantScope({ tenantId: tenant, actorId: owner }, async () => {
      try {
        const indexed = await ingestReviewedProfessionalDocument(corpus, ref, identity, scope, published.knowledgeRefs,
          { source: rag.source.bind(rag), ingestSource: action === "indexar" ? rag.ingestSource.bind(rag) : async () => { throw Error("CORPUS_FUENTE_NO_INDEXADA"); } },
          async proof => {
            if (action === "plan") throw new ReviewRequired(proof.digest);
            if ((action === "indexar" ? values.confirmo : values.ingesta) !== proof.digest)
              throw Error("CORPUS_CONFIRMACION_INGESTA_NO_COINCIDE");
          }, assertCurrent);
        const bindingDigest = professionalRagBindingDigest(scope, owner, indexed);
        if (action === "indexar") return { sourceId: indexed.documentId, siguienteConfirmacion: bindingDigest };
        if (values.confirmo !== bindingDigest) throw Error("CORPUS_CONFIRMACION_VINCULO_NO_COINCIDE");
        return registerProfessionalRagBinding(db, identity, scope, published.knowledgeRefs, indexed,
          { source: rag.source.bind(rag) }, "corpus:" + bindingDigest, async proof => {
            await assertCurrent();
            if (proof.tenantId !== tenant || proof.digest !== values.confirmo) throw Error("CORPUS_APROBACION_DENEGADA");
          }, assertCurrent);
      } catch (error) {
        if (error instanceof ReviewRequired) return { reference: ref, confirmarIngesta: error.digest };
        throw error;
      }
    });
    console.log(JSON.stringify(loaded));
  } finally { await db.close(); }
}

await main().catch(error => {
  const reason = error instanceof Error ? error.message : "";
  console.error(/^[A-Z_]{4,80}$/.test(reason) ? reason : "No se pudo completar la operación de corpus.");
  process.exitCode = 1;
});
