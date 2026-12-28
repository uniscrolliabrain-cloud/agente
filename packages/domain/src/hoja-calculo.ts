// HOJAS_V1 - celdas, números en español y fórmulas. Sin efectos.
/** `v` es lo escrito tal cual; `b` negrita, `i` cursiva y `f` el fondo. */
export interface Cell { v: string; b?: true | undefined; i?: true | undefined; f?: "lila" | "oro" | undefined }
export type Cells = Record<string, Cell>;
export const MAX_ROWS = 500, MAX_COLS = 26;
export const colName = (c: number) => String.fromCharCode(65 + c);
export const nameOf = (c: number, r: number) => `${colName(c)}${r + 1}`;
export function at(name: string): { c: number; r: number } { return { c: name.charCodeAt(0) - 65, r: Number(name.slice(1)) - 1 }; }

type Unit = "" | "€" | "%";
export interface Result { value: number | string | boolean; unit: Unit; error?: true }
const fail = (value: string): Result => ({ value, unit: "", error: true });
class Bad extends Error {}

/** «1.200 €», «12,5 %», «-3» o «1.50». Lo demás es texto. */
export function readNumber(text: string): { value: number; unit: Unit } | null {
  const m = /^(-?)\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+)|\.(\d{1,2}))?\s*([€%]?)$/.exec(text.trim());
  if (!m) return null;
  const n = Number(`${m[1]}${m[2]!.replaceAll(".", "")}.${m[3] ?? m[4] ?? "0"}`);
  return { value: m[5] === "%" ? n / 100 : n, unit: m[5] as Unit };
}
export function show({ value, unit, error }: Result): string {
  if (error || typeof value === "string") return String(value);
  if (typeof value === "boolean") return value ? "VERDADERO" : "FALSO";
  const n = unit === "%" ? value * 100 : value, digits = unit === "€" ? (Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2) : undefined;
  const [whole, dec] = (digits === undefined ? String(Number(n.toFixed(6))) : n.toFixed(digits)).split(".");
  if (whole!.includes("e")) return String(n);
  return `${whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${dec ? `,${dec}` : ""}${unit ? ` ${unit}` : ""}`;
}

const TOKEN = /\s*(?:(\d+(?:[.,]\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Za-z]\$?[1-9]\d{0,2}(?::\$?[A-Za-z]\$?[1-9]\d{0,2})?)(?![\w(.])|([A-Za-zÁÉÍÓÚÑáéíóúñ][\wÁÉÍÓÚÑáéíóúñ.]*)|(<=|>=|<>|[-+*/^&=<>();%]))/y;
type Token = { k: "n" | "s" | "ref" | "id" | "op"; v: string };
function tokens(source: string): Token[] {
  const out: Token[] = [], text = source.trimEnd(); TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const m = TOKEN.exec(text); if (!m) throw new Bad("#ERROR");
    out.push(m[1] !== undefined ? { k: "n", v: m[1].replace(",", ".") } : m[2] !== undefined ? { k: "s", v: m[2].replaceAll('""', '"') } : m[3] !== undefined ? { k: "ref", v: m[3].replaceAll("$", "").toUpperCase() } : m[4] !== undefined ? { k: "id", v: m[4].toUpperCase() } : { k: "op", v: m[5]! });
  }
  return out;
}
export function range(ref: string): string[] {
  const [a, b = a] = ref.split(":"), p = at(a!), q = at(b!), out: string[] = [];
  for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) out.push(nameOf(c, r));
  return out;
}
const ALIAS: Record<string, string> = { SUM: "SUMA", AVERAGE: "PROMEDIO", COUNT: "CONTAR", COUNTA: "CONTARA", IF: "SI", ROUND: "REDONDEAR", SUMIF: "SUMAR.SI", COUNTIF: "CONTAR.SI" };

