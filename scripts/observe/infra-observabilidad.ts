// MT08: bounded, read-only scrape; never publish raw metrics or credentials.
import { writeReport } from "./lib/common.ts";
const base = process.env.AGNTIA_API_URL;
const token = process.env.METRICS_TOKEN;
const names = ["agente_observation_alert_firing","agente_observation_observed_turn_ratio","agente_otel_enabled","agente_otel_config_invalid","agente_otel_stalled","agente_sentry_enabled","agente_sentry_config_invalid","agente_sentry_stalled"];
const observed: Record<string,{samples:number;ones:number}> = {};
let status = "NO_DATA", reason = "CONFIG_MISSING";
if (base && token) {
  try {
    const url = new URL(base);
    if(url.protocol!=="https:"||url.username||url.password||url.search||url.hash||url.pathname!=="/") throw Error("INVALID_ORIGIN");
    const r = await fetch(new URL("/metrics",url),{headers:{"x-metrics-token":token},redirect:"error",signal:AbortSignal.timeout(15000)});
    reason = "HTTP_"+r.status;
    if(r.ok){
      const body=r.body?.getReader();
      if(!body)throw Error("EMPTY_RESPONSE");
      let size=0,raw=""; const dec=new TextDecoder();
      for(;;){const x=await body.read();if(x.done)break;size+=x.value.byteLength;if(size>4*1024*1024){await body.cancel();throw Error("RESPONSE_TOO_LARGE")}raw+=dec.decode(x.value,{stream:true})}
      raw+=dec.decode();
      for(const line of raw.split("\n")){
        const m=/^([a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{.*\})?\s+([^\s]+)(?:\s+\d+)?$/.exec(line);
        if(!m||!names.includes(m[1]!))continue;
        const n=Number(m[2]);if(!Number.isFinite(n))continue;
        const s=observed[m[1]!]??={samples:0,ones:0};s.samples++;if(n===1)s.ones++;
      }
      status=observed.agente_observation_alert_firing?.samples?"OBSERVED":"PARTIAL";
      reason=status==="OBSERVED"?"SAMPLES_PRESENT":"OBSERVATION_SERIES_MISSING";
    }
  } catch(e) {reason=e instanceof Error && ["INVALID_ORIGIN","EMPTY_RESPONSE","RESPONSE_TOO_LARGE"].includes(e.message)?e.message:"REQUEST_FAILED"}
}
const signals:string[]=[];
if(status!=="OBSERVED")signals.push("API metrics: "+status+" ("+reason+")");
for(const prefix of ["agente_otel_","agente_sentry_"]){
  if(!observed[prefix+"enabled"]?.samples)signals.push(prefix+"estado no observado");
  else if(!observed[prefix+"enabled"]?.ones)signals.push(prefix+"desactivado");
  for(const name of ["config_invalid","stalled"])if(observed[prefix+name]?.ones)signals.push(prefix+name);
}
writeReport("infra-observabilidad","Infraestructura de observabilidad",[
  "- Scrape API: "+status+" · "+reason,
  "- Prometheus externo, Grafana y entrega a Sentry/OTLP: NO_VERIFICADO por esta sonda.",
  "- Presencia de series no acredita frescura ni entrega a proveedores.",
  ...Object.entries(observed).map(([k,v])=>"- "+k+": "+v.samples+" muestras"),
  "", "## Señales", ...signals.map(x=>"- "+x)
],{status,reason,observed,signals});
