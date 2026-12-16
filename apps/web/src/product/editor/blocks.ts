/** Pure editorial operations. No persistence or execution. Preserve consumer-specific fields. */
export type BlockIdentity=Readonly<{id:string}>;
export function moveBlock<T extends BlockIdentity>(blocks:readonly T[],id:string,to:number):T[]{
 const from=blocks.findIndex(b=>b.id===id);
 if(from<0||!Number.isInteger(to)||to<0||to>=blocks.length||from===to)return [...blocks];
 const next=[...blocks];const item=next.splice(from,1)[0]!;next.splice(to,0,item);return next;
}
export function insertBlock<T extends BlockIdentity>(blocks:readonly T[],block:T,index:number,max=256):T[]{
 if(!block.id.trim()||blocks.some(b=>b.id===block.id)||blocks.length>=max||!Number.isInteger(index)||index<0||index>blocks.length)return [...blocks];
 const next=[...blocks];next.splice(index,0,block);return next;
}
export function duplicateBlock<T extends BlockIdentity>(blocks:readonly T[],id:string,newId:string,max=256):T[]{
 const index=blocks.findIndex(b=>b.id===id);if(index<0)return [...blocks];
 return insertBlock(blocks,{...blocks[index]!,id:newId},index+1,max);
}
export function removeBlock<T extends BlockIdentity>(blocks:readonly T[],id:string):T[]{return blocks.filter(b=>b.id!==id);}
export function patchBlock<T extends BlockIdentity>(blocks:readonly T[],id:string,patch:Partial<Omit<T,"id">>):T[]{
 return blocks.map(b=>b.id===id?{...b,...patch,id:b.id}:b);
}
export function reorderBlocks<T extends BlockIdentity>(blocks:readonly T[],ids:readonly string[]):T[]{
 const remaining=new Map(blocks.map(b=>[b.id,b]));
 if(remaining.size!==blocks.length)return [...blocks];
 const result:T[]=[];
 for(const id of ids){const b=remaining.get(id);if(b){result.push(b);remaining.delete(id);}}
 return [...result,...remaining.values()];
}
export type TextBlock=BlockIdentity&{text:string};
export type TextTarget=Readonly<{pageId:string;blockId:string;start:number;end:number;original:string}>;
export function insertText<T extends TextBlock>(pageId:string,blocks:readonly T[],target:TextTarget,text:string):T[]|null{
 if(pageId!==target.pageId||!text.trim())return null;
 const block=blocks.find(b=>b.id===target.blockId);
 if(!block||block.text!==target.original||!Number.isInteger(target.start)||!Number.isInteger(target.end)||target.start<0||target.end<target.start||target.end>block.text.length)return null;
 const next=block.text.slice(0,target.start)+text+block.text.slice(target.end);
 return blocks.map(b=>b.id===block.id?{...b,text:next}:b);
}
