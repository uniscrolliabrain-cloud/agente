// Micrófono simulado -> SpeechGate + LiveEar + patience + CallAhead reales -> oido.py real, a ritmo real.
import { readFileSync } from "node:fs";
const [,, A, WAV, PORT, PAUSA="0"] = process.argv;
const { SpeechGate } = await import(A+"/apps/web/src/lib/call-audio.ts");
const { LiveEar, patience } = await import(A+"/apps/web/src/lib/call-listen.ts");
const { CallAhead } = await import(A+"/apps/web/src/lib/call-ahead.ts");
const b=readFileSync(WAV!), hz=16000, pcm=new Int16Array(b.buffer.slice(b.byteOffset+44));
const x=Float32Array.from(pcm,v=>v/32768), ruido=(s:number)=>Float32Array.from({length:Math.round(s*hz)},()=> (Math.random()-.5)*0.002);
const corte=Math.round(2.75*hz), voz=[ruido(1),x.slice(0,corte),ruido(+PAUSA),x.slice(corte),ruido(3)];
const todo=new Float32Array(voz.reduce((n,v)=>n+v.length,0)); let o=0; for(const v of voz){todo.set(v,o);o+=v.length;}
const t0=performance.now(), T=()=>((performance.now()-t0)/1000).toFixed(2);
let words="", adelantos:string[]=[], pend=0;
const ear=new LiveEar({token:async()=>({token:"x",provider:"own"}),onWords:t=>{words=t;console.log(T(),"  oye:",t);},
  connect:()=>new (WebSocket as any)(`ws://127.0.0.1:${PORT}/directo`,{headers:{authorization:"Bearer x"}})});
const ahead=new CallAhead({think:async(w)=>{adelantos.push(w);console.log(T(),"  se adelanta con:",w);return "nada";},expect(){},forget(){}});
(globalThis as any).location={origin:"http://localhost"};
ear.open(hz); await new Promise(r=>setTimeout(r,600));
let gate=new SpeechGate(), rec=false, before:Float32Array[]=[]; const ms=64; const plain=(t:string)=>t.toLowerCase().replace(/[.,;:…]/g," ").replace(/\s+/g," ").trim();
for(let i=0;(i+1)*1024<=todo.length;i++){
  const wait=t0+600+i*ms-performance.now(); if(wait>0) await new Promise(r=>setTimeout(r,wait));
  const d=todo.slice(i*1024,(i+1)*1024); let s=0; for(const v of d)s+=v*v; const level=Math.sqrt(s/d.length);
  if(!rec){before.push(d); while(before.length*ms>600)before.shift();}
  const p=patience(words,ahead.meant(words)), c=gate.feed(level,ms,false,p);
  if(gate.resumed){words="";ahead.drop();}
  if(rec&&!c&&gate.quiet>0)ahead.pause(words,gate.quiet,patience(words)>=1000);
  if(c==="start"){rec=true;ear.start(before,hz);before=[];words="";ahead.reset();} else if(rec)ear.push(d);
  if(c==="end"||c==="drop"){rec=false; if(c==="drop"){ear.drop();continue;}
    const at=performance.now(), last=adelantos.at(-1)??""; pend++; console.log(T(),`FIN DE TURNO tras ${gate.waited.toFixed(0)} ms de silencio`);
    void ear.finish().then(t=>{pend--;console.log(T(),`TEXTO FINAL (${(performance.now()-at).toFixed(0)} ms):`,t,"| adelanto válido:",plain(t??"")===plain(last));});}
}
while(pend)await new Promise(r=>setTimeout(r,50)); ear.close(); process.exit(0);
