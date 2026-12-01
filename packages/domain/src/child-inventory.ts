import { z } from "zod";
export const childRepositoryNames = ["agntia-clientes","agntia-ventas","agntia-marketing","agntia-redes","agntia-gestoria","agntia-finanzas","agntia-ciberseguridad","agntia-legal","agntia-seguros","agntia-formacion","agntia-branding","agntia-dise-o","agntia-comunicacion","agntia-video","agntia-iadev","agntia-iamotion"] as const;
const repository = z.enum(childRepositoryNames);
const row = z.discriminatedUnion("status",[
 z.object({repository,status:z.literal("unverified")}).strict(),
 z.object({repository,status:z.literal("manifest-observed"),commit:z.string().regex(/^[a-f0-9]{40}$/),packageName:z.string().min(1).max(200),version:z.string().min(1).max(80),distribution:z.enum(["private-build","typed-client"])}).strict(),
 z.object({repository,status:z.literal("parent-dependency-observed"),dependency:z.string().min(1).max(240)}).strict(),
]);
/** Editorial evidence only: package metadata does not prove a callable operation. */
export function compileChildInventory(raw:unknown){
 const rows=z.array(row).length(childRepositoryNames.length).parse(raw);
 if(new Set(rows.map(r=>r.repository)).size!==childRepositoryNames.length)throw Error("CHILD_INVENTORY_DUPLICATE");
 return {rows:rows.sort((a,b)=>a.repository.localeCompare(b.repository)),authority:"none" as const,installable:false as const,operationsVerified:0 as const};
}
