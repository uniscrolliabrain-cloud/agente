import test from "node:test";
import assert from "node:assert/strict";
import {readIdentities,peopleFromCompany,projectDepartment,projectPortfolio,matchingProjects,searchDirectory,projectStatus} from "../src/product/company/directory.ts";
import type {CompanyOverview} from "../src/api/company.ts";
const overview:CompanyOverview={tenant:{id:"t",name:"Empresa"},role:"owner",canManageMembers:true,members:[{userId:"1",name:"Álvaro",email:"a@example.invalid",role:"owner",active:true},{userId:"2",name:"Álvaro",email:"b@example.invalid",role:"member",active:false}],agents:[],tasks:{total:0,running:0,waiting:0,succeeded:0,failed:0,recent:[]}};
test("people use identity, not name; active membership is not presence",()=>{
 const people=peopleFromCompany(overview,"t");
 assert.equal(people.length,2);assert.notEqual(people[0]?.ref.id,people[1]?.ref.id);
 assert.equal(people[0]?.enabled,true);assert.equal("presence" in people[0]!,false);
 assert.equal("email" in people[0]!,false);
 assert.throws(()=>peopleFromCompany(overview,"other"));
 assert.equal(searchDirectory(people,"alvaro").length,2);
});
test("only published department configuration is projected",()=>{
 assert.equal(projectDepartment({id:"a",name:"Ventas",published:false,enabled:true},"published"),null);
 assert.equal(projectDepartment({id:"a",name:"Marcos",published:true,enabled:true},"published")?.name,"Marcos");
});
test("client reference is not a verified client record",()=>{
 const row={id:"p",name:"Proyecto",status:"active",clientId:"c",createdAt:"2026-12-16",updatedAt:"2026-12-16"};
 const a=projectPortfolio(row),b=projectPortfolio({...row,id:"q"}),c=projectPortfolio({...row,id:"r",clientId:null});
 assert.deepEqual(matchingProjects(a,[a,b,c]),[b]);assert.equal(a.kind,"project");assert.equal(a.clientRef?.kind,"client");
 assert.deepEqual(matchingProjects(c,[a,b,c]),[]);
 assert.equal(projectStatus("unknown"),"Estado no confirmado");
});
test("identities need the exact company, unique ids and unredacted fields",()=>{
 const row={personaId:"a",displayName:"Laia",role:"Dirección"};
 assert.deepEqual(readIdentities({tenantId:"t",personas:[row]},"t"),[{id:"a",name:"Laia",role:"Dirección"}]);
 assert.throws(()=>readIdentities({tenantId:"x",personas:[row]},"t"));
 assert.throws(()=>readIdentities({tenantId:"t",personas:[row,row]},"t"));
 assert.throws(()=>readIdentities({tenantId:"t",personas:[{...row,displayName:"[REDACTED]"}]},"t"));
});
