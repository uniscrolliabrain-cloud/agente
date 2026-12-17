import test from "node:test";
import assert from "node:assert/strict";
import {createHistory,commitPage,undoPage,redoPage,reorderBlocks,insertDictation,withAnswerSpaces,type NotebookPage} from "../src/workspaces/company-v2/notebook-model.ts";
const page:NotebookPage={blocks:[{id:"guide-question-0",kind:"heading",text:"Pregunta"},{id:"custom",kind:"text",text:"Respuesta"}]};
test("shared history preserves notebook content and undo/redo",()=>{
 const h=createHistory(page);
 const next={blocks:reorderBlocks(page.blocks,["custom","guide-question-0"])};
 const committed=commitPage(h,next);
 assert.deepEqual(undoPage(committed).present,page);
 assert.deepEqual(redoPage(undoPage(committed)).present,next);
 assert.equal(commitPage(h,page),h);
});
test("dictation cannot overwrite a changed block or another page",()=>{
 const target={pageId:"a",blockId:"custom",start:0,end:9,original:"Respuesta"};
 assert.equal(insertDictation("b",page,target,"Otra"),null);
 assert.equal(insertDictation("a",page,{...target,original:"Antigua"},"Otra"),null);
 assert.equal(insertDictation("a",page,target,"Otra")?.blocks[1]?.text,"Otra");
});
test("answer spaces still preserve existing user text",()=>{
 const next=withAnswerSpaces(page);
 assert.deepEqual(next.blocks.map(b=>b.id),["guide-question-0","guide-answer-0","custom"]);
 assert.equal(next.blocks[2]?.text,"Respuesta");
 assert.equal(withAnswerSpaces(next),next);
});
