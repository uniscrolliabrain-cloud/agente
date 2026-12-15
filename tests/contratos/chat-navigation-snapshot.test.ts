import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { snapshotChatNavigation } from "../../apps/web/src/api/chat-navigation.ts";

describe("transversal navigation snapshot", () => {
  it("keeps the sent exercise and revision after navigation and source mutation", () => {
    const current = { surfaceId:"company", sectionId:"relaciones", exerciseId:"relaciones-01",
      resource:{id:"relaciones-01",revision:"2"}, selection:{resourceId:"relaciones-01",revision:"2",blockId:"b1"},
      pinnedSources:[{id:"source-a",revision:"1"}] };
    const sent = snapshotChatNavigation(current);
    current.exerciseId = "relaciones-02";
    current.resource.revision = "3";
    current.selection.blockId = "b2";
    current.pinnedSources[0].revision = "2";
    assert.deepEqual(sent,{surfaceId:"company",sectionId:"relaciones",exerciseId:"relaciones-01",resource:{id:"relaciones-01",revision:"2"},selection:{resourceId:"relaciones-01",revision:"2",blockId:"b1"},pinnedSources:[{id:"source-a",revision:"1"}]});
  });
  it("does not copy tenant identity, text or arbitrary properties", () => {
    const proposed = {surfaceId:"projects",tenantId:"other",text:"untrusted",resource:{id:"p1",revision:"1",secret:"x"}};
    assert.deepEqual(snapshotChatNavigation(proposed),{surfaceId:"projects",resource:{id:"p1",revision:"1"}});
  });
  it("bounds pinned references", () => {
    assert.equal(snapshotChatNavigation({surfaceId:"documents",pinnedSources:Array.from({length:25},(_,i)=>({id:String(i),revision:"1"}))}).pinnedSources?.length,20);
  });
});
