import { createHash } from "node:crypto";
import { z } from "zod";
import type { ComputerService } from "../../computer.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutor, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

const text = z.string().min(1).max(2000).refine(v => !v.includes("\0"));
const optionalText = text.optional();
const quote = (v: string) => "'" + v.replace(/'/g, "'\\''") + "'";
const json = (v: unknown) => quote(JSON.stringify(v));
const base = "/workspace/skills/";
const python = (file: string, args: string[] = []) => "/usr/bin/python3 -I " + quote(base + file) + " " + args.join(" ");
const arg = (key: string, value: string) => quote("--" + key + "=" + value);
const stdin = (file: string, data: unknown, args: string[] = []) => "printf %s " + json(data) + " | " + python(file, args);
const amount = z.number().finite().nonnegative().max(1e9);
const row = z.strictObject({amount, paid:z.boolean()});
const obj = z.record(z.string(), z.unknown());
type Definition = { id:string; file:string; blob:string; writes:boolean; input:z.ZodType; output:z.ZodType; command:(data:unknown,path:string)=>string };
function define<T>(id:string,file:string,blob:string,writes:boolean,input:z.ZodType<T>,output:z.ZodType,command:(data:T,path:string)=>string):Definition {
  return {id,file,blob,writes,input,output,command:(data,path)=>command(input.parse(data),path)};
}
const defs = [
 define("factura","factura/main.py","1e293bdcd3609650765a9d5bec9e481bb9e44829",true,
 z.strictObject({client:text,amount,concept:optionalText,period:optionalText}),
 z.object({number:text,client:text,amount:z.number(),vat:z.number(),total:z.number(),path:text}),
 (d,p)=>python("factura/main.py",[arg("client",d.client),arg("amount",String(d.amount)),arg("concept",d.concept??"Servicios profesionales"),arg("period",d.period??""),arg("out",p)])),
 define("facturacion","facturacion/pipeline.py","a239193633ce541b156861deae448da9e5634572",false,
 z.array(row).max(100),z.object({total:z.number(),count:z.number().int(),unpaid:z.array(row)}),
 d=>stdin("facturacion/pipeline.py",d)),
 define("propuesta","propuesta/main.py","d019f4ab48bc35d08abdea71388ca4323794f09c",true,
 z.strictObject({client:text,scope:text}),z.object({client:text,path:text}),
 (d,p)=>python("propuesta/main.py",[arg("client",d.client),arg("scope",d.scope),arg("out",p)])),
 define("audit-web","audit-web/main.py","8e6857f15c72414b4571f0e0b741a29d8f3aeb21",false,
 z.strictObject({url:z.url(),html:z.string().min(1).max(8000),title:optionalText,final_url:z.url().optional()}),
 z.object({url:z.string(),final_url:z.string(),https:z.boolean(),title:z.string(),h1_count:z.number(),img_count:z.number(),img_without_alt:z.number()}).passthrough(),
 d=>stdin("audit-web/main.py",d,["--stdin"])),
 define("alta-cliente","alta-cliente/main.py","30d4d39932addf93990909f7c8918945f70a1627",false,
 z.strictObject({name:text,company:text,cif:text,email:z.email(),need:optionalText,budget:amount.optional()}),
 z.discriminatedUnion("valid",[z.object({valid:z.literal(true),client:obj,next_steps:z.array(z.string())}),z.object({valid:z.literal(false),error:text})]),
 d=>python("alta-cliente/main.py",[json(d)])),
 define("gmb-post-prepare","gmb-post-prepare/main.py","d0c752b70ecafa3a702be17ac0c87011f7553972",false,
 z.strictObject({text,photo:optionalText}),z.object({packaged:obj,note:text}),
 d=>python("gmb-post-prepare/main.py",[arg("text",d.text),arg("photo",d.photo??"")])),
 define("social-post-prepare","social-post-prepare/main.py","9131a306ecbdbb0405a3c5ccd0faffe9ad797d05",false,
 z.strictObject({brief:text}),z.object({variants:z.record(z.string(),z.object({text:z.string(),max_chars:z.number(),fits:z.boolean()}))}),
 d=>python("social-post-prepare/main.py",[arg("brief",d.brief)])),
 define("whatsapp-reply-prepare","whatsapp-reply-prepare/main.py","4d9cc7f7f4eb76f34376b5c024c887cdd45a4e3c",false,
 z.strictObject({message:text,tone:z.enum(["formal","cercano"]).default("cercano")}),z.object({category:text,draft:text,note:text}),
 d=>python("whatsapp-reply-prepare/main.py",[arg("message",d.message),arg("tone",d.tone)])),
];

/** Trusted composition must attest the immutable sandbox image and bind its
 * owner to this exact execution context. Workspace scripts are mutable, so
 * never use this adapter unless the resolver verifies a protected skill path.
 */
export interface VerifiedSkillSandbox {
  tenantId:string; actorId:string; owner:string;
  computer:Pick<ComputerService,"execute">;
  verifiedBlobs:Readonly<Record<string,string>>;
}
export function createVmSkillPackage(resolve:(ctx:CapabilityExecutionContext)=>Promise<VerifiedSkillSandbox>):CapabilityPackage {
  const executors:Record<string,CapabilityExecutor> = {};
  const capabilities = defs.map(def => {
    const id = "vm."+def.id;
    const outputEnvelope = z.strictObject({ result: def.output, receiptId: z.string().min(1), reviewRequired: z.literal(true) });
    executors[id] = async (input,ctx) => {
      const parsed = def.input.parse(input);
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("VM_SKILL_CLAIM_REQUIRED");
      const sandbox = await resolve(ctx);
      if (sandbox.tenantId !== ctx.tenantId || sandbox.actorId !== ctx.actorId || !sandbox.owner)
        throw Error("VM_SKILL_SCOPE_MISMATCH");
      if (sandbox.verifiedBlobs[def.file] !== def.blob) throw Error("VM_SKILL_INTEGRITY_REQUIRED");
      const key = createHash("sha256").update(JSON.stringify([ctx.tenantId,ctx.actorId,id,ctx.idempotencyKey])).digest("hex");
      const path = "/workspace/" + key + ".html";
      const command = def.command(parsed,path);
      if (command.length > 16000) throw Error("VM_SKILL_INPUT_BUDGET");
      ctx.signal.throwIfAborted();
      const receipt = await sandbox.computer.execute(sandbox.owner,{command,cwd:"/workspace"},{idempotencyKey:key,signal:ctx.signal});
      const uncertain = (message: string) =>
        Object.assign(Error(message), { outcome: "unknown", receiptId: receipt.id });
      if (receipt.status !== "succeeded" || receipt.exitCode !== 0 || receipt.truncated || ctx.signal.aborted)
        throw uncertain("VM_SKILL_OUTCOME_UNKNOWN");
      let raw: unknown;
      try {
        raw = JSON.parse(receipt.stdout);
      } catch {
        throw uncertain("VM_SKILL_OUTPUT_INVALID");
      }
      const parsedOutput = outputEnvelope.safeParse({ result: raw, receiptId: receipt.id, reviewRequired: true });
      if (!parsedOutput.success) throw uncertain("VM_SKILL_OUTPUT_INVALID");
      if (def.writes && (parsedOutput.data.result as { path?: string }).path !== path)
        throw uncertain("VM_SKILL_OUTPUT_PATH_MISMATCH");
      return { output: parsedOutput.data, externalRef: receipt.id };
    };
    return capabilityContractSchema.parse({id,version:"1.1.0",name:id,kind:"skill",risk:def.writes?"medium":"low",
      description:"Offline historical VM skill; output requires review, never publishes or sends.",
      inputs:{schema:z.toJSONSchema(def.input)},outputs:{schema:z.toJSONSchema(outputEnvelope)},
      sideEffects:def.writes?[{kind:"write",target:"sandbox",reversible:true}]:[],
      idempotency:"at-most-once",retryable:false,requiresApproval:def.writes,tags:["vm","draft"]});
  });
  return {manifest:{packageName:"@agntia/vm-skills",version:"1.1.0",contractVersion:1,origin:"vm",capabilities},executors};
}
