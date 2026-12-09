import {test} from "node:test";
import assert from "node:assert/strict";
import {validateStudyGraph,studyNeighbors,type StudyGraph,type StudyNode} from "../src/workspaces/knowledge-v1/study-read-model.ts";
const n:StudyNode={id:"a",tenantId:"A",revision:1,kind:"memory",title:"Hipótesis",epistemic:"hypothesis",lifecycle:"active",createdAt:"2026-12-09T00:00:00Z"};
const b:StudyNode={...n,id:"b",kind:"card",epistemic:"reported_fact"};
const g:StudyGraph={tenantId:"A",root:n,nodes:[n,b],edges:[{id:"edge",tenantId:"A",from:n,to:b,relation:"derived_from"}],truncated:false,authority:"none",generatedAt:n.createdAt,sourceAsOf:null};
test("navigate provenance without turning hypothesis into fact",()=>{const r=validateStudyGraph(g,"A",n);assert.equal(r.nodes[0].epistemic,"hypothesis");assert.equal(studyNeighbors(r,n)[0].node.id,"b");});
test("reject foreign, stale, dangling and invented relations",()=>{assert.throws(()=>validateStudyGraph(g,"B",n));assert.throws(()=>validateStudyGraph(g,"A",{...n,revision:2}));assert.throws(()=>validateStudyGraph({...g,nodes:[n]},"A",n));assert.throws(()=>validateStudyGraph({...g,edges:[{...g.edges[0],relation:"supports"}]},"A",n));});
