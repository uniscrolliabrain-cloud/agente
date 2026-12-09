import assert from "node:assert/strict";
import {test} from "node:test";
import {validatePortfolioPage,relatedProjects} from "../src/workspaces/cartera-v1/live-portfolio-model.ts";
const project={id:"same",name:"Homónimo",status:"active",clientId:"c1",createdAt:"2026-12-09",updatedAt:"2026-12-09"};
test("foreign tenant and duplicate IDs rejected",()=>{const page={tenantId:"A",items:[project],nextCursor:null};assert.equal(validatePortfolioPage(page,"A").items[0]?.id,"same");assert.throws(()=>validatePortfolioPage(page,"B"));assert.throws(()=>validatePortfolioPage({...page,items:[project,project]},"A"));});
test("relations use explicit reference, never name or missing client",()=>{const b={...project,id:"b",clientId:"c2"},c={...project,id:"c"},d={...project,id:"d",clientId:null};assert.deepEqual(relatedProjects(project,[project,b,c,d]).map(x=>x.id),["c"]);assert.deepEqual(relatedProjects(d,[d,{...d,id:"e"}]),[]);});
