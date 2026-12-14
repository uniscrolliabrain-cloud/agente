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
const tenantId = arg("tenant") || companies[0]?.tenantId;
if (!tenantId) { console.error("El usuario no pertenece a ninguna empresa"); process.exit(1); }
const personas = await client.json<{ personas: { personaId: string; displayName: string; chatSelectable: boolean }[] }>("/api/agent-personas", tenantId).catch((e) => { md.push(`- ⚠️ personas: ${e}`); return { personas: [] }; });
const personaId = arg("persona") || undefined;
md.push(`- Empresa: \`${tenantId}\` · persona: ${personaId ?? "(ninguna)"} · mensaje: «${message}»`,
  `- Personas disponibles: ${personas.personas.map((p) => `${p.displayName} (\`${p.personaId}\`${p.chatSelectable ? "" : ", no seleccionable"})`).join(", ") || "ninguna"}`, "");
const threadId = randomUUID(), runId = randomUUID(), started = Date.now();
const events: { t: number; type: string }[] = [];
let text = "", error = "";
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
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, i); buf = buf.slice(i + 2);
        const payload = block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload) as { type: string; delta?: string; message?: string };
          events.push({ t: Date.now() - started, type: ev.type });
          if (ev.delta) text += ev.delta;
          if (ev.type === "RUN_ERROR") error = ev.message ?? "RUN_ERROR";
        } catch { /* bloque no JSON */ }
      }
    }
  }
} catch (e) { error = e instanceof Error ? e.message : String(e); }
data.events = events; data.error = error || null; data.chars = text.length;
const firstToken = events.find((e) => e.type === "TEXT_MESSAGE_CONTENT")?.t;
md.push("## Resultado", error ? `- ❌ ${error}` : `- ✅ Respondió en ${Date.now() - started} ms (primer token ${firstToken ?? "?"} ms)`,
  "", "### Respuesta", text ? `> ${text.slice(0, 3000).replace(/\n/g, "\n> ")}` : "- (sin texto)",
  "", "### Eventos del stream", events.map((e) => `${e.type}@${e.t}`).join(" → ") || "- ninguno");
const turns = await client.json<{ turns: { inputEventId: string; at: string }[] }>("/api/observation/turns?limit=5", tenantId).catch(() => ({ turns: [] }));
const recent = turns.turns.find((t) => Date.parse(t.at) >= started - 5000);
if (recent) {
  const trace = await client.json<{ timeline: { offsetMs: number; stage: string; type: string; detail: string }[]; slow: unknown[]; knowledge: { title: string | null; id: string }[] }>(`/api/observation/turns/${encodeURIComponent(recent.inputEventId)}`, tenantId);
  data.trace = trace;
  md.push("", "## Traza del turno en el runtime", ...trace.timeline.map((e) => `- +${e.offsetMs} ms · ${e.stage} · ${e.type}${e.detail ? ` · ${e.detail}` : ""}`),
    `- Trabajos de Slow: ${trace.slow.length} · conocimiento creado: ${trace.knowledge.map((k) => k.title ?? k.id).join(", ") || "nada (todavía)"}`);
} else md.push("", "## Traza del turno", "- No hay turno de Cognition V2 registrado: el mensaje no pasó por el runtime cognitivo (o la empresa no lo tiene activado).");
writeReport("chat-sonda", "Sonda de chat", md, data);
