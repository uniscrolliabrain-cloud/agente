// Editorial data only. No runtime effects or executable instructions.
export type BlockKind = "text" | "heading" | "list" | "quote" | "link";
export type NotebookBlock = { id: string; kind: BlockKind; text: string };
export type NotebookPage = { blocks: NotebookBlock[] };
export type DictationTarget = { pageId: string; blockId: string; start: number; end: number; original: string };
export const blockKinds: readonly {id:BlockKind;label:string}[] = [
  {id:"text",label:"Texto"},{id:"heading",label:"Título"},{id:"list",label:"Lista"},{id:"quote",label:"Cita"},{id:"link",label:"Enlace"},
];
export function newBlock(kind:BlockKind="text",text=""):NotebookBlock {
  return {id:crypto.randomUUID(),kind,text};
}
export function initialPage():NotebookPage {
  return {blocks:[{id:"initial-text",kind:"text",text:""}]};
}
export function reorderBlocks(blocks:NotebookBlock[],ids:readonly string[]):NotebookBlock[] {
  const byId=new Map(blocks.map(b=>[b.id,b]));
  const result:NotebookBlock[]=[];
  for(const id of ids){const b=byId.get(id);if(b){result.push(b);byId.delete(id);}}
  return [...result,...byId.values()];
}
export function insertDictation(pageId:string,page:NotebookPage,target:DictationTarget,text:string):NotebookPage|null {
  if(target.pageId!==pageId||!text.trim())return null;
  const block=page.blocks.find(b=>b.id===target.blockId);
  if(!block||block.text!==target.original||!Number.isInteger(target.start)||!Number.isInteger(target.end)||target.start<0||target.end<target.start||target.end>block.text.length)return null;
  return {blocks:page.blocks.map(b=>b.id===block.id?{...b,text:b.text.slice(0,target.start)+text+b.text.slice(target.end)}:b)};
}
export type PageHistory={past:NotebookPage[];present:NotebookPage;future:NotebookPage[]};
export function createHistory(page:NotebookPage=initialPage()):PageHistory{return {past:[],present:page,future:[]};}
export function commitPage(h:PageHistory,page:NotebookPage):PageHistory {
  if(JSON.stringify(h.present)===JSON.stringify(page))return h;
  return {past:[...h.past.slice(-79),h.present],present:page,future:[]};
}
export function undoPage(h:PageHistory):PageHistory {
  if(!h.past.length)return h;
  return {past:h.past.slice(0,-1),present:h.past[h.past.length-1],future:[h.present,...h.future]};
}
export function redoPage(h:PageHistory):PageHistory {
  if(!h.future.length)return h;
  return {past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)};
}
