import { z } from "zod";
import { codeRepositoryScopeSchema } from "./code-context.ts";
const sha=z.string().regex(/^[a-f0-9]{40}$/);
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const path=z.string().min(1).max(512).refine(p=>!/[\\:\u0000-\u001f\u007f]/.test(p)&&p.split("/").every(x=>x!==""&&x!=="."&&x!==".."&&x.toLowerCase()!==".git"&&x.toLowerCase()!==".env"&&!x.toLowerCase().startsWith(".env.")));
export const codeSandboxSessionSchema=z.strictObject({
 id:z.uuid(),scope:codeRepositoryScopeSchema,
 repository:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,99}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/),
 expiresAt:z.iso.datetime(),
});
export type CodeSandboxSession=z.infer<typeof codeSandboxSessionSchema>;
const common={sessionId:z.uuid(),operationId:z.uuid()};
export const codeSandboxOperationSchema=z.discriminatedUnion("kind",[
 z.strictObject({...common,kind:z.literal("status")}),
 z.strictObject({...common,kind:z.literal("read"),path}),
 z.strictObject({...common,kind:z.literal("replace"),path,expectedSha256:digest,text:z.string().max(262144)}),
 z.strictObject({...common,kind:z.literal("diff")}),
 z.strictObject({...common,kind:z.literal("test"),profile:z.enum(["typecheck","unit","build"])}),
 z.strictObject({...common,kind:z.literal("commit"),message:z.string().trim().min(1).max(500),expectedHead:sha,expectedDiffSha256:digest}),
 z.strictObject({...common,kind:z.literal("push"),expectedHead:sha,expectedRemoteHead:sha.nullable()}),
]);
export type CodeSandboxOperation=z.infer<typeof codeSandboxOperationSchema>;