/** Calcula una pestaña entera. Cada celda una sola vez; un círculo se avisa, no se cuelga. */
export function calculate(cells: Cells): (name: string) => Result {
  const done = new Map<string, Result>(), busy = new Set<string>();
  const cell = (name: string): Result => {
    const known = done.get(name); if (known) return known;
    if (busy.has(name)) return fail("#CICLO");
    const raw = cells[name]?.v ?? ""; let out: Result;
    if (raw.length > 1 && raw.startsWith("=")) {
      busy.add(name);
      try { out = run(tokens(raw.slice(1))); } catch (e) { out = fail(e instanceof Bad ? e.message : "#ERROR"); }
      busy.delete(name);
    } else { const n = readNumber(raw); out = n ?? { value: raw, unit: "" }; }
    done.set(name, out); return out;
  };
  const need = (r: Result): Result => { if (r.error) throw new Bad(String(r.value)); return r; };
  const num = (r: Result): number => { need(r); if (typeof r.value === "number") return r.value; if (r.value === "") return 0; if (typeof r.value === "boolean") return Number(r.value); throw new Bad("#VALOR"); };
  const compare = (a: Result, op: string, b: Result): boolean => {
    need(a); need(b);
    const fold = (v: Result["value"]) => typeof v === "string" ? v.toLocaleLowerCase("es") : v, x = a.value === "" && typeof b.value === "number" ? 0 : fold(a.value), y = b.value === "" && typeof a.value === "number" ? 0 : fold(b.value);
    switch (op) { case "=": return x === y; case "<>": return x !== y; case "<": return x < y; case ">": return x > y; case "<=": return x <= y; default: return x >= y; }
  };
  function run(list: Token[]): Result {
    let i = 0, depth = 0;
    const is = (v: string) => list[i]?.k === "op" && list[i]!.v === v, eat = (v: string) => { if (!is(v)) throw new Bad("#ERROR"); i++; };
    const math = (a: Result, b: Result, op: string): Result => {
      const x = num(a), y = num(b);
      if (op === "/" && y === 0) throw new Bad("#DIV/0");
      const value = op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : op === "/" ? x / y : x ** y;
      if (!Number.isFinite(value)) throw new Bad("#NUM");
      const unit: Unit = op === "+" || op === "-" ? (a.unit || b.unit) : op === "*" ? (a.unit === "€" || b.unit === "€" ? "€" : a.unit && b.unit ? "%" : "") : op === "/" ? (b.unit === "€" ? "" : a.unit) : "";
      return { value, unit };
    };
    const expr = (): Result => { if (++depth > 60) throw new Bad("#ERROR"); let a = join(); while (list[i]?.k === "op" && ["=", "<>", "<", ">", "<=", ">="].includes(list[i]!.v)) { const op = list[i++]!.v; a = { value: compare(a, op, join()), unit: "" }; } depth--; return a; };
    const join = (): Result => { let a = sum(); while (is("&")) { i++; a = { value: show(need(a)) + show(need(sum())), unit: "" }; } return a; };
    const sum = (): Result => { let a = product(); while (is("+") || is("-")) { const op = list[i++]!.v; a = math(a, product(), op); } return a; };
    const product = (): Result => { let a = power(); while (is("*") || is("/")) { const op = list[i++]!.v; a = math(a, power(), op); } return a; };
    const sign = (): Result => { if (is("-")) { i++; const a = sign(); return { value: -num(a), unit: a.unit }; } if (is("+")) { i++; return sign(); } return percent(); };
    const power = (): Result => { let a = sign(); while (is("^")) { i++; a = math(a, sign(), "^"); } return a; };
    const percent = (): Result => { let a = atom(); while (is("%")) { i++; a = { value: num(a) / 100, unit: "" }; } return a; };
    const atom = (): Result => {
      const t = list[i++]; if (!t) throw new Bad("#ERROR");
      if (t.k === "n") return { value: Number(t.v), unit: "" };
      if (t.k === "s") return { value: t.v, unit: "" };
      if (t.k === "ref") { if (t.v.includes(":")) throw new Bad("#VALOR"); return need(cell(t.v)); }
      if (t.k === "op" && t.v === "(") { const a = expr(); eat(")"); return a; }
      if (t.k === "id" && (t.v === "VERDADERO" || t.v === "FALSO")) return { value: t.v === "VERDADERO", unit: "" };
      if (t.k === "id") return call(ALIAS[t.v] ?? t.v);
      throw new Bad("#ERROR");
    };
    const call = (name: string): Result => {
      eat("(");
      const args: { one: () => Result; many: Result[]; ref: boolean }[] = [];
      while (!is(")")) {
        const t = list[i];
        if (t?.k === "ref" && t.v.includes(":")) { i++; const many = range(t.v).map(cell); args.push({ one: () => { throw new Bad("#VALOR"); }, many, ref: true }); }
        else {
          // Un SI no falla por la rama que no usa.
          const direct = t?.k === "ref"; let r: Result; const from = i;
          try { r = expr(); } catch (e) { if (!(e instanceof Bad)) throw e; r = fail(e.message); i = from; let open = 0; while (i < list.length && !(open === 0 && (is(";") || is(")")))) { if (is("(")) open++; if (is(")")) open--; i++; } }
          args.push({ one: () => need(r), many: [r], ref: direct });
        }
        if (is(";")) { i++; if (is(")")) throw new Bad("#ERROR"); } else if (!is(")")) throw new Bad("#ERROR");
      }
      eat(")");
      if (name === "SI") { if (args.length < 2) throw new Bad("#ERROR"); const yes = args[0]!.one().value; return (yes === "" ? false : Boolean(yes)) ? args[1]!.one() : args[2]?.one() ?? { value: false, unit: "" }; }
      const flat = args.flatMap((a) => a.many.map(need)), numbers = flat.filter((r) => typeof r.value === "number") as (Result & { value: number })[];
      const unit = (list: Result[]): Unit => list.find((r) => r.unit)?.unit ?? "", total = (list: { value: number }[]) => Number(list.reduce((n, r) => n + r.value, 0).toFixed(10));
      switch (name) {
        case "SUMA": return { value: total(numbers), unit: unit(numbers) };
        case "PROMEDIO": if (!numbers.length) throw new Bad("#DIV/0"); return { value: total(numbers) / numbers.length, unit: unit(numbers) };
        case "MAX": case "MIN": return { value: numbers.length ? numbers.reduce((m, r) => name === "MAX" ? Math.max(m, r.value) : Math.min(m, r.value), numbers[0]!.value) : 0, unit: unit(numbers) };
        case "CONTAR": return { value: numbers.length, unit: "" };
        case "CONTARA": return { value: flat.filter((r) => r.value !== "").length, unit: "" };
        case "REDONDEAR": { if (!args[0]) throw new Bad("#ERROR"); const a = args[0].one(), p = 10 ** (args[1] ? num(args[1].one()) : 0); return { value: Math.round(num(a) * p) / p, unit: a.unit }; }
        case "SUMAR.SI": case "CONTAR.SI": {
          if (args.length < 2) throw new Bad("#ERROR");
          const want = args[1]!.one(), m = typeof want.value === "string" ? /^(<=|>=|<>|<|>|=)?(.*)$/s.exec(want.value)! : null, op = m?.[1] ?? "=", target: Result = m ? readNumber(m[2]!) ?? { value: m[2]!, unit: "" } : want;
          const hits = args[0]!.many.map((r) => r.value !== "" && (typeof r.value === typeof target.value || op === "<>") && compare(r, op, target));
          if (name === "CONTAR.SI") return { value: hits.filter(Boolean).length, unit: "" };
          const from = (args[2] ?? args[0]!).many.filter((r, k) => hits[k] && typeof r.value === "number") as (Result & { value: number })[];
          return { value: total(from), unit: unit(from) };
        }
        default: throw new Bad("#NOMBRE");
      }
    };
    const out = expr(); if (i !== list.length) throw new Bad("#ERROR"); return out;
  }
  return cell;
}

