import { test } from "node:test";
import assert from "node:assert/strict";
import { rasterImageType } from "./attachment-vision.ts";

test("recognizes supported raster signatures",()=>{
 const cases = [
  [[137,80,78,71,13,10,26,10],"image/png"],
  [[255,216,255],"image/jpeg"],
  [[71,73,70,56,55,97],"image/gif"],
  [[71,73,70,56,57,97],"image/gif"],
  [[82,73,70,70,0,0,0,0,87,69,66,80],"image/webp"],
 ] as const;
 for(const [bytes,mime] of cases) assert.equal(rasterImageType(Uint8Array.from(bytes)),mime);
});
test("rejects unknown and incomplete signatures",()=>{
 for(const bytes of [[],[137,80,78,71],[255,216],[82,73,70,70],Array.from(Buffer.from("<svg/>"))]){
  assert.equal(rasterImageType(Uint8Array.from(bytes)),undefined);
 }
});
