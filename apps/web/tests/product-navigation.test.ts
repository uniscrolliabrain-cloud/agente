import test from "node:test";
import assert from "node:assert/strict";
import {searchEntries,destinationFor,validateHits} from "../src/product/navigation/search.ts";
import {preferenceKey,cleanPreferences,visit,toggleFavorite,readPreferences,writePreferences} from "../src/product/navigation/preferences.ts";
test("search accepts accents",()=>assert.deepEqual(searchEntries([{label:"Analítica"},{label:"Chat"}],"analitica"),[{label:"Analítica"}]));
test("destinations are explicit",()=>{
 assert.equal(destinationFor("task"),"tasks");assert.equal(destinationFor("artifact"),"documents");assert.equal(destinationFor("constructor"),null);assert.equal(destinationFor("untrusted"),null);
});
test("search results are validated and deduplicated",()=>{
 const h={kind:"task",id:"a",title:"Trabajo"};
 assert.deepEqual(validateHits([h,h,{...h,kind:"unknown"},{...h,id:""}]),[h]);assert.throws(()=>validateHits(null));
});
test("preferences cannot restore unavailable destinations",()=>{
 const available=new Set(["chat","tasks"]);
 const p=cleanPreferences({favorites:["chat","chat","other"],recents:["other","tasks"]},available);
 assert.deepEqual(p,{favorites:["chat"],recents:["tasks"]});
 assert.deepEqual(visit(p,"chat",available).recents,["chat","tasks"]);
 assert.deepEqual(toggleFavorite(p,"other",available),p);
 assert.deepEqual(toggleFavorite(p,"chat",available).favorites,[]);
});
test("preferences separate tenant and actor and handle unavailable storage",()=>{
 const a={tenantId:"a",actorId:"u"},b={tenantId:"b",actorId:"u"},c={tenantId:"a",actorId:"v"};
 assert.notEqual(preferenceKey(a),preferenceKey(b));assert.notEqual(preferenceKey(a),preferenceKey(c));assert.equal(preferenceKey({...a,actorId:""}),null);
 const map=new Map<string,string>(),storage={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v);}};
 const available=new Set(["chat"]);
 assert.equal(writePreferences(storage,a,{favorites:["chat"],recents:[]},available),true);
 assert.deepEqual(readPreferences(storage,b,available),{favorites:[],recents:[]});
 assert.deepEqual(readPreferences(storage,a,available).favorites,["chat"]);
});
