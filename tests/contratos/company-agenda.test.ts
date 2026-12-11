import test from "node:test";
import assert from "node:assert/strict";
import { projectDailyAgenda } from "../../apps/server/src/engine/agents/personas/agenda.ts";
const schedule={id:"office",tenantId:"agntia",revision:1,positionId:"sales",timeZone:"Atlantic/Canary",enabled:true,windows:[{weekday:1,start:"09:00",end:"17:00"}]};
const sop={id:"follow",version:1,name:"Follow",active:true,trigger:{type:"cron",value:"daily:10:00"}};
const input={tenantId:"agntia",positionId:"sales",date:"2026-12-14",schedule,sops:[sop],suspended:false};
test("agenda uses existing cron UTC semantics and local working hours",()=>{
 const a=projectDailyAgenda(input,"agntia");
 assert.equal(a.entries.length,1);
 assert.equal(a.entries[0].at,"2026-12-14T10:00:00.000Z");
 assert.equal(a.entries[0].authority,"none");
 assert.equal(a.entries[0].state,"planned");
});
test("agenda rejects foreign schedules and duplicate SOPs; suspended is empty",()=>{
 assert.throws(()=>projectDailyAgenda(input,"other"));
 assert.throws(()=>projectDailyAgenda({...input,sops:[sop,sop]},"agntia"));
 assert.equal(projectDailyAgenda({...input,suspended:true},"agntia").entries.length,0);
 assert.equal(projectDailyAgenda({...input,sops:[{...sop,active:false}]},"agntia").entries.length,0);
});
test("DST shifts UTC cron relative to Canary local hours",()=>{
 const base={...input,date:"2026-07-06",schedule:{...schedule,windows:[{weekday:1,start:"11:00",end:"12:00"}]}};
 assert.equal(projectDailyAgenda(base,"agntia").entries[0].at,"2026-07-06T10:00:00.000Z");
});
