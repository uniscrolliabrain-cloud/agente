// MENU_GRUPOS_V1 - recuerda en este dispositivo qué grupos del menú están plegados.
const KEY = "agntia_sidebar_plegados_v1";

export function foldedGroups(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}
export function foldGroup(id: string, folded: boolean): void {
  const rest = foldedGroups().filter((other) => other !== id);
  try { localStorage.setItem(KEY, JSON.stringify(folded ? [...rest, id] : rest)); } catch { /* sin guardar dura esta visita */ }
}
