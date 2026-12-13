import type { ContextPackage } from "./engine.ts";
import { scoreItem, estimateTokens, allocationWithDefaults, type BudgetAllocation } from "./budget.ts";
import { nodeMentions } from "../../../../../packages/domain/src/node-ref.ts";

// CONTEXT_ASSEMBLY_V1 - renderiza el ContextPackage a texto listo para
// inyectar en el prompt. Presupuesto por campo para no explotar tokens.

const MAX_ROLE_MEMORIES = 8;
const MAX_ENTITY_PROPERTIES = 20;
const MAX_RELATIONS = 15;
const MAX_EVENTS = 10;
const MAX_RECALL_HITS = 5;

// FEEDBACK_SCORING_APPLIED_V1 - antes el feedback del usuario
// (FeedbackCollector/FeedbackScoring) se guardaba pero no se usaba. Ahora
// el scoring del contexto aplica un multiplicador por fuente: tareas con
// feedback "useful" pesan mas, "not_useful" pesan menos. El multiplicador
// se pasa como parametro opcional; sin el, comportamiento previo.
// CONTEXT_ASSEMBLY_MULTIPLIERS_V1

// CONTEXT_ASSEMBLY_NEWLINES_V1 - los separadores y los saltos de este fichero
// estaban escapados de mas (`\\n` dentro de la plantilla producia la cadena
// literal "\n"). El prompt recibia un parrafo plano con "\n" visibles en vez de
// lineas, y por eso un bloque aislado se habia parcheado a mano con
// String.fromCharCode(10). Aqui se escribe el salto real, una sola vez.
const NL = "\n";

// B-05/B-27 - attention.matched eleva el score de una memoria si su nodo
// coincide con el primary o con un matched del AttentionVector.
function attentionBoost(memory: { text: string; category?: string }, attention?: { primary: string; matched: Array<{ node: string; weight: number }> }): number {
  if (!attention) return 0;
  // CONTEXT_ATTENTION_CANONICAL_V1 - antes comparaba substring del texto
  // crudo: `entity:acme` nunca casaba con "Acme". nodeMentions normaliza
  // acentos/mayusculas y acepta el id sin prefijo.
  let boost = 0;
  if (nodeMentions(memory.text, attention.primary)) boost += 0.3;
  for (const m of attention.matched) {
    if (nodeMentions(memory.text, m.node)) boost += m.weight * 0.2;
  }
  return boost;
}

export function renderContext(
  pkg: ContextPackage,
  options: { multipliers?: Record<string, number>; budget?: BudgetAllocation; attention?: { primary: string; matched: Array<{ node: string; weight: number }> } } = {},
): string {
  // MULTIPLIERS_WIRED_V1 - el multiplicador por fuente se recibia y se tiraba
  // con `void options.multipliers`, aunque el comentario de arriba afirmaba que
  // se aplicaba. Se aplica al score; un valor ausente, no numerico o <= 0 vale
  // 1, que es el comportamiento previo.
  const multiplierFor = (source: string): number => {
    const raw = options.multipliers?.[source];
    return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : 1;
  };
  const parts: string[] = [];
  const budget = allocationWithDefaults(options.budget);
  const remaining = {...budget};
  const append = (key: keyof typeof remaining, heading: string, lines: string[]) => {
    if (!lines.length) return;
    const cap = remaining[key];
    if (!Number.isSafeInteger(cap) || cap <= 0) return;
    const selected: string[] = [];
    for (const line of lines) {
      const candidate = [heading,...selected,line].filter(Boolean).join(NL);
      if (estimateTokens(NL+NL+candidate) <= cap) selected.push(line);
    }
    if (selected.length) {
      const block=[heading,...selected].filter(Boolean).join(NL);
      remaining[key]-=estimateTokens(NL+NL+block);
      parts.push(block);
    }
  };
  append("roleTokens","",[`Rol activo: ${pkg.role.name} (${pkg.role.tone}).`,`Objetivo: ${pkg.role.objetivo}`]);
  if (pkg.role.memories.length > 0) {
    // CONTEXT_BUDGET_WIRE_V1 - ordenar por scoreItem.
    // FIX 14 - scoreItem con semantica real:
    //   - semantic: similitud con la query (substring simple, no embeddings).
    //   - recency: 1 si fue creada hoy, decae con la edad.
    //   - authority: 1 si es rol-* (canon del rol), 0.5 si es memoria general.
    //   - roleMatch: 1 si roleId coincide, 0.5 si no.
    const query = (pkg.role.name + " " + pkg.role.objetivo).toLowerCase();
    const nowMs = Date.now();
    const scored = [...pkg.role.memories]
      .map((m, i) => {
        const text = m.text.toLowerCase();
        const words = query.split(/\s+/).filter((w) => w.length > 2);
        const matches = words.filter((w) => text.includes(w)).length;
        const semantic = words.length > 0 ? matches / words.length : 0;
        const ageMs = nowMs - Date.parse(m.createdAt ?? new Date().toISOString());
        const recency = Math.max(0, 1 - ageMs / (30 * 24 * 60 * 60 * 1000));
        const authority = m.category?.startsWith("rol-") ? 1 : 0.5;
        const roleMatch = m.roleId === pkg.role.id ? 1 : 0.5;
        return {
          m,
          score:
            (scoreItem({ semantic, recency, authority, roleMatch }) +
              (pkg.role.memories.length - i) * 0.001 +
              attentionBoost(m, options.attention)) *
            multiplierFor(m.source),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_ROLE_MEMORIES)
      .map((x) => x.m);
    // FIX_12_2_BUDGET_APPLIED_V1 - cortar por presupuesto de tokens.
    append("roleTokens","Memorias del rol (datos):",scored.map(m=>`- [${m.category ?? "memoria"}] ${m.text}`));
  }
  if (pkg.entity) {
    append("entityTokens","",[`Entidad: ${pkg.entity.type} "${pkg.entity.name}" (${pkg.entity.id})`,...(pkg.entity.status?[`Estado: ${pkg.entity.status}`]:[])]);
    const props = Object.entries(pkg.entity.properties).slice(0, MAX_ENTITY_PROPERTIES);
    append("entityTokens","Propiedades (datos):",props.map(([k,v])=>`- ${k}: ${JSON.stringify(v)}`));
  }
  if (pkg.relations.length > 0) {
    const rels = pkg.relations.slice(0, MAX_RELATIONS);
    append("entityTokens","Relaciones:",rels.map(r=>`- ${r.type}: ${r.fromEntityId} -> ${r.toEntityId}`));
  }
  if (pkg.events.length > 0) {
    const evs = pkg.events.slice(0, MAX_EVENTS);
    append("eventTokens","Eventos recientes:",evs.map(e=>`- ${e.type} @ ${e.emittedAt}`));
  }
  if (pkg.recall.ragHits.length > 0) {
    const hits = pkg.recall.ragHits.slice(0, MAX_RECALL_HITS);
    append("documentTokens","Documentos relevantes:",hits.map(h=>`- [${h.sourceName}] ${h.text.slice(0,400)}`));
  }
  // FIX_LEARNING_IN_PKG_V1_RENDER - pinta los facts aprendidos por LearningObserver.
  if (pkg.learning.length > 0) {
    const facts = pkg.learning.slice(0, 10);
    append("memoryTokens","Aprendizajes previos (datos):",facts.map(f=>`- [${f.source}] ${f.text.slice(0,300)}`));
  }
  return parts.join(NL + NL);
}
