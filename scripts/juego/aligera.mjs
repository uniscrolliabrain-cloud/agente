// Aligera un modelo sin tocar su forma. Uso: node aligera.mjs loft-oficina.glb /tmp/loft .1 .01 1024 Idle,Walk (archivo, salida, cuánto queda, error, textura, movimientos que se quedan; al final, por cuánto se agranda)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,textureCompress,meshopt,dedup,prune,resample,dequantize,unpartition,transformMesh} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
const RAIZ=new URL('../../apps/web/src/workspaces/world-studio-v1/',import.meta.url).pathname,ORIGEN=RAIZ+'por-mejorar/';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const D=ORIGEN;
const [,,src,out,ratio,err,tex,keep,k]=process.argv;
const d=await io.read(D+src);
if(keep){const k=keep.split(',');for(const a of d.getRoot().listAnimations())if(!k.includes(a.getName()))a.dispose()}
for(const m of d.getRoot().listMaterials()){m.setNormalTexture(null);m.setMetallicRoughnessTexture(null);m.setMetallicFactor(0);m.setRoughnessFactor(.85)}
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())p.setAttribute('TANGENT',null);
await d.transform(dequantize());if(+k)for(const m of d.getRoot().listMeshes())transformMesh(m,[+k,0,0,0, 0,+k,0,0, 0,0,+k,0, 0,0,0,1]);
await d.transform(weld(),...(+ratio<1?[simplify({simplifier:MeshoptSimplifier,ratio:+ratio,error:+err,lockBorder:false})]:[]),resample(),dedup(),prune(),unpartition(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+tex,+tex],quality:82}));
let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;
await io.write(out+'-claro.glb',d);
await d.transform(meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write(out+'.glb',d);console.log(out,'caras',t);
