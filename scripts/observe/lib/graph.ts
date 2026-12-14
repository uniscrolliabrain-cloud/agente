// OBSERVATORIO_V1 - grafo de imports del monorepo (estatico + import() dinamico con literal).
import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { read } from "./common.ts";

const IMPORT = /(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;
const EXT = ["", ".ts", ".tsx", ".mjs", ".js", "/index.ts", "/index.tsx"];

export interface ImportGraph { out: Map<string, Set<string>>; in: Map<string, Set<string>>; dynamicOnly: Set<string>; external: Map<string, number> }

function resolve(from: string, spec: string, known: Set<string>): string | null {
  if (!spec.startsWith(".")) return null;
  const base = normalize(join(dirname(from), spec.replace(/\.js$/, "")));
  for (const e of EXT) { const f = base + e; if (known.has(f)) return f; }
  const raw = normalize(join(dirname(from), spec));
  return known.has(raw) ? raw : existsSync(raw) ? raw : null;
}

export function buildGraph(files: string[]): ImportGraph {
  const known = new Set(files);
  const g: ImportGraph = { out: new Map(), in: new Map(), dynamicOnly: new Set(), external: new Map() };
  const staticIn = new Set<string>();
  for (const f of files) {
    const text = read(f);
    const outs = new Set<string>();
    for (const m of text.matchAll(IMPORT)) {
      const spec = (m[1] ?? m[2] ?? m[3])!;
      const target = resolve(f, spec, known);
      if (target) {
        outs.add(target);
        if (!m[2]) staticIn.add(target);
      } else if (!spec.startsWith(".")) {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
        g.external.set(pkg, (g.external.get(pkg) ?? 0) + 1);
      }
    }
    g.out.set(f, outs);
    for (const t of outs) { if (!g.in.has(t)) g.in.set(t, new Set()); g.in.get(t)!.add(f); }
  }
  for (const t of g.in.keys()) if (!staticIn.has(t)) g.dynamicOnly.add(t);
  return g;
}

/** Componentes fuertemente conexos de tamano > 1 (ciclos de imports), Tarjan iterativo. */
export function cycles(g: ImportGraph): string[][] {
  let index = 0;
  const idx = new Map<string, number>(), low = new Map<string, number>(), on = new Set<string>(), stack: string[] = [], out: string[][] = [];
  for (const start of g.out.keys()) {
    if (idx.has(start)) continue;
    const work: [string, string[]][] = [[start, [...(g.out.get(start) ?? [])]]];
    idx.set(start, index); low.set(start, index); index++; stack.push(start); on.add(start);
    while (work.length) {
      const [v, rest] = work[work.length - 1]!;
      const w = rest.shift();
      if (w !== undefined) {
        if (!idx.has(w)) { idx.set(w, index); low.set(w, index); index++; stack.push(w); on.add(w); work.push([w, [...(g.out.get(w) ?? [])]]); }
        else if (on.has(w)) low.set(v, Math.min(low.get(v)!, idx.get(w)!));
        continue;
      }
      work.pop();
      if (work.length) { const parent = work[work.length - 1]![0]; low.set(parent, Math.min(low.get(parent)!, low.get(v)!)); }
      if (low.get(v) === idx.get(v)) {
        const comp: string[] = [];
        let x: string;
        do { x = stack.pop()!; on.delete(x); comp.push(x); } while (x !== v);
        if (comp.length > 1) out.push(comp.sort());
      }
    }
  }
  return out.sort((a, b) => b.length - a.length);
}
