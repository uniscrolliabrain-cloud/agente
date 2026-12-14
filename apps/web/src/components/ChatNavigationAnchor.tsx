import type { ChatNavigationContext } from "../api/chat";
function describe(c:ChatNavigationContext) {
  return [c.surfaceId, c.workspaceId, c.sectionId, c.exerciseId, c.resource ? c.resource.id+" · rev "+c.resource.revision : undefined].filter(Boolean).join(" / ");
}
export default function ChatNavigationAnchor({current,sent}:{current?:ChatNavigationContext;sent?:ChatNavigationContext}) {
  if (!current && !sent) return null;
  return <div className="chat-navigation-anchor" aria-label="Contexto de navegación" style={{padding:"6px 12px",fontSize:"0.75rem",overflowWrap:"anywhere"}}>
    {current && <div>Ubicación actual: {describe(current)}</div>}
    {sent && <div>Último turno enviado: {describe(sent)}{sent.selection ? " · bloque seleccionado" : ""}{sent.pinnedSources?.length ? " · fuentes fijadas: "+sent.pinnedSources.length : ""}</div>}
    <small>Referencias propuestas; autorización pendiente del servidor.</small>
  </div>;
}
