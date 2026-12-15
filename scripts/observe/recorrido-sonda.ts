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

type Step = { mensaje: string; estado?: Record<string, unknown>; esperado?: { location?: Record<string, string>; metodo?: boolean; fuentes?: number } };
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
const tenantId = arg("tenant") || (await client.companies())[0]?.tenantId;
if (!tenantId) { console.error("Sin empresa"); process.exit(1); }
const personaId = arg("persona") || undefined;
const threadId = randomUUID();
const history: { id: string; role: string; content: string }[] = [];
const md: string[] = [`- Empresa \`${tenantId}\` · persona ${personaId ?? "(ninguna)"} · hilo \`${threadId}\` · ${plan.length} turnos`, ""];
const results: Record<string, unknown>[] = [];
let prevMessages = -1, allOk = true;

for (const [i, step] of plan.entries()) {
  const runId = randomUUID(), started = Date.now();
  history.push({ id: randomUUID(), role: "user", content: step.mensaje });
  let text = "", error = "";
  try {
    const r = await client.request("/api/copilotkit/run", tenantId, { method: "POST", headers: { Accept: "text/event-stream" },
      body: JSON.stringify({ threadId, runId, messages: history, tools: [], context: [], state: { ...(step.estado ?? {}), ...(personaId ? { personaId } : {}) } }) });
    if (!r.ok || !r.body) error = `HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`;
    else for (const block of (await r.text()).split("\n\n")) {
      const payload = block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
      if (!payload || payload === "[DONE]") continue;
      try { const ev = JSON.parse(payload); if (ev.delta) text += ev.delta; if (ev.type === "RUN_ERROR") error = ev.message ?? "RUN_ERROR"; } catch { /* */ }
    }
  } catch (e) { error = String(e); }
  if (text) history.push({ id: randomUUID(), role: "assistant", content: text });
  const turns = await client.json<{ turns: { inputEventId: string; at: string }[] }>("/api/observation/turns?limit=5", tenantId).catch(() => ({ turns: [] }));
  const turn = turns.turns.find((t) => Date.parse(t.at) >= started - 5000);
  const trace = turn ? await client.json<{ prompts?: { lane: string; messages: number; turnContext: { location: Record<string, unknown> | null; method: Record<string, unknown> | null; sources: { documentId: string; revision: string | null }[]; omitted: string[] } | null }[] }>(
    `/api/observation/turns/${encodeURIComponent(turn.inputEventId)}`, tenantId).catch(() => null) : null;
  const fast = trace?.prompts?.find((p) => p.lane === "fast") ?? null;
  const tc = fast?.turnContext ?? null;
  const checks: [string, boolean, string][] = [
    ["responde", !error && text.length > 0, error || `${text.length} caracteres`],
    ["pasa por Cognition V2", !!turn, turn ? turn.inputEventId : "sin turno registrado"],
    ...(i > 0 ? [["conserva el hilo", !!fast && fast.messages > prevMessages, `${fast?.messages ?? "?"} mensajes (antes ${prevMessages})`] as [string, boolean, string]] : []),
    ...Object.entries(step.esperado?.location ?? {}).map(([k, v]): [string, boolean, string] => [`reconoce ${k}=${v}`, tc?.location?.[k] === v, `vio ${String(tc?.location?.[k] ?? "nada")}`]),
    ...(step.esperado?.metodo ? [["aplica un método confirmado", !!tc?.method, tc?.method ? `${String(tc.method.methodId)} rev ${String(tc.method.revision)}` : "ninguno"] as [string, boolean, string]] : []),
    ...(step.esperado?.fuentes ? [[`cita ≥${step.esperado.fuentes} fuente(s)`, (tc?.sources.length ?? 0) >= step.esperado.fuentes, `${tc?.sources.length ?? 0}`] as [string, boolean, string]] : []),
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
process.exit(0);
