import test from "node:test";
import assert from "node:assert/strict";
import {moveBlock,insertBlock,duplicateBlock,patchBlock,reorderBlocks,insertText} from "../src/product/editor/blocks.ts";
import {createHistory,commit,undo,redo} from "../src/product/editor/history.ts";
import {createDraft,editDraft,beginSave,saveUncertain,acknowledgeSave} from "../src/product/editor/draft.ts";
const a={id:"a",text:"Hola",target:"page"},b={id:"b",text:"Mundo",target:"other"},blocks=[a,b];
test("move and reorder preserve source and extra fields",()=>{
 assert.deepEqual(moveBlock(blocks,"a",1),[b,a]);
 assert.deepEqual(reorderBlocks(blocks,["b","b","unknown"]),[b,a]);
 assert.deepEqual(blocks,[a,b]);
});
test("insert and duplicate reject collisions and limits",()=>{
 assert.deepEqual(insertBlock(blocks,a,1),blocks);
 assert.deepEqual(duplicateBlock(blocks,"a","b"),blocks);
 assert.deepEqual(duplicateBlock(blocks,"a","c",2),blocks);
 assert.deepEqual(duplicateBlock(blocks,"a","c"),[a,{...a,id:"c"},b]);
});
test("patch preserves identity and dictation requires exact target",()=>{
 assert.equal(patchBlock(blocks,"a",{text:"Nuevo"})[0]?.id,"a");
 const target={pageId:"p",blockId:"a",start:0,end:4,original:"Hola"};
 assert.equal(insertText("other",blocks,target,"Adiós"),null);
 assert.equal(insertText("p",blocks,{...target,original:"old"},"Adiós"),null);
 assert.deepEqual(insertText("p",blocks,target,"Adiós"),[{...a,text:"Adiós"},b]);
});
test("history branches and caps at 80",()=>{
 let h=createHistory(0);for(let n=1;n<=100;n++)h=commit(h,n,Object.is);
 assert.equal(h.past.length,80);assert.equal(undo(h).present,99);
 assert.equal(redo(undo(h)).present,100);
 assert.equal(commit(undo(h),101,Object.is).future.length,0);
});
test("draft conflict and uncertain acknowledgement preserve text",()=>{
 const ref={source:"notebook",kind:"page",id:"p",revision:"r1"};
 const draft=editDraft(createDraft(ref,"old"),"new");
 assert.equal(beginSave(draft,{...ref,revision:"r2"}).state,"conflict");
 const saving=beginSave(draft,ref);
 assert.equal(editDraft(saving,"other").value,"new");
 const unknown=saveUncertain(saving);
 assert.equal(acknowledgeSave(unknown,ref,{...ref,revision:"r2"},"old",Object.is).state,"uncertain");
 assert.equal(acknowledgeSave(unknown,ref,{...ref,revision:"r2"},"new",Object.is).state,"saved");
});
