import { verifyVendoredRelease } from "./vendored-release.ts";
import { z } from "zod";
import { assertCatalogFresh, quoteSnapshotSchema, resolvePrice } from "@agntia-ventas/sales";
import { digest } from "../cognition/v2/storage.ts";
import { installSalesCapabilityPackage, type SalesQuoteHostPort } from "./sales-package.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";

const record = z.strictObject({
 tenantId:z.string().min(1),actorId:z.string().min(1),requestRef:z.string().min(1),
 revision:z.string().min(1),expiresAt:z.string().datetime({offset:true}),snapshot:quoteSnapshotSchema
});
function currentQuote(row: z.infer<typeof record>, now: number): boolean {
 if (Date.parse(row.expiresAt) <= now || Date.parse(row.snapshot.now) > now) return false;
 const { snapshot } = row;
 if (snapshot.discountMandate && Date.parse(snapshot.discountMandate.expiresAt) <= now) return false;
 const currentTime = new Date(now).toISOString();
 const refs = new Set(snapshot.lines.map(line => line.productRef));
 try {
   for (const product of snapshot.products) if (refs.has(product.id)) assertCatalogFresh(product, currentTime);
   for (const ref of refs) {
     const reviewedPrice = resolvePrice(snapshot.priceBook, ref, snapshot.now);
     if (digest(resolvePrice(snapshot.priceBook, ref, currentTime)) !== digest(reviewedPrice)) return false;
   }
   return true;
 } catch {
   return false;
 }
}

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
     if(!row||!currentQuote(row,now())) throw Error("SALES_SNAPSHOT_UNAVAILABLE");
     const {expiresAt:_,...scope}=row;return structuredClone(scope);
   },
   async current(ctx,scope){
     const row=find(ctx.tenantId,ctx.actorId,scope.requestRef);
     return !!row&&currentQuote(row,now())&&row.revision===scope.revision&&digest(row.snapshot)===digest(scope.snapshot);
   }
 };
}
/** Bind each package actually resolved by the CPQ adapter to the verified release. */
export function measureSalesArtifact(): string {
  verifyVendoredRelease("@agntia-ventas/contracts", "dogfooding-02/agntia-ventas-contracts-0.1.0.tgz",
    "40abd6f71c1427ae97dac67160ec0df4b5e713266f496232dbcf0cf6462d8ec2");
  verifyVendoredRelease("@agntia-ventas/domain", "dogfooding-02/agntia-ventas-domain-0.1.0.tgz",
    "20731fe8f46592415ea2538c7b675b56ef763d315fec3aee2063d2136eb431a8");
  return verifyVendoredRelease("@agntia-ventas/sales", "dogfooding-02/agntia-ventas-sales-0.1.0.tgz",
    "506700ef03e9e72e39aace64a4ffd56169e583ed4296adac1b362318f52713e6");
}
export function installConfiguredSales(target:Parameters<typeof installSalesCapabilityPackage>[0],pin:CapabilityPackagePin){
 const host=createConfiguredSalesHost(process.env.SALES_QUOTE_SNAPSHOTS);
 return installSalesCapabilityPackage(target,pin,host,()=>measureSalesArtifact());
}
