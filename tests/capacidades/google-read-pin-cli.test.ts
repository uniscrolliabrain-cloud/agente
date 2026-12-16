import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createGoogleReadPackage } from "../../apps/server/src/engine/capabilities/google-read-package.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

test("native Drive pin generation does not read unrelated child artifacts",()=>{
  const cwd=mkdtempSync(join(tmpdir(),"drive-pin-"));
  try {
    const script=fileURLToPath(new URL("../../scripts/capability-pins.ts",import.meta.url));
    const loader=import.meta.resolve("tsx");
    const result=execFileSync(process.execPath,["--import",loader,script,"@agntia/google-drive-read"],{cwd,encoding:"utf8"});
    const unavailable=async():Promise<never>=>{throw Error("unexpected provider call");};
    const m=createGoogleReadPackage({resolve:unavailable,current:unavailable}).manifest;
    assert.deepEqual(JSON.parse(result),[{packageName:m.packageName,version:m.version,origin:m.origin,manifestDigest:digest(m)}]);
  } finally {rmSync(cwd,{recursive:true,force:true});}
});
