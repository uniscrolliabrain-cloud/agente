// MOTORES_V1 - los modelos de la demostración: se eligen, pero no se llama a ninguno.
import type { Gasto, Motores } from "../api/motores";
import { PEOPLE } from "../workspaces/agenda-v1/model";

const data: Motores = {
  motores: [{ id: "casa/salamandra", nombre: "Salamandra", grupo: "casa" }, { id: "nvidia-gratis/nemotron-3.5-super-vl-120b-a12b", nombre: "Nemotron Super", grupo: "gratis" }, { id: "gratis/gemini-3.5-flash-lite", nombre: "Gemini 3.5 Flash Lite", grupo: "gratis" }, { id: "nvidia/nemotron-3.5-lightning:free", nombre: "Nemotron Lightning", grupo: "gratis" },
    { id: "deepseek/deepseek-v4.1-flash-1214", nombre: "DeepSeek 4.1 Flash", grupo: "barato" }, { id: "anthropic/claude-haiku-5.5", nombre: "Claude Haiku 5.5", grupo: "barato" }, { id: "openai/gpt-6-luna", nombre: "GPT 6 Luna", grupo: "barato" },
    { id: "openai/gpt-6.2-sol", nombre: "GPT 6.2 Sol", grupo: "potente" }, { id: "anthropic/claude-opus-5.6", nombre: "Claude Opus 5.6", grupo: "potente" }],
  quienes: [...PEOPLE.filter((p) => p.id !== "yo").map((p) => ({ id: p.id as string, nombre: p.name, seApaga: p.id !== "laia" })), { id: "elia", nombre: "Elia", seApaga: false }, { id: "slow", nombre: "Slow", seApaga: false }]
    .map((q) => ({ ...q, modelo: null, encendido: true, activo: true })),
};
const linea = (nombre: string, usd: number, veces: number, dentro?: string) => ({ nombre, usd, veces, palabras: veces * 2100, ...(dentro ? { dentro: [{ nombre: dentro, usd, veces, palabras: veces * 2100 }] } : {}) });
const gasto = (n: number) => ({ cobrado: { app: 0.09 * n, code: 0.05 * n }, agentes: [linea("LAIA", 0.04 * n, 12 * n, "DeepSeek 4.1 Flash"), linea("Slow", 0.02 * n, 20 * n, "DeepSeek 4.1 Flash"), linea("Marcos", 0.01 * n, 4 * n, "GPT 6 Luna")], modelos: [linea("DeepSeek 4.1 Flash", 0.06 * n, 32 * n), linea("GPT 6 Luna", 0.01 * n, 4 * n)] });
export const demoGasto: Gasto = { saldo: 6.4, periodos: { hoy: gasto(1), semana: gasto(4), mes: gasto(15) } };
export function demoMotores(method: string, path: string, body: Record<string, unknown>): Motores {
  const who = data.quienes.find((q) => q.id === path.split("/")[3]);
  if (method === "PUT" && who) { if (body.modelo !== undefined) who.modelo = body.modelo as string | null; if (typeof body.encendido === "boolean") who.encendido = body.encendido; }
  if (method === "PUT" && path.endsWith("/todos")) for (const q of data.quienes) q.modelo = body.modelo as string | null;
  return data;
}
