import { z } from "zod";
import { skillSchema, type SkillsStore } from "./routes.ts";
import { digest } from "../engine/cognition/v2/storage.ts";

const pinSchema=z.strictObject({id:z.string().min(1).max(100),version:z.string().min(1).max(100),digest:z.string().regex(/^[a-f0-9]{64}$/)});

/** Read installed skill metadata from the native owner-scoped store.
 * No prompt, entrypoint, requirements or installation authority is returned. */
export async function readProfessionalSkills(db:Pick<SkillsStore,"get">,
  scope:{tenantId:string;owner:string},rawPins:readonly unknown[],assertAuthorized:()=>Promise<void>){
  if(!scope.tenantId||scope.tenantId==="system"||scope.tenantId.includes(":")||
    !scope.owner.startsWith(scope.tenantId+":")||scope.owner.length<=scope.tenantId.length+1||rawPins.length>100)
    throw Error("AGNTES_SKILL_SCOPE");
  const pins=rawPins.map(p=>pinSchema.parse(p));
  if(new Set(pins.map(p=>p.id)).size!==pins.length)throw Error("AGNTES_SKILL_DUPLICATE");
  const read=async()=>{
    const rows=[];
    for(const pin of pins){
      const raw=await db.get(scope.owner,"skills",pin.id);
      if(!raw){rows.push({id:pin.id,status:"unavailable"});continue;}
      const explicit=z.object({version:z.string().min(1),active:z.boolean()}).passthrough().safeParse(raw);
      if(!explicit.success){rows.push({id:pin.id,status:"unavailable"});continue;}
      const skill=skillSchema.parse(explicit.data);
      if(skill.id!==pin.id||skill.version!==pin.version||digest(skill)!==pin.digest||!skill.active){
        rows.push({id:pin.id,status:"unavailable"});continue;
      }
      rows.push({id:skill.id,name:skill.name,version:skill.version,category:skill.category,status:"registered",digest:pin.digest});
    }
    return rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  };
  await assertAuthorized();
  const rows=await read();
  if(digest(await read())!==digest(rows))throw Error("AGNTES_SKILL_CHANGED");
  await assertAuthorized();
  return {tenantId:scope.tenantId,rows,authority:"none",installable:false} as const;
}
