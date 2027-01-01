// TALLER_V1 - las cuentas del taller: quién pasa, los pétalos, qué palabras cambian y el montaje. Sin pantalla.
import { local } from "../../i18n/index.ts";
import type { Tanda, VersionAgente } from "../../api/tandas";
import { PEOPLE } from "../agenda-v1/model";

export const AGENTES = ["laia", "marcos", "carla", "ana-publicista", "pedro", "antonio", "juan"] as const;
export const quien = (id: string) => { const p = PEOPLE.find((x) => x.id === id); return { nombre: p ? (id === "laia" ? "Laia" : p.name) : id, color: p?.tone ?? "#8b54c9", foto: p?.photo ?? null }; };
export const pasa = (v: Pick<VersionAgente, "nota" | "estado">, minima: number) => v.estado === "lista" && v.nota !== null && v.nota >= minima;
export const enNota = (n: number | null) => n === null ? "—" : n.toLocaleString(local(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Las notas van de 5 a 10 en el dibujo: por debajo de 5 el pétalo se queda en el mínimo. */
export const radio = (nota: number) => 34 + (Math.min(10, Math.max(5, nota)) - 5) / 5 * 72;
export const petalo = (r: number) => `M0 -16C${-r * .3} ${-r * .5} ${-r * .24} ${-r * .92} 0 ${-r}C${r * .24} ${-r * .92} ${r * .3} ${-r * .5} 0 -16Z`;

export interface Trozo { texto: string; que: "igual" | "fuera" | "nuevo" }
/** Palabras que se quitan y se ponen, con la subsecuencia común más larga. */
export function cambios(antes: string, despues: string): Trozo[] {
  const a = antes.split(/\s+/).filter(Boolean), b = despues.split(/\s+/).filter(Boolean), t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i]![j] = a[i] === b[j] ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const out: Trozo[] = [], pon = (texto: string, que: Trozo["que"]) => { const u = out.at(-1); if (u?.que === que) u.texto += ` ${texto}`; else out.push({ texto, que }); };
  let i = 0, j = 0;
  while (i < a.length || j < b.length) if (i < a.length && j < b.length && a[i] === b[j]) { pon(a[i]!, "igual"); i++; j++; } else if (i < a.length && (j >= b.length || t[i + 1]![j]! >= t[i]![j + 1]!)) pon(a[i++]!, "fuera"); else pon(b[j++]!, "nuevo");
  return out;
}
export const mejor = (t: Tanda): VersionAgente | undefined => t.versiones.filter((v) => pasa(v, t.flujo.minima)).sort((a, b) => b.nota! - a.nota!)[0];
/** Se empieza con la mejor en todas las partes; si nadie pasa, no hay nada elegido. */
export const montajeInicial = (t: Tanda): Record<string, string> => { const m = mejor(t); return m ? Object.fromEntries(t.partes.filter((p) => m.textos[p.id]).map((p) => [p.id, m.agente])) : {}; };
/** Solo vale entero y con partes de versiones que pasan. */
export const montajeListo = (t: Tanda, elegidas: Record<string, string>) => t.partes.length > 0 && t.partes.every((p) => t.versiones.some((v) => v.agente === elegidas[p.id] && pasa(v, t.flujo.minima) && Boolean(v.textos[p.id])));
