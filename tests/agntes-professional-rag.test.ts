import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesProfessionalRagPin, preparedRagSourceVersion } from "../apps/server/src/engine/cognition/v2/rag.ts";
import type { RagSourceRecord } from "../apps/server/src/engine/rag.ts";
test("G16 pins exact indexed source version",()=>{
  const source: RagSourceRecord={id:"doc",sourceId:"doc",sourceName:"Manual",kind:"upload",revision:"1",status:"indexed",chunks:1,embedded:1,attempts:1,indexedAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z"};
  const pins=[{sourceId:source.id,sourceVersion:preparedRagSourceVersion(source)}];
  assert.equal(matchesProfessionalRagPin(source,pins),true);
  assert.equal(matchesProfessionalRagPin({...source,revision:"2"},pins),false);
  assert.equal(matchesProfessionalRagPin({...source,status:"failed"},pins),false);
  assert.equal(matchesProfessionalRagPin(source,[]),false);
});
