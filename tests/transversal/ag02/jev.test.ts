import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIntentClassifier } from '../../../apps/server/src/engine/transversal/intent/index.ts';
import type { CognitiveIdentity } from '../../../packages/domain/src/cognition-v2.ts';
const identity = {tenantId:'tenant-test',actorId:'actor-test'} as CognitiveIdentity;
const input = {text:'Marcos',names:['Marcos','LAIA'],current:{kind:'default'} as const};
test('normal y explícito no consultan JEV', async()=>{
 let calls=0;
 const c=createIntentClassifier({async choose(){calls++;return {kind:'none',confidence:1};}});
 assert.equal((await c.classify(identity,{...input,text:'Buenos días'})).kind,'none');
 assert.equal((await c.classify(identity,{...input,text:'Pásame con Marcos'})).kind,'transfer');
 assert.equal(calls,0);
});
test('respuesta válida no operativa',async()=>{
 const c=createIntentClassifier({async choose(){return {kind:'none',confidence:.95};}});
 assert.equal((await c.classify(identity,input)).classifier,'jev');
});
test('no fabrica transferencia',async()=>{
 const c=createIntentClassifier({async choose(){return {kind:'transfer',confidence:1};}});
 const r=await c.classify(identity,input);
 assert.equal(r.kind,'none');assert.equal(r.confidence,.2);
});
test('sin adaptador o permiso, degradación',async()=>{
 for(const c of [createIntentClassifier(),createIntentClassifier({async choose(){throw Error('JEV_EGRESS_DENIED');}})]){
 const r=await c.classify(identity,input);assert.equal(r.kind,'none');assert.equal(r.confidence,.2);
 }
});
test('timeout aunque el doble ignore señal',async()=>{
 const c=createIntentClassifier({choose(){return new Promise(()=>{});}});
 const r=await c.classify(identity,input);assert.equal(r.kind,'none');assert.equal(r.confidence,.2);
});
test('cancelación durante JEV',async()=>{
 const controller=new AbortController();
 const c=createIntentClassifier({choose(){controller.abort();return new Promise(()=>{});}});
 await assert.rejects(c.classify(identity,{...input,signal:controller.signal}),{name:'AbortError'});
});
test('vocativo no es destino',async()=>{
 const r=await createIntentClassifier().classify(identity,{...input,text:'LAIA, pásame con Marcos'});
 assert.deepEqual(r.mentions.map(m=>m.text),['Marcos']);
});
