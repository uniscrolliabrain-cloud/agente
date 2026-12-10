// AUTOWEB_SURFACE_V1 — exact host routing, never an authorization decision.
export function isAutoWebSurface(hostname:string,pathname:string,search:string,dev:boolean,previewHost?:string):boolean {
 if(pathname!=="/")return false;
 if(hostname==="autoweb.agntiapro.com")return true;
 if(previewHost&&/^[a-z0-9][a-z0-9.-]*\.vercel\.app$/.test(previewHost)&&hostname===previewHost)return true;
 return dev&&["localhost","127.0.0.1","[::1]"].includes(hostname)&&new URLSearchParams(search).get("autoweb")==="1";
}
