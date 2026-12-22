// VISTA_VIVA_V1 - lo que una vista servida deja hacer y cómo se pide desde el chat.
// Lista cerrada y solo de navegación: ninguna acción escribe ni concede permisos. Los efectos siguen en
// el puerto de comandos gobernados.
export interface ViewActionDefinition {
  readonly label: string;
  /** Con quién se habla; null es LAIA. */
  readonly person: "marcos" | null;
  readonly draft: (title: string, subtitle?: string) => string;
}
const ACTIONS: Readonly<Record<string, ViewActionDefinition>> = {
  "preparar-contacto": { label: "Preparar con Marcos", person: "marcos",
    draft: (title, subtitle) => `Ayúdame a preparar el primer contacto con ${title}${subtitle ? ` (${subtitle})` : ""}.` },
  "hablar-proyecto": { label: "Hablarlo con LAIA", person: null,
    draft: (title) => `Quiero avanzar con el proyecto «${title}». ¿Por dónde seguimos?` },
};
export const viewAction = (id: string): ViewActionDefinition | null => Object.hasOwn(ACTIONS, id) ? ACTIONS[id]! : null;

/** Enlaces que una fila puede ofrecer: una web o un teléfono, nada más. */
export const VIEW_LINK = /^(?:https?:\/\/[^\s]+|tel:\+?\d{5,15})$/i;

export const plainText = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const SHOW = /^(?:(?:hola|oye|vale|por favor|laia|marcos)[\s,]+)*(?:me\s+)?(?:ensen|muestr|mostr|abr[ei]|ver\b|saca|dame|lista|quiero ver|puedes (?:ensen|mostrar|abrir|sacar)|que (?:oportunidades|proyectos)|cuales son)/;
const SUBJECTS = [
  { noun: /\boportunidades\b/, viewId: "oportunidades" },
  { noun: /\bproyectos\b/, viewId: "proyectos" },
] as const;
/** "Enséñame las oportunidades de La Laguna" → qué vista abrir y con qué filtro. Ante la duda, ninguna. */
export function viewAsk(text: string): { workspaceId: string; viewId: string; filter?: string } | null {
  const raw = text.normalize("NFC").trim().replace(/^[¿¡\s]+/, "");
  if (raw.length > 160 || !SHOW.test(plainText(raw))) return null;
  const hits = SUBJECTS.filter((s) => s.noun.test(plainText(raw)));
  if (hits.length !== 1) return null;
  const tail = /(?:oportunidades|proyectos)\s+(?:que\s+(?:hay|tenemos|tengo)\s+)?(?:de|del|en)\s+([^.,;?!¿¡\n]{2,80})/i.exec(raw)?.[1]
    ?.replace(/\s+(?:por favor|que tenemos|que tengo|que hay)$/i, "").trim();
  const filter = tail && !/^(?:la empresa|mi empresa|la cartera|hoy|agntiapro)$/i.test(tail) ? tail : undefined;
  return { workspaceId: "cartera", viewId: hits[0]!.viewId, ...(filter ? { filter } : {}) };
}
