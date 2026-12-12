import type { ViewEnvelope } from "@agente/domain/view-envelope";

// Presentation guard only: server authority remains mandatory for every effect.
export function presentationSpec(view: ViewEnvelope, hasHandler: boolean): ViewEnvelope["spec"] | null {
  if (!view.permissions.canView) return null;
  const spec = view.spec;
  const allowed = new Set(hasHandler && !view.freshness.stale ? view.permissions.canAct : []);
  if (spec.kind === "queue") return { ...spec, items: spec.items.map(item => ({ ...item, actions: item.actions.filter(action => allowed.has(action.id)) })) };
  if (spec.kind === "inbox") return { ...spec, items: spec.items.map(item => ({ ...item, actions: item.actions.filter(action => allowed.has(action.id)) })) };
  return spec;
}

/** A permission ID alone is insufficient: the exact item/action must be present. */
export function canPresentAction(view: ViewEnvelope,itemId:string,actionId:string,hasHandler:boolean):boolean {
 const spec=presentationSpec(view,hasHandler);
 if(!spec)return false;
 if(spec.kind==="queue")return spec.items.some(item=>item.id===itemId&&item.actions.some(action=>action.id===actionId));
 if(spec.kind==="inbox")return spec.items.some(item=>item.id===itemId&&item.actions.some(action=>action.id===actionId));
 return false;
}
