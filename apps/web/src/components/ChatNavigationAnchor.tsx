import type { ChatNavigationContext } from "../api/chat";
import { SPACE_LABELS } from "../lib/connected-spaces";
import { companyCategories } from "../workspaces/company-v2/company-exercises";

const METAAPPS: Record<string, string> = { company: "Mi Empresa", code: "Agntia Code", observability: "Observabilidad" };
function describe(c: ChatNavigationContext): string {
  const category = companyCategories.find(item => item.id === c.sectionId);
  return [METAAPPS[c.surfaceId] ?? SPACE_LABELS[c.surfaceId as keyof typeof SPACE_LABELS], category?.label,
    category?.exercises.find(item => item.id === c.exerciseId)?.title].filter(Boolean).join(" · ");
}
/** Qué pantalla acompaña a la próxima pregunta. El servidor decide después qué se puede leer. */
export default function ChatNavigationAnchor({ current }: { current?: ChatNavigationContext }) {
  const label = current && current.surfaceId !== "chat" ? describe(current) : "";
  if (!label) return null;
  return <p aria-label="Contexto de navegación" style={{ margin: 0, padding: "6px 12px", fontSize: "0.75rem", opacity: 0.75, overflowWrap: "anywhere" }}>Laia tiene en cuenta: {label}</p>;
}
