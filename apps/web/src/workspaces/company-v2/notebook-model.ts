// Editorial data only. No runtime effects or executable instructions.
import { txt } from "../../i18n/index.ts";
import {reorderBlocks as reorder,insertText} from "../../product/editor/blocks.ts";
import {createHistory as create,commit,undo,redo,type History} from "../../product/editor/history.ts";
export type BlockKind = "text" | "heading" | "list" | "quote" | "link";
export type NotebookBlock = { id: string; kind: BlockKind; text: string };
export type NotebookPage = { blocks: NotebookBlock[] };
export type DictationTarget = { pageId: string; blockId: string; start: number; end: number; original: string };
export const blockKinds: readonly {id:BlockKind;label:string}[] = [
  {id:"text",label:txt("Texto")},{id:"heading",label:txt("Título")},{id:"list",label:txt("Lista")},{id:"quote",label:txt("Cita")},{id:"link",label:txt("Enlace")},
];
export function newBlock(kind:BlockKind="text",text=""):NotebookBlock {
  return {id:crypto.randomUUID(),kind,text};
}
export function initialPage():NotebookPage {
  return {blocks:[{id:"initial-text",kind:"text",text:""}]};
}
export function reorderBlocks(blocks:NotebookBlock[],ids:readonly string[]):NotebookBlock[] {return reorder(blocks,ids);}
export function insertDictation(pageId:string,page:NotebookPage,target:DictationTarget,text:string):NotebookPage|null {
 const blocks=insertText(pageId,page.blocks,target,text);
 return blocks?{blocks}:null;
}
export type PageHistory=History<NotebookPage>;
export function createHistory(page:NotebookPage=initialPage()):PageHistory{return create(page);}
export function commitPage(h:PageHistory,page:NotebookPage):PageHistory{return commit(h,page,(a,b)=>JSON.stringify(a)===JSON.stringify(b));}
export function undoPage(h:PageHistory):PageHistory{return undo(h);}
export function redoPage(h:PageHistory):PageHistory{return redo(h);}

// Add missing answer fields to old saved notebooks without altering existing text,
// IDs, order, or user-created blocks. At the storage limit leave the page intact.
export function withAnswerSpaces(page:NotebookPage):NotebookPage {
  const ids=new Set(page.blocks.map(block=>block.id));
  const missing=page.blocks.filter(block=>/^guide-question-[0-2]$/.test(block.id)&&!ids.has(block.id.replace("question","answer")));
  if(!missing.length||page.blocks.length+missing.length>256)return page;
  const needs=new Set(missing.map(block=>block.id));
  return {blocks:page.blocks.flatMap(block=>needs.has(block.id)?[block,{id:block.id.replace("question","answer"),kind:"text" as const,text:""}]:[block])};
}
