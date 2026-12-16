import { z } from "zod";
import type { Store } from "../../../../db.ts";
import { currentTenantScope } from "../../../../tenant-scope.ts";
import { withTenantRls } from "../../../../db-rls.ts";
import type { CognitiveIdentity } from "../../../../../../../packages/domain/src/cognition-v2.ts";
import type { MethodSource } from "./confirmed-method.ts";

const notebookId = z.string().regex(/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/);
const blockId = z.string().min(1).max(100).regex(/^[A-Za-z0-9_-]+$/);
const pageSchema = z.object({
  id: notebookId, tenantId: z.string().min(1),
  version: z.number().int().positive(),
  blocks: z.array(z.strictObject({id:blockId,kind:z.enum(["text","heading","list","quote","link"]),text:z.string().max(20000)})).min(1).max(256),
}).refine(page => new Set(page.blocks.map(block=>block.id)).size === page.blocks.length);
type Reference = Omit<MethodSource,"text">;

/** Adapter to the existing company notebook record, not another document store.
 * Access callback must use fresh native notebook ACL (owner-only at this base).
 * Reads exact current version only; never reconstruct historical text from a
 * confirmed method snapshot or use a client-supplied block.
 * With laterRevisions the block is read from the page as it is now; the caller's digest
 * over its text decides whether it is still the same one. */
export function notebookMethodSource(
  db: Store, canReadNotebook: (identity: CognitiveIdentity) => Promise<boolean>,
  options: { laterRevisions?: boolean } = {},
) {
  const serves = (version: number, asked: number) => options.laterRevisions ? version >= asked : version === asked;
  return async (identity: CognitiveIdentity, ref: Reference): Promise<MethodSource | null> => {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId ||
        identity.owner !== identity.actorId || identity.purpose !== "chat" ||
        ref.tenantId !== identity.tenantId || /[:\s\x00-\x1f\x7f]/.test(identity.tenantId) ||
        ["system","default"].includes(identity.tenantId) ||
        !notebookId.safeParse(ref.documentId).success || !blockId.safeParse(ref.blockId).success ||
        !Number.isSafeInteger(ref.revision) || ref.revision < 1 ||
        !await canReadNotebook(identity)) return null;
    return withTenantRls(db,identity.tenantId,async ()=>{
      const owner = identity.tenantId + ":" + identity.tenantId;
      const read = async () => pageSchema.safeParse(await db.get(owner,"company-notebook-pages",ref.documentId));
      const first = await read();
      if (!first.success || first.data.tenantId !== ref.tenantId ||
          first.data.id !== ref.documentId || !serves(first.data.version, ref.revision)) return null;
      const block = first.data.blocks.find(item=>item.id===ref.blockId);
      if (!block?.text.trim() || !await canReadNotebook(identity)) return null;
      const latest = await read();
      if (!latest.success || latest.data.tenantId !== ref.tenantId || latest.data.id !== ref.documentId ||
          latest.data.version !== first.data.version ||
          latest.data.blocks.find(item=>item.id===ref.blockId)?.text !== block.text) return null;
      return {...ref,text:block.text};
    });
  };
}
