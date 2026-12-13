import {parse} from 'parse5';
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const rulesVersion='html-static@1';
const MAX=80;
export function auditHtml(input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).length!==3||!['html','artifactRef','expectedSha256'].every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(input,k)??{},'value')))throw TypeError('INVALID_AUDIT_INPUT');
 const {html,artifactRef,expectedSha256}=input;
 if(typeof html!=='string'||html.length>32768||!html.isWellFormed()||typeof artifactRef!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,159}$/.test(artifactRef)||typeof expectedSha256!=='string'||!/^[a-f0-9]{64}$/.test(expectedSha256))throw TypeError('INVALID_AUDIT_INPUT');
 const sourceSha256=hash(html);
 if(sourceSha256!==expectedSha256)throw Error('ARTIFACT_DIGEST_MISMATCH');
 const errors=[];const document=parse(html,{sourceCodeLocationInfo:true,onParseError:e=>errors.push(e)});
 const nodes=[],stack=[document];while(stack.length){const n=stack.pop();if(n.tagName&&n.sourceCodeLocation)nodes.push(n);for(let i=(n.childNodes?.length??0)-1;i>=0;i--)stack.push(n.childNodes[i]);}
 const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
 const text=n=>{let s='',q=[n];while(q.length){const x=q.pop();if(x.nodeName==='#text')s+=x.value;else if(!['script','style','template'].includes(x.tagName))for(let i=(x.childNodes?.length??0)-1;i>=0;i--)q.push(x.childNodes[i]);}return s.trim();};
 const findings=[];let total=0;const counts={};
 const add=(rule,severity,node,detail,location)=>{total++;counts[rule]=(counts[rule]??0)+1;if(findings.length>=MAX)return;const l=location??node?.sourceCodeLocation;const evidence={artifactRef,sourceSha256,startOffset:l?.startOffset??0,endOffset:l?.endOffset??0,line:l?.startLine??1,column:l?.startCol??1};const body={rule,severity,detail,evidence};findings.push({id:hash(JSON.stringify(body)).slice(0,32),...body});};
 const by=t=>nodes.filter(n=>n.tagName===t);
 for(const e of errors)add('html.parse','low',null,e.code,e);
 const root=by('html')[0];if(!root||!attr(root,'lang')?.trim())add('html.lang','medium',root,'Missing explicit nonempty document language');
 const titles=by('title');if(titles.length!==1||!text(titles[0]))add('meta.title','medium',titles[0],'Expected one nonempty title');
 const metas=by('meta');if(!metas.some(n=>attr(n,'name')?.toLowerCase()==='description'&&attr(n,'content')?.trim()))add('meta.description','low',null,'No nonempty meta description');
 if(!metas.some(n=>attr(n,'name')?.toLowerCase()==='viewport'&&attr(n,'content')?.trim()))add('meta.viewport','low',null,'No explicit viewport metadata');
 const headings=nodes.filter(n=>/^h[1-6]$/.test(n.tagName));let prev=0;
 if(!headings.some(n=>n.tagName==='h1'))add('heading.h1','medium',null,'No explicit H1');
 for(const n of headings){const level=Number(n.tagName[1]);if(level>prev+1)add('heading.order','medium',n,'Heading hierarchy skips a level');prev=level;}
 const ids=new Map();for(const n of nodes){const id=attr(n,'id');if(id){if(ids.has(id))add('id.duplicate','medium',n,'Duplicate element ID');else ids.set(id,n);}}
 for(const n of by('img'))if(attr(n,'alt')===undefined)add('img.alt','medium',n,'Image lacks alt attribute; empty alt may be appropriate for decorative images');
 const links=by('a');for(const n of links){const href=attr(n,'href');if(href===undefined)continue;if(!href.trim())add('link.empty','low',n,'Empty href');else if(href.startsWith('#')&&href.length>1){let id;try{id=decodeURIComponent(href.slice(1));}catch{add('link.fragment.encoding','low',n,'Invalid fragment encoding');continue;}if(!ids.has(id)&&!links.some(a=>attr(a,'name')===id))add('link.fragment','medium',n,'Fragment target not found in supplied document');}if(!text(n)&&!attr(n,'aria-label')?.trim()&&!attr(n,'aria-labelledby')?.trim()&&!attr(n,'title')?.trim()&&!n.childNodes?.some(c=>c.tagName==='img'&&attr(c,'alt')?.trim()))add('link.name.review','low',n,'No readily detected link name; manual review required');}
 const body={schemaVersion:1,rulesVersion,artifactRef,sourceSha256,coverage:{elements:nodes.length,links:links.length,headingCount:headings.length,totalFindings:total,returnedFindings:findings.length,truncated:total>MAX,counts},findings,unverified:['external-link-reachability','rendered-layout','computed-contrast','keyboard-navigation','complete-accessible-name','WCAG-conformance','SEO-ranking'],quality:'NOT_VERIFIED',publication:'NOT_AUTHORIZED',externalEffects:false};
 return {...body,auditDigest:hash(JSON.stringify(body))};
}
