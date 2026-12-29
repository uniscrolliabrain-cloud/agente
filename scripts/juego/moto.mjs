// Hace la moto grande o la pequeña turquesa: la pone mirando a +z, baja y acerca el manillar y la aligera. Uso: node moto.mjs grande /tmp/moto | node moto.mjs peque /tmp/moto-peque
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,textureCompress,meshopt,dedup,prune,dequantize,unpartition,transformMesh} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const RAIZ=new URL('../../apps/web/src/workspaces/world-studio-v1/',import.meta.url).pathname,ORIGEN=RAIZ+'por-mejorar/';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.readBinary(fs.readFileSync(ORIGEN+'moto.glb'));
await d.transform(dequantize());const peque=process.argv[2]==='peque',k=peque?1.5:2.5,sale=process.argv[3]??'/tmp/moto';for(const m of d.getRoot().listMeshes()){transformMesh(m,[0,0,k,0, 0,k,0,0, -k,0,0,0, 0,0,0,1]);for(const p of m.listPrimitives())p.setAttribute('TANGENT',null);const g=k/2.5;for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION');for(let i=0;i<P.getCount();i++){let [x,y,z]=P.getElement(i,[]).map(v=>v/g);if(y>.36&&z>.2&&z<.62&&!(Math.abs(x)<.17&&y<.46)){let t=Math.min(1,(y-.36)/.3);t=t*t*(3-2*t);z-=.27*t;x*=1-.27*t;y=.36+(y-.36)*.55;P.setElement(i,[x*g,y*g,z*g])}}}}
for(const m of d.getRoot().listMaterials()){m.setNormalTexture(null);m.setMetallicRoughnessTexture(null);m.setMetallicFactor(0);m.setRoughnessFactor(.55)}
if(peque){const t=d.getRoot().listMaterials()[0].getBaseColorTexture(),{data,info}=await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});let n=0;
for(let i=0;i<data.length;i+=3){const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255,M=Math.max(r,g,b),m=Math.min(r,g,b),c=M-m;if(c<.035)continue;let h=(M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4)*60;const s=c/M;if(h<235||h>352||s<.12)continue;n++;
 const H=196/60,S=Math.min(1,s*1.9+.15),V=Math.min(1,M*1.75+.05),C=V*S,X=C*(1-Math.abs(H%2-1)),o=V-C,q=[0,X,C];data[i]=(q[0]+o)*255;data[i+1]=(q[2]*.8+q[1]*.2+o)*255;data[i+2]=(C+o)*255}
console.log('recoloreado',(n/(data.length/3)*100).toFixed(0)+'%');t.setImage(await sharp(data,{raw:info}).png().toBuffer()).setMimeType('image/png')}
await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:peque?.1:.14,error:.006}),dedup(),prune(),unpartition(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:82}));
await io.write(sale+'-claro.glb',d);const P=d.getRoot().listMeshes()[0].listPrimitives()[0],a=P.getAttribute('POSITION');console.log(P.getIndices().getCount()/3,a.getMin([]),a.getMax([]));
const b={};for(let i=0;i<a.getCount();i++){const [x,y,z]=a.getElement(i,[]);if(Math.abs(x)<.08){const q=(Math.round(z*8)/8).toFixed(3);b[q]=Math.max(b[q]??-9,y)}}console.log('perfil',Object.entries(b).sort((p,q)=>p[0]-q[0]).map(e=>e[0]+':'+e[1].toFixed(2)).join(' '));
await d.transform(meshopt({encoder:MeshoptEncoder,level:'high'}));await io.write(sale+'.glb',d);console.log(fs.statSync(sale+'.glb').size)
