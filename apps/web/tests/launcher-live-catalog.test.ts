import assert from "node:assert/strict";
import { test } from "node:test";
import { matchRegisteredApp } from "../src/workspaces/apps-launcher/live-catalog.ts";
const row={id:"gmail",slug:"01-gmail",family:"comunicacion",title:"Correo",reference:"Gmail"};
test("exact slug, no guessed id or display name",()=>{
  assert.equal(matchRegisteredApp("01-gmail",[row]),row);
  assert.equal(matchRegisteredApp("gmail",[row]),undefined);
  assert.equal(matchRegisteredApp("Gmail",[row]),undefined);
  assert.equal(matchRegisteredApp("01-gmail",[]),undefined);
});
test("duplicate slug fails closed",()=>assert.throws(()=>matchRegisteredApp("01-gmail",[row,{...row,id:"another"}])));
