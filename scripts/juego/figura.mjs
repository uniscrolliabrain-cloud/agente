// Aligera un personaje con esqueleto y le pega la cara entera a la cabeza. Uso: node figura.mjs sol.glb /tmp/sol .09 .165 .06 (archivo, salida, cuánto queda de ropa y pelo, altura de la barbilla, dónde empieza la cara)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import fs from 'fs';
import {weld,simplify,textureCompress,meshopt,dedup,prune,resample,dequantize,unpartition} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
const RAIZ=new URL('../../apps/web/src/workspaces/world-studio-v1/',import.meta.url).pathname,ORIGEN=RAIZ+'por-mejorar/';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,src,out,ratio,yM,zC,skin='1']=process.argv;
const d=await io.readBinary(fs.readFileSync(ORIGEN+src));
const keep=['Idle','Walk','Run','Jump','Wave','Disco','Cheer'];for(const a of d.getRoot().listAnimations())if(!keep.includes(a.getName()))a.dispose();
await d.transform(dequantize());const p=d.getRoot().listMeshes()[0].listPrimitives()[0],mat=p.getMaterial(),sk=d.getRoot().listSkins()[0],hj=sk.listJoints().findIndex(j=>j.getName()==='Head');
const {data,info}=await sharp(mat.getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),J=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0');W.setNormalized(false);const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const w4=new Float32Array(P.getCount()*4),j4=new Uint16Array(P.getCount()*4);let n=0;
for(let i=0;i<P.getCount();i++){const [x,y,z]=P.getElement(i,[]),[u,v]=U.getElement(i,[]),k=(Math.min(info.height-1,Math.floor((v-Math.floor(v))*info.height))*info.width+Math.min(info.width-1,Math.floor((u-Math.floor(u))*info.width)))*info.channels,r=data[k],g=data[k+1],b=data[k+2];
 let j=J.getElement(i,[]),w=W.getElement(i,[]);const s=w[0]+w[1]+w[2]+w[3]||1;w=w.map(q=>q/s);
 const piel=skin==='0'||(r>80&&r>g*1.12&&r>b*1.3);
 if(piel&&Math.abs(x)<.13&&y<+yM+.12&&y>+yM-.03){const f=ss(+yM-.03,+yM,y)*ss(+zC-.035,+zC,z);if(f>0){const m=new Map();j.forEach((q,t)=>m.set(q,(m.get(q)??0)+w[t]*(1-f)));m.set(hj,(m.get(hj)??0)+f);const o=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4);while(o.length<4)o.push([0,0]);const t=o.reduce((a,b)=>a+b[1],0);j=o.map(q=>q[0]);w=o.map(q=>q[1]/t);n++}}
 w4.set(w,i*4);j4.set(j,i*4)}
W.setArray(w4);J.setArray(j4);console.log('vertices corregidos',n);
mat.setNormalTexture(null);mat.setMetallicRoughnessTexture(null);mat.setMetallicFactor(0);mat.setRoughnessFactor(.85);p.setAttribute('TANGENT',null);
await d.transform(weld());
{ // la cara conserva detalle; ropa y pelo se aligeran más
 const q=d.getRoot().listMeshes()[0].listPrimitives()[0],PP=q.getAttribute('POSITION'),NN=q.getAttribute('NORMAL'),UU=q.getAttribute('TEXCOORD_0'),N=PP.getCount(),pos=new Float32Array(N*3),at=new Float32Array(N*5);
 for(let i=0;i<N;i++){pos.set(PP.getElement(i,[]),i*3);at.set(NN.getElement(i,[]),i*5);at.set(UU.getElement(i,[]),i*5+3)}
 const I=q.getIndices().getArray(),cara=[],resto=[];for(let i=0;i<I.length;i+=3){let c=0;for(let k=0;k<3;k++){const v=I[i+k],y=pos[v*3+1],z=pos[v*3+2],x=pos[v*3];if(y>+yM-.01&&y<+yM+.2&&z>+zC&&Math.abs(x)<.1)c++}(c===3?cara:resto).push(I[i],I[i+1],I[i+2])}
 const S=(l,r,e)=>{const n=Math.floor(l.length/3*r)*3;return MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(l),pos,3,at,5,[.6,.6,.6,.4,.4],null,n,e,['LockBorder'])[0]};
 const c=S(cara,.3,.004),r=S(resto,+ratio,.03);console.log('cara',cara.length/3,'->',c.length/3,'resto',resto.length/3,'->',r.length/3);const T=new Uint32Array(c.length+r.length);T.set(c);T.set(r,c.length);q.getIndices().setArray(T);
}
await d.transform(resample(),dedup(),prune(),unpartition(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:82}));
await io.write(out+'-claro.glb',d);let t=0;for(const m of d.getRoot().listMeshes())for(const q of m.listPrimitives())t+=q.getIndices().getCount()/3;
await d.transform(meshopt({encoder:MeshoptEncoder,level:'high'}));await io.write(out+'.glb',d);console.log(out,'caras',t,fs.statSync(out+'.glb').size);
