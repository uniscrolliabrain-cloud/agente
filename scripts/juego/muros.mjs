// Saca del modelo claro de un edificio sus paredes, suelos y techos para interiores.json. Lee loft-claro.glb y aula-claro.glb de la carpeta desde la que se llama.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
const RAIZ=new URL('../../apps/web/src/workspaces/world-studio-v1/',import.meta.url).pathname,ORIGEN=RAIZ+'por-mejorar/';
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const R=x=>Math.round(x*100)/100,out={};
for(const [f,esc,id] of [['loft',14,'agntia/loft-oficina'],['aula',17,'agntia/sala-academia']]){
 const d=await io.read(f+'-claro.glb');const pts=[];let ymin=1e9;
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),I=p.getIndices().getArray(),g=i=>P.getElement(i,[]).map(v=>v*esc);
  for(let i=0;i<I.length;i+=3){const a=g(I[i]),b=g(I[i+1]),c=g(I[i+2]);const u=b.map((v,k)=>v-a[k]),v=c.map((w,k)=>w-a[k]);const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],l=Math.hypot(nx,ny,nz)||1;ymin=Math.min(ymin,a[1],b[1],c[1]);
   const n=Math.max(1,Math.ceil(Math.max(Math.hypot(...u),Math.hypot(...v),Math.hypot(...u.map((q,k)=>q-v[k])))/.1));for(let s=0;s<=n;s++)for(let t=0;t<=n-s;t++)pts.push([a[0]+u[0]*s/n+v[0]*t/n,a[1]+u[1]*s/n+v[1]*t/n,a[2]+u[2]*s/n+v[2]*t/n,ny/l])}}
 const C=.35,cel=new Map();for(const [x,y,z,ny] of pts){const k=Math.floor(x/C)+','+Math.floor(z/C);(cel.get(k)??cel.set(k,[]).get(k)).push([y-ymin,ny])}
 // El suelo de cada casilla: la superficie que mira arriba más frecuente por debajo de 1,3 m.
 const base={};const est=f==='loft'?.45:.62;const suelo=new Map(),muro=new Map(),techo=new Map();
 for(const [k,v] of cel){const s=v.filter(q=>q[1]>.8&&q[0]<(f==='loft'?.8:1.95)).map(q=>q[0]).sort((a,b)=>a-b);const g=s.length?s[Math.floor(s.length*.7)]:null;if(g!==null)suelo.set(k,Math.round(g/.1)*.1);const p=g??est;const m=v.map(q=>q[0]).filter(y=>y>p+.55&&y<p+1.65);
  if(m.length>=3){const alt=v.map(q=>q[0]).filter(y=>y>p+.5).sort((a,b)=>a-b);let top=alt[0];for(const y of alt){if(y-top>.7)break;top=y}muro.set(k,top>p+2.2?Math.ceil(top/2)*2:Math.ceil(top/.25)*.25)}
  const t=v.map(q=>q[0]).filter(y=>y>p+2.3);if(t.length)techo.set(Math.floor(+k.split(',')[0]/4)+','+Math.floor(+k.split(',')[1]/4),Math.min(techo.get(Math.floor(+k.split(',')[0]/4)+','+Math.floor(+k.split(',')[1]/4))??99,Math.max(...t)))}
 const junta=(m,c)=>{const q=new Map(m),r=[];for(const k of [...q.keys()].sort((a,b)=>{const[x,z]=a.split(',').map(Number),[u,w]=b.split(',').map(Number);return z-w||x-u})){if(!q.has(k))continue;const[x,z]=k.split(',').map(Number),h=q.get(k);let w=1;while(q.get((x+w)+','+z)===h)w++;let d=1;fuera:for(;;){for(let i=0;i<w;i++)if(q.get((x+i)+','+(z+d))!==h)break fuera;d++}for(let i=0;i<w;i++)for(let j=0;j<d;j++)q.delete((x+i)+','+(z+j));r.push([R((x+w/2)*c),R((z+d/2)*c),R(w*c/2),R(d*c/2),R(h)])}return r};
 for(const [k,v] of techo)techo.set(k,Math.round(v));
 out[id]={muros:junta(muro,C),suelos:junta(suelo,C),techos:junta(techo,C*4)};
 console.log(id,'muros',out[id].muros.length,'suelos',out[id].suelos.length,'techos',out[id].techos.length);
 const xs=[...cel.keys()].map(k=>k.split(',').map(Number));const x0=Math.min(...xs.map(a=>a[0])),x1=Math.max(...xs.map(a=>a[0])),z0=Math.min(...xs.map(a=>a[1])),z1=Math.max(...xs.map(a=>a[1]));
 for(let z=z0;z<=z1;z++){let s='';for(let x=x0;x<=x1;x++){const k=x+','+z;s+=muro.has(k)?(muro.get(k)>2.4?'#':'o'):suelo.has(k)?String(Math.min(9,Math.round(suelo.get(k)*5))):' '}console.log(s)}
 for(const m of d.getRoot().listScenes())for(const n of m.listChildren())n.setScale([esc,esc,esc]);
 await d.transform(meshopt({encoder:MeshoptEncoder,level:'high'}));await io.write(f+'.glb',d);
}
fs.writeFileSync('interiores.json',JSON.stringify(out).replaceAll('},"','},\n"'));
