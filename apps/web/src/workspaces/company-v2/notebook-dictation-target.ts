import type { DictationTarget } from "./notebook-model";

// A textarea exposes its selection but not a character hit-test API.
// Mirror its wrapping for a drop inside text; if the browser cannot resolve
// the caret, the fallback is the end of the explicitly selected block.
function caretAt(field:HTMLTextAreaElement,x:number,y:number):number{
  const rect=field.getBoundingClientRect();
  if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return field.value.length;
  const css=getComputedStyle(field),mirror=document.createElement("div");
  const props=["fontFamily","fontSize","fontWeight","fontStyle","fontVariant","lineHeight","letterSpacing","wordSpacing","textIndent","textAlign","direction","tabSize","paddingTop","paddingRight","paddingBottom","paddingLeft","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth"] as const;
  for(const key of props)mirror.style[key]=css[key];
  Object.assign(mirror.style,{position:"fixed",left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px",boxSizing:"border-box",borderStyle:"solid",borderColor:"transparent",whiteSpace:"pre-wrap",overflowWrap:"anywhere",overflow:"hidden",zIndex:"2147483647",opacity:"0.001",pointerEvents:"auto"});
  const node=document.createTextNode(field.value+"\u200b");mirror.append(node);
  document.body.append(mirror);mirror.scrollTop=field.scrollTop;mirror.scrollLeft=field.scrollLeft;
  try{
    const doc=document as Document & {caretPositionFromPoint?:(x:number,y:number)=>{offsetNode:Node;offset:number}|null;caretRangeFromPoint?:(x:number,y:number)=>Range|null};
    const pos=doc.caretPositionFromPoint?.(x,y);
    if(pos?.offsetNode===node)return Math.min(field.value.length,pos.offset);
    const range=doc.caretRangeFromPoint?.(x,y);
    if(range?.startContainer===node)return Math.min(field.value.length,range.startOffset);
    return field.value.length;
  }finally{mirror.remove();}
}
export function resolveNotebookDrop(surface:HTMLElement,pageId:string,x:number,y:number):DictationTarget|null{
  const row=document.elementsFromPoint(x,y).map(el=>el.closest<HTMLElement>("[data-notebook-block]")).find(el=>el&&surface.contains(el)&&el.closest<HTMLElement>("[data-notebook-page]")?.dataset.notebookPage===pageId);
  const field=row?.querySelector("textarea"),blockId=row?.dataset.notebookBlock;
  if(!field||!blockId||field.disabled||field.readOnly||field.closest("[inert]"))return null;
  const offset=caretAt(field,x,y);
  // On touch, do not open the software keyboard merely by moving the logo.
  field.setSelectionRange(offset,offset);
  return {pageId,blockId,start:offset,end:offset,original:field.value};
}
