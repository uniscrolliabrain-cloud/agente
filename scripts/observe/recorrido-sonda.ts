// OBSERVATORIO_V1 - Sonda del recorrido decisivo: varios turnos en el MISMO hilo, cada uno con su
// estado de pantalla (lo que la web manda en state), y comprobaciones sobre la traza de cada turno:
// respondio, paso por Cognition V2, conserva el hilo (el turno siguiente lleva mas mensajes), la
// ubicacion del turno coincide con la esperada y que metodo y fuentes cito. Escribe turnos reales:
// solo a mano. Plan en JSON (--plan fichero o --plan-json '...'):
// [{"mensaje":"...","estado":{...},"esperado":{"location":{"exerciseId":"procesos-01"},"metodo":true,"fuentes":1}}]
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { RuntimeClient } from "./lib/runtime-client.ts";
import { arg, writeReport } from "./lib/common.ts";

type Step = { mensaje: string; estado?: Record<string, unknown>; esperado?: { location?: Record<string, string>; metodo?: boolean | { methodId: string; revision: number }; fuentes?: number; documentos?: {documentId:string;revision:string}[]; respuestaContiene?: string[] } };
const DEFAULT: Step[] = [
  { mensaje: "Este es mi método para el seguimiento de clientes: primero reviso el último contacto y luego propongo el siguiente paso. Aplícalo a partir de ahora.",
    estado: { navigation: { surfaceId: "company", workspaceId: "company-v2", exerciseId: "procesos-01" } }, esperado: { location: { exerciseId: "procesos-01" } } },
  { mensaje: "¿Dónde estoy ahora y qué método vas a aplicar a mis tareas?",
    estado: { navigation: { surfaceId: "workspace", workspaceId: "tasks-automations-v1" } }, esperado: { location: { workspaceId: "tasks-automations-v1" }, metodo: true } },
];
const plan: Step[] = arg("plan-json") ? JSON.parse(arg("plan-json")!) : arg("plan") ? JSON.parse(readFileSync(arg("plan")!, "utf8")) : DEFAULT;
const client = RuntimeClient.fromEnv();
if (!client) { console.error("Faltan AGNTIA_API_URL, AGNTIA_OBS_EMAIL y AGNTIA_OBS_PASSWORD"); process.exit(1); }
await client.login();
const tenantId = arg("tenant");
const personaId = arg("persona");
if (!tenantId || !personaId || !(await client.companies()).some(c=>c.tenantId===tenantId && ["owner","admin"].includes(c.role))) throw Error("PROBE_FIXTURE_NOT_AUTHORIZED");
if (!Array.isArray(plan) || plan.length<2 || plan.length>10 || plan.some(s=>typeof s.mensaje!=="string"||!s.mensaje.trim()||s.mensaje.length>4000)) throw Error("PROBE_PLAN_INVALID");
const threadId = randomUUID();
const history: { id: string; role: string; content: string }[] = [];
const md: string[] = [`- Empresa \`${tenantId}\` · persona ${personaId ?? "(ninguna)"} · hilo \`${threadId}\` · ${plan.length} turnos`, ""];
const results: Record<string, unknown>[] = [];
let prevMessages = -1, allOk = true;

