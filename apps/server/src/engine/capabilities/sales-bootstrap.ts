import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { z } from "zod";
import { quoteSnapshotSchema } from "@agntia-ventas/sales";
import { digest } from "../cognition/v2/storage.ts";
import { installSalesCapabilityPackage, type SalesQuoteHostPort } from "./sales-package.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";

const record = z.strictObject({
 tenantId:z.string().min(1),actorId:z.string().min(1),requestRef:z.string().min(1),
 revision:z.string().min(1),expiresAt:z.string().datetime({offset:true}),snapshot:quoteSnapshotSchema
});
/** Operator-provisioned dogfooding snapshots, not model input or tenant grants.
 * Kernel approval and published bundle are still required. */
export function createConfiguredSalesHost(raw: string | undefined, now=()=>Date.now()): SalesQuoteHostPort {
 if(!raw || raw.length>512*1024) throw Error("SALES_SNAPSHOTS_REQUIRED");
 const rows=z.array(record).min(1).max(100).parse(JSON.parse(raw));
 const keys=new Set<string>();
 for(const row of rows){
   const key=JSON.stringify([row.tenantId,row.actorId,row.requestRef]);
   if(keys.has(key)||row.snapshot.tenantId!==row.tenantId) throw Error("SALES_SNAPSHOT_CONFIG_INVALID");
   keys.add(key);
 }
 const find=(tenantId:string,actorId:string,requestRef:string)=>rows.find(r=>r.tenantId===tenantId&&r.actorId===actorId&&r.requestRef===requestRef);
 return {
   async resolve(ctx,requestRef){
     const row=find(ctx.tenantId,ctx.actorId,requestRef);
     if(!row||Date.parse(row.expiresAt)<=now()) throw Error("SALES_SNAPSHOT_UNAVAILABLE");
     const {expiresAt:_,...scope}=row;return structuredClone(scope);
   },
   async current(ctx,scope){
     const row=find(ctx.tenantId,ctx.actorId,scope.requestRef);
     return !!row&&Date.parse(row.expiresAt)>now()&&row.revision===scope.revision&&digest(row.snapshot)===digest(scope.snapshot);
   }
 };
}
const sha=(data:Buffer|string)=>createHash("sha256").update(data).digest("hex");
const require=createRequire(import.meta.url);
/** Pin is measured from the immutable vendored bytes and installed executable files.
 * Runtime images must retain vendor artifacts when this package is enabled. */
export function measureSalesArtifact():string {
 const artifacts=[
   ["contracts","40abd6f71c1427ae97dac67160ec0df4b5e713266f496232dbcf0cf6462d8ec2"],
   ["domain","20731fe8f46592415ea2538c7b675b56ef763d315fec3aee2063d2136eb431a8"],
   ["sales","ac4c05271317deab0253f3f24e23cfd98f875a6155d5af8c65a683e9d5fd10a5"],
 ] as const;
 for(const [name,expected] of artifacts){
   const bytes=readFileSync(join(process.cwd(),"vendor",`agntia-ventas-${name}-0.1.0.tgz`));
   if(sha(bytes)!==expected) throw Error("SALES_ARTIFACT_MISMATCH");
 }
 // The lockfile and frozen install bind the package graph to these exact tarballs.
 // Independently check the imported entry and critical CPQ implementations.
 const root=dirname(require.resolve("@agntia-ventas/sales"));
 const expectedFiles:Record<string,string>={
 "index.js":"bdaeccb304fdd9cc71235f1a6e627c3ad5488e707bb0544ba46c673331c551f8",
 "quote-sdk.js":"b8452d73dbde0b31ab89900387240f528f77843f7bfead42065cc6602b5a254c",
 "pricing.js":"762ca07121b001466ec968fa5777401f8b88710494a1cb886d4c6c801ab5d1dc",
 "commercial.js":"b0d785623aa6c64c3512ab9d60b7228d9f9cdadff166ecd706eef160a27cf3b1"
 };
 for(const [file,expected] of Object.entries(expectedFiles)) if(sha(readFileSync(join(root,file)))!==expected)throw Error("SALES_INSTALLED_ARTIFACT_MISMATCH");
 return artifacts[2][1];
}
export function installConfiguredSales(target:Parameters<typeof installSalesCapabilityPackage>[0],pin:CapabilityPackagePin){
 const host=createConfiguredSalesHost(process.env.SALES_QUOTE_SNAPSHOTS);
 return installSalesCapabilityPackage(target,pin,host,()=>measureSalesArtifact());
}
