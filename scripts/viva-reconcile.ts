import {buildReconciliation,readReconciliationInput} from "./lib/viva-reconciliation.ts";

const args=process.argv.slice(2);
if(args.some(a=>a!=="--require-ready")||args.length>1)throw Error("Usage: pnpm exec tsx scripts/viva-reconcile.ts [--require-ready]");
try{
  const report=await buildReconciliation(readReconciliationInput());
  process.stdout.write(JSON.stringify(report,null,2)+"\n");
  // Structural reconciliation is not certification.
  if(args.includes("--require-ready")&&report.certification==="NO_GO")process.exitCode=2;
}catch(error){
  console.error("VIVA reconciliation failed:",error instanceof Error?error.message:"unknown error");
  process.exitCode=1;
}