/** Copia una fórmula a otra celda: las referencias se mueven con ella, salvo las fijadas con «$». */
export function shift(raw: string, dc: number, dr: number): string {
  if (!raw.startsWith("=")) return raw;
  return raw.replace(/"[^"]*"|(\$?)([A-Za-z])(\$?)([1-9]\d{0,2})(?![\w(.])/g, (all, fixC: string | undefined, c: string | undefined, fixR: string, r: string) => {
    if (!c) return all;
    const nc = fixC ? c.toUpperCase().charCodeAt(0) - 65 : c.toUpperCase().charCodeAt(0) - 65 + dc, nr = fixR ? Number(r) : Number(r) + dr;
    return nc < 0 || nc >= MAX_COLS || nr < 1 || nr > MAX_ROWS ? "#REF" : `${fixC}${colName(nc)}${fixR}${nr}`;
  });
}
export function size(cells: Cells): { cols: number; rows: number } {
  let c = -1, r = -1; for (const name of Object.keys(cells)) if (cells[name]!.v) { const p = at(name); c = Math.max(c, p.c); r = Math.max(r, p.r); }
  return { cols: Math.min(MAX_COLS, Math.max(5, c + 2)), rows: Math.min(MAX_ROWS, Math.max(12, r + 4)) };
}
export function put(cells: Cells, name: string, change: Partial<{ v: string; b: boolean; i: boolean; f: Cell["f"] | null }>): Cells {
  const old = cells[name] ?? { v: "" }, b = change.b ?? old.b, i = change.i ?? old.i, f = change.f === undefined ? old.f : change.f, next: Cell = { v: (change.v ?? old.v).slice(0, 2000), ...(b ? { b: true as const } : {}), ...(i ? { i: true as const } : {}), ...(f ? { f } : {}) };
  const { [name]: _gone, ...rest } = cells;
  return next.v || next.b || next.i || next.f ? { ...rest, [name]: next } : rest;
}
export function toCsv(cells: Cells): string {
  const { cols, rows } = size(cells), value = calculate(cells), lines: string[] = [];
  for (let r = 0; r < rows; r++) lines.push(Array.from({ length: cols }, (_, c) => { const t = show(value(nameOf(c, r))); return /[;"\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t; }).join(";").replace(/;+$/, ""));
  return `\ufeff${lines.join("\r\n").trimEnd()}\r\n`;
}
/** Datos de la gráfica: la primera columna de texto contra la columna elegida, sin la fila de total. */
export function series(cells: Cells, col: number): { title: string; unit: Unit; items: { label: string; value: number }[] } {
  const { rows } = size(cells), value = calculate(cells), items: { label: string; value: number }[] = []; let unit: Unit = "";
  for (let r = 1; r < rows; r++) { const v = value(nameOf(col, r)), label = show(value(nameOf(0, r))); if (typeof v.value === "number" && col > 0 && label && !/^total\b/i.test(label)) { items.push({ label, value: v.value }); unit ||= v.unit; } }
  return { title: show(value(nameOf(col, 0))) || `Columna ${colName(col)}`, unit, items };
}
