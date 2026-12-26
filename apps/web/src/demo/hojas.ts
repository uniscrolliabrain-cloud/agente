// HOJAS_V1 - hoja de ejemplo, solo en memoria. En una empresa real no aparece.
import type { Cell, Sheet, SheetInfo } from "../api/hojas";

const uuid = () => crypto.randomUUID();
function seed(): Sheet {
  const rows = [["Clínica Dental Ruiz", "Web corporativa", "Completado", "1.200 €"], ["Taller Hermanos Gil", "Gestión de redes", "En curso", "850 €"], ["Inmobiliaria Soler", "Automatización IA", "Pendiente", "2.400 €"], ["Café Central", "Branding + menú", "En curso", "620 €"],
    ["Fisioterapia Vida", "Campaña ads", "Completado", "980 €"], ["Viajes Marazul", "Chatbot WhatsApp", "Pendiente", "1.750 €"], ["Bufete Ortega", "Landing page", "Completado", "1.100 €"], ["Óptica Lumen", "SEO mensual", "En curso", "450 €"]];
  const cells: Record<string, Cell> = {}, put = (r: number, values: string[], b = false) => values.forEach((v, c) => { if (v) cells[`${"ABCD"[c]}${r}`] = { v, ...(b ? { b: true as const } : {}) }; });
  put(1, ["Cliente", "Servicio", "Estado", "Importe"], true); rows.forEach((row, i) => put(i + 2, row)); put(10, ["Total", "", "", "=SUMA(D2:D9)"], true);
  return { id: uuid(), title: "Presupuesto enero", shared: false, mine: true, version: 1, updatedAt: new Date().toISOString(), tabs: [{ id: uuid(), name: "Enero", cells }, { id: uuid(), name: "Febrero", cells: {} }, { id: uuid(), name: "Resumen", cells: {} }] };
}
let sheets: Sheet[] | null = null;
export function demoSheets(method: string, path: string, body: Record<string, unknown>): unknown {
  sheets ??= [seed()];
  const id = path.split("/")[3];
  if (!id) {
    if (method === "GET") return { items: sheets.map(({ tabs: _t, version: _v, ...info }): SheetInfo => info) };
    const made = { ...body, shared: false, mine: true, version: 1, updatedAt: new Date().toISOString() } as unknown as Sheet; sheets = [made, ...sheets]; return made;
  }
  const s = sheets.find((x) => x.id === id); if (!s) throw new Error("Esa hoja ya no está");
  if (method === "GET") return s;
  if (method === "DELETE") { sheets = sheets.filter((x) => x !== s); return { ok: true }; }
  return Object.assign(s, body, { version: s.version + 1, updatedAt: new Date().toISOString() });
}
