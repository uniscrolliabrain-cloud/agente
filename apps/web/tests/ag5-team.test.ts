import {test} from "node:test";
import assert from "node:assert/strict";
import {teamFromOverview} from "../src/components/team/data.ts";
import {isSpaceConnected,isPilotSpace} from "../src/lib/connected-spaces.ts";
import type {CompanyOverview} from "../src/api/company.ts";
import type {AgentRole} from "../src/api/agents.ts";
const overview:CompanyOverview={tenant:{id:"A",name:"A"},role:"owner",canManageMembers:true,members:[{userId:"owner",name:"Ana",email:"ana@example.invalid",role:"owner",active:true}],agents:[{id:"role-a",name:"Pedro",active:true,owner:"owner"}],tasks:{total:1,running:1,waiting:0,succeeded:0,failed:0,recent:[{id:"task",title:"Real task",kind:"work",status:"running",updatedAt:"2026-12-12",assignedTo:"role-a",owner:"owner"}]}};
const foreign:AgentRole={id:"foreign",name:"Pedro",tone:"warm",avatar:"sky",objetivo:"private",sops:["private"],memories:[{kind:"identidad",text:"private"}],active:true};
test("real team never joins profiles by name or publishes private role fields",()=>{
 const team=teamFromOverview(overview,[foreign,{...foreign,id:"role-a"}]);
 assert.equal(team[0]?.status,"activo");
 assert.equal(team[1]?.status,"trabajando");
 assert.equal(team[1]?.work,"Real task");
 assert.equal(team[1]?.objetivo,undefined);
 assert.equal(team[1]?.memories,undefined);
 assert.equal(team[1]?.sops,undefined);
 assert.equal(team[1]?.load,undefined);
});
test("duplicate owner-local role IDs do not claim task attribution",()=>{
 const team=teamFromOverview({...overview,agents:[...overview.agents,{...overview.agents[0]!,owner:"other"}]},[]);
 assert.notEqual(team[1]?.id,team[2]?.id);
 assert.equal(team[1]?.status,"activo");
 assert.equal(team[2]?.status,"activo");
 assert.throws(()=>teamFromOverview({...overview,agents:[...overview.agents,...overview.agents]},[]));
});
test("foreign owner or completed task cannot imply current activity",()=>{
 for(const patch of [{owner:"other"},{status:"succeeded"}]){
  const team=teamFromOverview({...overview,tasks:{...overview.tasks,recent:[{...overview.tasks.recent[0]!,...patch}]}},[]);
  assert.equal(team[1]?.status,"activo");
 }
});
test("team remains an uncertified read pilot",()=>{
 assert.equal(isSpaceConnected("team"),false);
 assert.equal(isPilotSpace("team",true,true),true);
 assert.equal(isPilotSpace("team",true,false,true),false);
 assert.equal(isPilotSpace("team",false,true),false);
});
