import { txt } from "../../../i18n";
import { useId, type ReactNode } from "react";
import { Search, ChevronDown, ChevronRight } from "lucide-react";
import "../styles/workspace-system.css";

export function WorkspacePage({title,description,actions,children}:{title:string;description?:string;actions?:ReactNode;children:ReactNode}){
 return <section className="acw-page"><header className="acw-header"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{actions&&<div className="acw-actions">{actions}</div>}</header>{children}</section>
}
export function WorkspaceSection({title,description,children,actions}:{title:string;description?:string;children:ReactNode;actions?:ReactNode}){
 const id=useId();return <section className="acw-section" aria-labelledby={id}><header><div><h2 id={id}>{title}</h2>{description&&<p>{description}</p>}</div>{actions}</header>{children}</section>
}
export function WorkspaceSearch({value,onChange,label=txt("Buscar")}:{value:string;onChange:(value:string)=>void;label?:string}){
 return <label className="acw-search"><Search size={18} aria-hidden="true"/><input aria-label={label} placeholder={label} value={value} onChange={e=>onChange(e.target.value)}/></label>
}
export function WorkspaceRow({icon,title,description,meta,onSelect}:{icon?:ReactNode;title:string;description?:string;meta?:ReactNode;onSelect?:()=>void}){
 const body=<>{icon&&<span className="acw-row-icon">{icon}</span>}<span className="acw-row-body"><strong>{title}</strong>{description&&<small>{description}</small>}</span>{meta&&<span className="acw-row-meta">{meta}</span>}{onSelect&&<ChevronRight size={17} aria-hidden="true"/>}</>;
 return onSelect?<button type="button" className="acw-row" onClick={onSelect}>{body}</button>:<div className="acw-row">{body}</div>
}
export function WorkspaceTable({columns,rows,label}:{columns:readonly string[];rows:readonly {id:string;cells:readonly ReactNode[]}[];label:string}){
 return <div className="acw-table-scroll" tabIndex={0} role="region" aria-label={label}><table className="acw-table"><thead><tr>{columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id}>{row.cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
}
export function WorkspaceDetails({title,children}:{title:string;children:ReactNode}){return <details className="acw-details"><summary>{title}<ChevronDown size={16}/></summary><div>{children}</div></details>}
export function WorkspaceEmpty({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <div className="acw-empty"><strong>{title}</strong>{description&&<p>{description}</p>}{action}</div>}
export function WorkspaceAction({children,onClick,disabled=false,primary=false}:{children:ReactNode;onClick?:()=>void;disabled?:boolean;primary?:boolean}){return <button type="button" className={"acw-action"+(primary?" acw-primary":"")} disabled={disabled||!onClick} onClick={onClick}>{children}</button>}
export function WorkspaceStatus({children,tone="neutral"}:{children:ReactNode;tone?:"neutral"|"success"|"warning"|"error"}){return <span className={"acw-status acw-"+tone}>{children}</span>}

/** Editorial compositions: share tokens, not a single page layout. */
export function WorkspaceSplit({navigation,children}:{navigation:ReactNode;children:ReactNode}){return <div className="acw-split"><aside>{navigation}</aside><div className="acw-split-detail">{children}</div></div>}
export function WorkspaceFeature({icon,title,description,children}:{icon?:ReactNode;title:string;description?:string;children?:ReactNode}){return <section className="acw-feature">{icon&&<span className="acw-feature-icon">{icon}</span>}<div><h2>{title}</h2>{description&&<p>{description}</p>}{children}</div></section>}
export function WorkspaceTimeline({children}:{children:ReactNode}){return <ol className="acw-timeline">{children}</ol>}
export function WorkspaceEvent({title,description,meta}:{title:string;description?:string;meta?:ReactNode}){return <li><span className="acw-event-dot"/><div><strong>{title}</strong>{description&&<p>{description}</p>}</div>{meta&&<small>{meta}</small>}</li>}
