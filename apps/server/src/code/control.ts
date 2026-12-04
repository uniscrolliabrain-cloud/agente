// Founder bridge controls, not an OS sandbox. The engine is still a trusted
// local process and can bypass these gates through its own tools.
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
export const controlsSchema = z.strictObject({
  engineRuns: z.boolean(), terminal: z.boolean(), sprints: z.boolean(),
});
export type Controls = z.infer<typeof controlsSchema>;
export const defaultControls: Controls = { engineRuns: true, terminal: true, sprints: false };
export async function readControls(root: string): Promise<Controls> {
  try { return controlsSchema.parse(JSON.parse(await readFile(join(root,"controls.json"),"utf8"))); }
  catch(e) { if ((e as NodeJS.ErrnoException).code==="ENOENT") return {...defaultControls}; throw e; }
}
export async function writeControls(root: string, raw: unknown) {
  const value=controlsSchema.parse(raw);
  await mkdir(root,{recursive:true,mode:0o700});
  const tmp=join(root,"controls-"+randomUUID()+".tmp");
  await writeFile(tmp,JSON.stringify(value),{mode:0o600,flush:true});
  await rename(tmp,join(root,"controls.json"));
  return value;
}
export const sprintSchema = z.strictObject({
  minutes: z.union([z.literal(20),z.literal(50),z.literal(90),z.literal(180)]),
  maxTurns: z.number().int().min(1).max(12),
  continuation: z.string().trim().min(1).max(4000),
});
export type SprintPlan=z.infer<typeof sprintSchema>;
export function nextSprintAction(input:{deadline:number;now:number;turn:number;maxTurns:number;exit:number|null;cancelled:boolean;enabled:boolean}) {
  if(input.cancelled || !input.enabled) return "cancelled";
  if(input.now>=input.deadline) return "expired";
  if(input.exit!==0) return "failed";
  if(input.turn>=input.maxTurns) return "turn_limit";
  return "continue";
}
