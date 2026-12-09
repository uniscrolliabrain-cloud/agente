import assert from "node:assert/strict";
import {test} from "node:test";
import {laneFor,validatePage} from "../src/workspaces/tasks-automations-v1/live-task-model.ts";
test("waiting and unknown states never become success",()=>{assert.equal(laneFor("waiting_input"),"Revisión / espera");assert.equal(laneFor("waiting_approval"),"Revisión / espera");assert.equal(laneFor("outcome_unknown"),"Estado no reconocido");assert.equal(laneFor("failed"),"Interrumpida");});
test("same record id in another tenant does not cross the page boundary",()=>{const row={id:"same",title:"A",kind:"sop",status:"queued",assignedTo:null,goalId:null,createdAt:"2026-12-09",updatedAt:"2026-12-09",nextRunAt:null,actionId:null};const page={tenantId:"A",items:[row],nextCursor:null};assert.equal(validatePage(page,"A").items[0]?.id,"same");assert.throws(()=>validatePage(page,"B"));assert.throws(()=>validatePage({...page,items:[row,row]},"A"));});
