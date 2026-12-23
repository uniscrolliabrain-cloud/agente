/** Solo hechos con fecha guardada. Lo previsto está en la agenda, no aquí. */
export interface Change { id: string; view: "projects" | "documents"; kind: string; title: string; at: string; target?: string }
export function latestChanges(source: {
  projects: readonly { id: string; name: string; createdAt: string; updatedAt: string }[];
  documents: readonly { id: string; name: string; createdAt: string }[];
  leads: readonly { ref: string; name: string; acceptedAt: string }[];
}, limit = 6): Change[] {
  return [
    ...source.projects.map((p): Change => ({ id: p.id, target: p.id, view: "projects", kind: p.updatedAt === p.createdAt ? "Proyecto nuevo" : "Proyecto actualizado", title: p.name, at: p.updatedAt })),
    ...source.documents.map((d): Change => ({ id: d.id, target: d.id, view: "documents", kind: "Documento guardado", title: d.name, at: d.createdAt })),
    ...source.leads.map((l): Change => ({ id: l.ref, view: "projects", kind: "Oportunidad guardada", title: l.name, at: l.acceptedAt })),
  ].filter((c) => Number.isFinite(Date.parse(c.at))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, limit);
}
