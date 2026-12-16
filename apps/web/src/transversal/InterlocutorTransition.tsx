import { useState } from "react";
import type { InterlocutorCandidate, InterlocutorPresentation } from "../../../../packages/domain/src/transversal";
function portraitUrl(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  try { const url = new URL(raw); if(url.protocol === "https:" && !url.username && !url.password) return url.href; } catch { /* use initials */ }
  return undefined;
}
export function InterlocutorTransition({presentation,onClarify}: {presentation: InterlocutorPresentation | null; onClarify?: (candidate: InterlocutorCandidate) => void}) {
  const [failed,setFailed] = useState<string>();
  if (!presentation) return null;
  const src = portraitUrl(presentation.display?.avatarUrl);
  return <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:6,fontSize:12,color:"var(--v2-text-3)"}}>
    <div aria-live="polite" role="status" style={{display:"flex",alignItems:"center",gap:6}}>
      {presentation.display && <span aria-hidden="true" style={{display:"inline-flex",width:24,height:24,borderRadius:"50%",overflow:"hidden",alignItems:"center",justifyContent:"center",background:"var(--v2-bg-soft)"}}>
        {src && failed !== src ? <img src={src} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(src)} style={{width:"100%",height:"100%",objectFit:"cover"}} /> : presentation.display.initials}
      </span>}
      <span>{presentation.line}</span>
    </div>
    {presentation.phase === "clarify" && presentation.options.map((c,i)=><button type="button" className="v2-pill" key={i} disabled={!onClarify} onClick={()=>onClarify?.(c)}>{c.display.displayName} · {c.display.role}</button>)}
  </div>;
}
