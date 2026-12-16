// OBSERVATORIO_V1 - Sonda de chat: envia UN mensaje a un agente del runtime desplegado y
// documenta que paso (eventos del stream, respuesta, error) y la traza del turno. Escribe un
// turno real en la empresa: solo se lanza a mano (workflow_dispatch), nunca en el diario.
// Uso: tsx scripts/observe/chat-sonda.ts --tenant <id> --persona <id|vacio> --mensaje "..." --dir out
import { randomUUID } from "node:crypto";
import { RuntimeClient } from "./lib/runtime-client.ts";
import { arg, writeReport } from "./lib/common.ts";

const client = RuntimeClient.fromEnv();
if (!client) { console.error("Faltan AGNTIA_API_URL, AGNTIA_OBS_EMAIL y AGNTIA_OBS_PASSWORD"); process.exit(1); }
const message = arg("mensaje", "Hola, ¿qué puedes hacer por mí hoy?")!;
const md: string[] = [];
const data: Record<string, unknown> = {};
await client.login();
const companies = await client.companies();
const automatic = process.env.AGNTIA_PROBE_AUTOMATIC === "1";
const tenantId = arg("tenant") || (automatic ? undefined : companies[0]?.tenantId);
if (!tenantId) { console.error("El usuario no pertenece a ninguna empresa"); process.exit(1); }
const personas = await client.json<{ personas: { personaId: string; displayName: string; chatSelectable: boolean }[] }>("/api/agent-personas", tenantId).catch((e) => { md.push(`- ⚠️ personas: ${e}`); return { personas: [] }; });
const personaId = arg("persona") || undefined;
if (automatic && (!personaId || !companies.some(c => c.tenantId === tenantId && ["admin","owner"].includes(c.role)) || !personas.personas.some(p => p.personaId === personaId && p.chatSelectable))) throw Error("PROBE_FIXTURE_NOT_AUTHORIZED");
md.push(`- Empresa: \`${tenantId}\` · persona: ${personaId ?? "(ninguna)"} · mensaje: «${message}»`,
  `- Personas disponibles: ${personas.personas.map((p) => `${p.displayName} (\`${p.personaId}\`${p.chatSelectable ? "" : ", no seleccionable"})`).join(", ") || "ninguna"}`, "");
const threadId = randomUUID(), runId = randomUUID(), started = Date.now();
const events: { t: number; type: string }[] = [];
let text = "", error = "";
let startedEvent = false, finishedEvent = false;
try {
  const r = await client.request("/api/copilotkit/run", tenantId, { method: "POST", headers: { Accept: "text/event-stream" },
    body: JSON.stringify({ threadId, runId, messages: [{ id: randomUUID(), role: "user", content: message }], tools: [], context: [], state: personaId ? { personaId } : {} }) });
  data.status = r.status;
  if (!r.ok || !r.body) error = `HTTP ${r.status}: ${(await r.text()).slice(0, 500)}`;
  else {
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      buf = buf.replace(/\r\n/g, "\n");
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, i); buf = buf.slice(i + 2);
        const payload = block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload) as { type: string; delta?: string; message?: string; runId?: string; threadId?: string };
          events.push({ t: Date.now() - started, type: ev.type });
          if (ev.type === "RUN_STARTED") startedEvent = ev.runId === runId && ev.threadId === threadId;
          if (ev.type === "RUN_FINISHED") finishedEvent = ev.runId === runId && (ev.threadId === undefined || ev.threadId === threadId);
          if (ev.delta) text += ev.delta;
          if (ev.type === "RUN_ERROR") error = ev.message ?? "RUN_ERROR";
        } catch { /* bloque no JSON */ }
      }
    }
  }
} catch (e) { error = e instanceof Error ? e.message : String(e); }
if (!error && (!startedEvent || !finishedEvent || !text.trim())) error = "STREAM_INCOMPLETE_OR_UNCORRELATED";
if (automatic && error) error = "PROBE_STREAM_FAILED";
data.events = events; data.error = error || null; data.chars = text.length;
const firstToken = events.find((e) => e.type === "TEXT_MESSAGE_CONTENT")?.t;
md.push("## Resultado", error ? `- ❌ ${error}` : `- ✅ Respondió en ${Date.now() - started} ms (primer token ${firstToken ?? "?"} ms)`,
  "", "### Respuesta", automatic ? "- Contenido omitido en sonda automática" : text ? `> ${text.slice(0, 3000).replace(/\n/g, "\n> ")}` : "- (sin texto)",
  "", "### Eventos del stream", events.map((e) => `${e.type}@${e.t}`).join(" → ") || "- ninguno");
const turns = await client.json<{ turns: { inputEventId: string; at: string }[] }>("/api/observation/turns?limit=5", tenantId).catch(() => ({ turns: [] }));
type ProbeTrace = { inputEventId: string; prompts?: { threadId?: string; clientRunId?: string; lane: string }[]; fast?: { state: string; receiptId?: string }; timeline: { stage: string; type: string }[] };
let matched: ProbeTrace | null = null;
for (const candidate of turns.turns.filter(t => Date.parse(t.at) >= started - 5000)) {
  const trace = await client.json<ProbeTrace>(`/api/observation/turns/${encodeURIComponent(candidate.inputEventId)}`, tenantId).catch(() => null);
  if (trace?.prompts?.some(p => p.lane === "fast" && p.threadId === threadId && p.clientRunId === runId)) { matched = trace; break; }
}
const certified = !error && matched?.fast?.state === "completed" && Boolean(matched.fast.receiptId);
data.certified = certified;
data.trace = matched ? { inputEventId: matched.inputEventId, state: matched.fast?.state, receiptPresent: Boolean(matched.fast?.receiptId), stages: matched.timeline.map(e=>({stage:e.stage,type:e.type})) } : null;
md.push("", "## Certificación", certified ? "- APTA: stream correlacionado, respuesta y recibo durable." : "- NO APTA: error de stream o evidencia durable ausente.", matched ? "- Traza correlacionada por hilo y run del cliente." : "- No se ha identificado una traza exacta.");
writeReport("chat-sonda", "Sonda de chat", md, data);
if (!certified) process.exitCode = 1;
