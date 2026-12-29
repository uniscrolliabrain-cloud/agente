// Prueba el dictado y el altavoz de la web con datos simulados.
const A=process.argv[2]!;
const { loudspeaker } = await import(A+"/apps/web/src/lib/call-audio.ts");
const { patience } = await import(A+"/apps/web/src/lib/call-listen.ts");
const { collectSpeech } = await import(A+"/apps/web/src/ux/speech-recognition.ts");
const { joinSpeech } = await import(A+"/apps/web/src/workspaces/code-v1/adapters/hands-free.ts");
// 1. Dictado: Android repite cada avance como resultado final
const said=["hola","hola quiero","hola quiero mandar","hola quiero mandar un correo"];
const ev={resultIndex:3,results:said.map(t=>({isFinal:true,0:{transcript:t}}))} as never;
console.log("chat  :",collectSpeech(ev)); console.log("Code  :",joinSpeech(said));
// 2. Altavoz: la voz se genera a `rtf` segundos por segundo de audio
for (const rtf of [0.5,0.8,0.95,1.05,1.2]) {
  const ctx:any={currentTime:0,destination:{},createGain:()=>({gain:{},connect(){}}),starts:[] as number[][],createBuffer:(_:number,n:number,r:number)=>({duration:n/r,getChannelData:()=>new Float32Array(n)}),
    createBufferSource(){const s:any={connect(){},start(t:number){ctx.starts.push([t,s.buffer.duration]);}};return s;}};
  const out=loudspeaker(ctx,24000), piece=0.1; 
  for(let i=1;i<=80;i++){ctx.currentTime=0.3+i*piece*rtf;out.push(new Uint8Array(4800));}
  let gaps=0,total=0;for(let i=1;i<ctx.starts.length;i++){const g=ctx.starts[i][0]-ctx.starts[i-1][0]-ctx.starts[i-1][1];if(g>0.001){gaps++;total+=g;}}
  console.log(`altavoz rtf ${rtf}: ${gaps} huecos en 8 s de voz, ${(total*1000).toFixed(0)} ms de silencio metido`);
}
// 3. Paciencia segun lo entendido
for(const t of ["Quiero que mires la factura.","Quiero que mires la factura","Quiero que mires la factura de","Sí.",""]) console.log(patience(t),"ms",JSON.stringify(t));
