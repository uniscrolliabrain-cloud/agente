import {test} from "node:test";
import assert from "node:assert/strict";
import {statusLabel,statusTone,isAttention,humanKind} from "../src/components/command-center/labels.ts";
import {laneFor,validatePage,assertPageAdvance,taskEvidence,type TaskRow} from "../src/workspaces/tasks-automations-v1/live-task-model.ts";
const row:TaskRow={id:"task",title:"Operation",kind:"operation",status:"scheduled",assignedTo:null,goalId:null,createdAt:"2026-12-12T10:00:00Z",updatedAt:"2026-12-12T10:00:00Z",nextRunAt:"2026-12-12T11:00:00Z",actionId:null};
test("uncertain, omitted and unknown are not success or cancellation",()=>{
 assert.equal(statusLabel("outcome_unknown"),"Resultado incierto");
 assert.equal(statusTone("outcome_unknown"),"waiting");
 assert.equal(isAttention("outcome_unknown"),true);
 assert.equal(statusLabel("unexpected"),"Estado no reconocido");
 assert.equal(laneFor("outcome_unknown"),"Resultado incierto");
 assert.equal(laneFor("omitted"),"Omitida");
 assert.equal(humanKind("operation"),"Operación");
 assert.match(taskEvidence({...row,status:"succeeded"}),/no verificados/);
 assert.match(taskEvidence({...row,status:"outcome_unknown"}),/no reintentar/);
});
test("task page rejects foreign tenant, invalid dates and duplicate IDs",()=>{
 const page={tenantId:"A",items:[row],nextCursor:null};
 assert.equal(validatePage(page,"A").items.length,1);
 assert.throws(()=>validatePage(page,"B"));
 assert.throws(()=>validatePage({...page,items:[{...row,nextRunAt:"bad"}]},"A"));
 assert.throws(()=>validatePage({...page,items:[row,row]},"A"));
});
test("pagination cannot repeat the same continuation",()=>{
 const cursor={cursorId:"task",cursorUpdatedAt:row.updatedAt};
 const page=validatePage({tenantId:"A",items:[row],nextCursor:cursor},"A");
 assert.throws(()=>assertPageAdvance(page,cursor));
 assert.doesNotThrow(()=>assertPageAdvance(page,null));
 assert.doesNotThrow(()=>assertPageAdvance({...page,nextCursor:null},cursor));
});
