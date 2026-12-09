import {test} from "node:test";
import assert from "node:assert/strict";
import {draftStatusLabel} from "../src/workspaces/comunicaciones/whatsapp-read-model.ts";
const state=(status:string)=>({status,needsReprepare:false,requiresReconciliation:false});
test("provider acceptance is not delivery",()=>assert.match(draftStatusLabel(state("accepted")),/entrega no verificada/));
test("unknown and stale dispatch never imply safe retry",()=>{assert.match(draftStatusLabel(state("outcome_unknown")),/conciliación/);assert.match(draftStatusLabel({...state("dispatching"),requiresReconciliation:true}),/conciliación/);});
test("legacy and unfamiliar statuses stay explicit",()=>{assert.match(draftStatusLabel({...state("awaiting_review"),needsReprepare:true}),/nueva preparación/);assert.equal(draftStatusLabel(state("other")),"Estado no reconocido");});