for (const [i, step] of plan.entries()) {
  const runId = randomUUID(), started = Date.now();
  history.push({ id: randomUUID(), role: "user", content: step.mensaje });
  let text = "", error = "";
  let began=false, ended=false;
  try {
    const r = await client.request("/api/copilotkit/run", tenantId, { method: "POST", headers: { Accept: "text/event-stream" },
      body: JSON.stringify({ threadId, runId, messages: history, tools: [], context: [], state: { ...(step.estado ?? {}), ...(personaId ? { personaId } : {}) } }) });
    if (!r.ok || !r.body) error = `HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`;
    else for (const block of (await r.text()).replace(/\r\n/g,"\n").split("\n\n")) {
      const payload = block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
      if (!payload || payload === "[DONE]") continue;
      try { const ev = JSON.parse(payload); if (ev.type==="RUN_STARTED") began=ev.runId===runId&&ev.threadId===threadId; if(ev.type==="RUN_FINISHED") ended=ev.runId===runId&&(ev.threadId===undefined||ev.threadId===threadId); if (ev.delta) text += ev.delta; if (ev.type === "RUN_ERROR") error = ev.message ?? "RUN_ERROR"; } catch { /* */ }
    }
  } catch (e) { error = String(e); }
  if (!error && (!began || !ended)) error="STREAM_INCOMPLETE_OR_UNCORRELATED";
  if (text) history.push({ id: randomUUID(), role: "assistant", content: text });
  const turns = await client.json<{ turns: { inputEventId: string; at: string }[] }>("/api/observation/turns?limit=5", tenantId).catch(() => ({ turns: [] }));
  type Trace = {inputEventId:string;fast?:{state:string;receiptId:string|null;persona:string|null};prompts?:{lane:string;threadId:string;clientRunId:string;messages:number;turnContext:{location:Record<string,unknown>|null;method:Record<string,unknown>|null;sources:{documentId:string;revision:string|null}[];omitted:string[]}|null}[]};
  let trace: Trace|null = null;
  for (const candidate of turns.turns.filter(t=>Date.parse(t.at)>=started-5000)) {
    const found=await client.json<Trace>("/api/observation/turns/"+encodeURIComponent(candidate.inputEventId),tenantId).catch(()=>null);
    if(found?.prompts?.some(p=>p.lane==="fast"&&p.threadId===threadId&&p.clientRunId===runId)){trace=found;break}
  }
  const fast=trace?.prompts?.find(p=>p.lane==="fast"&&p.threadId===threadId&&p.clientRunId===runId)??null;
  const tc = fast?.turnContext ?? null;
  const checks: [string, boolean, string][] = [
    ["responde", !error && text.length > 0, error || `${text.length} caracteres`],
    ["pasa por Cognition V2", !!fast, trace?.inputEventId ?? "sin traza correlacionada"],
    ["recibo durable y persona", trace?.fast?.state==="completed" && !!trace.fast.receiptId && trace.fast.persona===personaId, trace?.fast?.state??"NO_DATA"],
    ...(i > 0 ? [["conserva el hilo", !!fast && fast.messages > prevMessages, `${fast?.messages ?? "?"} mensajes (antes ${prevMessages})`] as [string, boolean, string]] : []),
    ...Object.entries(step.esperado?.location ?? {}).map(([k, v]): [string, boolean, string] => [`reconoce ${k}=${v}`, tc?.location?.[k] === v, `vio ${String(tc?.location?.[k] ?? "nada")}`]),
    ...(step.esperado?.metodo ? [["aplica un método confirmado", (typeof step.esperado.metodo==="object" ? tc?.method?.methodId===step.esperado.metodo.methodId && tc?.method?.revision===step.esperado.metodo.revision : !!tc?.method), tc?.method ? `${String(tc.method.methodId)} rev ${String(tc.method.revision)}` : "ninguno"] as [string, boolean, string]] : []),
    ...(step.esperado?.fuentes ? [[`recibe ≥${step.esperado.fuentes} fuente(s) en prompt`, (tc?.sources.length ?? 0) >= step.esperado.fuentes, `${tc?.sources.length ?? 0}`] as [string, boolean, string]] : []),
    ...(step.esperado?.documentos??[]).map((d):[string,boolean,string]=>["fuente exacta "+d.documentId+" r"+d.revision,tc?.sources.some(s=>s.documentId===d.documentId&&s.revision===d.revision)??false,"evidencia de prompt"]),
    ...(step.esperado?.respuestaContiene??[]).map((needle):[string,boolean,string]=>["respuesta contiene marcador esperado",text.includes(needle),"comprobación literal, no semántica"]),
  ];
  prevMessages = fast?.messages ?? prevMessages;
  allOk &&= checks.every((c) => c[1]);
  results.push({ step: i + 1, checks, location: tc?.location ?? null, method: tc?.method ?? null, sources: tc?.sources ?? [], omitted: tc?.omitted ?? [] });
  md.push(`## Turno ${i + 1}: «${step.mensaje.slice(0, 90)}»`, `- Estado enviado: \`${JSON.stringify(step.estado ?? {})}\``,
    ...checks.map(([n, ok, d]) => `- ${ok ? "✅" : "❌"} ${n} — ${d}`),
    `- Fuentes: ${tc?.sources.map((s) => `${s.documentId}${s.revision ? ` rev ${s.revision}` : ""}`).join(", ") || "ninguna"}${tc?.omitted.length ? ` · omitido: ${tc.omitted.join(", ")}` : ""}`,
    text ? `> ${text.slice(0, 600).replace(/\n/g, "\n> ")}` : "", "");
}
md.splice(1, 0, `## Resultado: ${allOk ? "✅ recorrido superado" : "❌ recorrido con fallos"}`, "");
writeReport("recorrido-sonda", "Sonda del recorrido decisivo", md, { threadId, ok: allOk, results });
process.exitCode = allOk ? 0 : 1;
