import { z } from "zod";
import { createHash } from "node:crypto";
const poles = ["explore", "apply", "generate", "verify", "expand", "protect"] as const;
const triggers = [
  "axiom",
  "contradiction",
  "complex_decision",
  "recurrence",
  "vague_concept",
  "goal_mismatch",
  "causal_claim",
  "decision_uncertainty",
  "checkpoint",
  "topic_transition",
  "goal_constraints",
  "review",
  "correction",
  "evaluation",
  "six_frame_review",
] as const;
export const skillSchema = z.strictObject({
  id: z.string().regex(/^[a-z_]{1,40}$/),
  version: z.literal("1.0.0"),
  triggers: z.array(z.enum(triggers)).min(1).max(triggers.length),
  weights: z.partialRecord(z.enum(poles), z.number().min(0).max(1)),
  cost: z.number().int().positive().max(100),
  output: z.literal("longitudinal_delta_v1"),
  stop: z.string().min(1).max(300),
});
type ParsedSkill = z.infer<typeof skillSchema>;
export type CognitiveSkill = Readonly<
  Omit<ParsedSkill, "triggers" | "weights"> & {
    triggers: readonly ParsedSkill["triggers"][number][];
    weights: Readonly<ParsedSkill["weights"]>;
  }
>;
const catalogSchema = z
  .array(skillSchema)
  .max(64)
  .refine((skills) => new Set(skills.map((s) => s.id)).size === skills.length, "duplicate skill IDs");
const signalSchema = z.strictObject({
  triggers: z.array(z.enum(triggers)).max(triggers.length),
  poles: z.record(z.enum(poles), z.number().min(0).max(1).nullable()),
  remaining: z.number().int().nonnegative().max(100),
});
const entries: Array<[string, CognitiveSkill["triggers"], string]> = [
  ["first_principles", ["axiom", "contradiction"], "All premises anchored or explicitly unknown"],
  ["perspectives", ["complex_decision"], "At most three distinct perspectives"],
  ["abstraction", ["recurrence"], "No generalization without multiple evidenced examples"],
  ["concretization", ["vague_concept"], "One testable example"],
  ["contradiction", ["contradiction"], "Preserve both exact refs without resolving automatically"],
  ["drift", ["goal_mismatch"], "Stop without a material mismatch"],
  ["causal", ["causal_claim"], "List evidence gaps without causal certainty"],
  ["counterfactual", ["decision_uncertainty"], "Bound changed assumptions and alternatives"],
  ["synthesis", ["checkpoint", "topic_transition"], "Only source-backed deltas"],
  ["strategy", ["goal_constraints"], "Conceptual options without dispatch"],
  ["meta_review", ["review"], "Evidence coverage without private reasoning persistence"],
  ["feedback", ["correction", "evaluation"], "Candidate revision without policy mutation"],
  ["six_frame", ["six_frame_review"], "One bounded informational composite without dispatch"],
];
// Empty weights deliberately avoid uncalibrated chromatic tuning.
export const cognitiveSkillCatalog: readonly CognitiveSkill[] = Object.freeze(
  catalogSchema
    .parse(
      entries.map(([id, triggers, stop]) => ({
        id,
        triggers,
        stop,
        version: "1.0.0",
        weights: {},
        cost: 1,
        output: "longitudinal_delta_v1",
      })),
    )
    .map((skill) =>
      Object.freeze({ ...skill, triggers: Object.freeze(skill.triggers), weights: Object.freeze(skill.weights) }),
    ),
);
export const cognitiveSkillCatalogDigest = createHash("sha256")
  .update(JSON.stringify(cognitiveSkillCatalog))
  .digest("hex");

/** Pure proposal selection. Caller must derive triggers from authorized journal data. */
export function selectSkills(
  catalog: readonly CognitiveSkill[],
  input: z.input<typeof signalSchema>,
): CognitiveSkill[] {
  const skills = catalogSchema.parse(catalog);
  const signal = signalSchema.parse(input);
  const active = new Set(signal.triggers);
  const priority = (skill: CognitiveSkill) =>
    active.has("correction") && skill.id === "feedback"
      ? 2
      : active.has("contradiction") && skill.id === "contradiction"
        ? 1
        : 0;
  const mandatory = active.has("correction") ? "feedback" : active.has("contradiction") ? "contradiction" : undefined;
  const candidates = skills.filter(
    (skill) => skill.cost <= signal.remaining && skill.triggers.some((trigger) => active.has(trigger)),
  );
  // A missing or unaffordable correction handler must not launch a lower-priority analysis.
  if (mandatory && !candidates.some((skill) => skill.id === mandatory)) return [];
  const score = (skill: CognitiveSkill) => {
    let sum = 0,
      known = 0;
    for (const pole of poles) {
      const weight = skill.weights[pole] ?? 0,
        value = signal.poles[pole];
      if (value !== null) {
        sum += weight * value;
        known += weight;
      }
    }
    return known ? sum / known : 0;
  };
  return candidates
    .sort((a, b) => priority(b) - priority(a) || score(b) - score(a) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, 1);
}

const skillGuidance:Readonly<Record<string,string>>=Object.freeze({
  "first_principles": "Distingue premisas explícitas, supuestos y desconocidos. Identifica qué conclusión depende de cada premisa; no introduzcas axiomas nuevos.",
  "perspectives": "Contrasta hasta tres perspectivas pertinentes, sus intereses y restricciones. Identifica coincidencias y desacuerdos sin atribuir intenciones.",
  "abstraction": "Compara ejemplos autorizados, separa propiedades comunes y excepciones. Si solo existe un ejemplo, deja la generalización como hipótesis.",
  "concretization": "Traduce el concepto a un ejemplo observable con condición inicial, acción hipotética y criterio de comprobación.",
  "contradiction": "Expón las afirmaciones incompatibles, condiciones y evidencia disponible. No elijas una como verdadera sin comprobación.",
  "drift": "Compara objetivo declarado y estado observado. Explica discrepancia material o ausencia de evidencia; no cambies el objetivo.",
  "causal": "Separa asociación de causalidad, identifica mecanismo hipotético, alternativas y evidencia faltante.",
  "counterfactual": "Cambia una premisa a la vez, conserva las demás y describe alternativas condicionadas sin afirmar predicción.",
  "synthesis": "Integra solo elementos respaldados por la fuente; preserva incertidumbres y discrepancias pendientes.",
  "strategy": "Formula opciones conceptuales según objetivos, restricciones, riesgos y criterios de decisión. No despaches acciones.",
  "meta_review": "Evalúa cobertura de evidencia, incertidumbre y limitaciones de la respuesta, sin almacenar razonamiento interno.",
  "feedback": "Identifica la corrección explícita, qué afirmación revisa y la evidencia faltante. No modifiques política ni anclas automáticamente.",
  "six_frame": "Examina evidencia, incertidumbre, alternativas, riesgos, oportunidad y siguiente comprobación en seis apartados breves."
});
/** Server-owned procedural instruction, not a model-selected action. */
export function journalSkillGuidance(skill:CognitiveSkill):string{
 const canonical=cognitiveSkillCatalog.find(s=>s.id===skill.id&&s.version===skill.version);
 if(!canonical||JSON.stringify(canonical)!==JSON.stringify(skill))throw Error("COGNITIVE_SKILL_BINDING_INVALID");
 const procedure=skillGuidance[canonical.id];
 if(!procedure)throw Error("COGNITIVE_SKILL_GUIDANCE_MISSING");
 return procedure;
}
/** Conservative lexical candidates from authorized journal text; not facts or permissions.
 * No model-provided trigger, invented chromatic weight or additional inference call.
 */
export function selectJournalSkill(text: string): CognitiveSkill | undefined {
  const rules: readonly [ParsedSkill["triggers"][number], RegExp][] = [
    ["axiom", /primeros principios|first principles|premisas|axiomas/iu],
    ["contradiction", /contradicci[oó]n|contradice|incompatible|contradict|no (?:me )?cuadra|no encaja|dijiste .{0,60}\bpero\b/iu],
    ["complex_decision", /perspectivas|alternativas|decisi[oó]n compleja|trade.off|no s[eé] si .{1,80}\bo\b|dudo entre|pros y contras/iu],
    ["recurrence", /patr[oó]n|recurrente|se repite|recurrence|otra vez (?:lo mismo|igual)|siempre (?:pasa|me pasa|nos pasa)|cada (?:mes|semana) (?:pasa|igual)/iu],
    ["vague_concept", /concretar|ejemplo concreto|vago|concretize/iu],
    ["goal_mismatch", /desviaci[oó]n|desalineado|goal mismatch|no vamos a llegar|nos estamos (?:yendo|alejando)|vamos (?:mal|tarde|retrasados)/iu],
    ["causal_claim", /\bcausas?\b|causal|por qu[eé] (?:ocurre|pasa|ha pasado|bajan?|suben?|perdemos|se van)|se debe a/iu],
    ["decision_uncertainty", /qu[eé] pasar[ií]a si|contrafactual|what if|y si (?:subimos|bajamos|dejamos|cambiamos|contratamos|quitamos)/iu],
    ["checkpoint", /s[ií]ntesis|recapitula|checkpoint|\bresum(?:e|en|ir|iendo)\b|en qu[eé] (?:quedamos|hemos quedado)|rep[aá]salo/iu],
    ["topic_transition", /cambio de tema|nuevo tema|topic transition/iu],
    ["goal_constraints", /estrategia|restricciones|strategy|c[oó]mo (?:podemos )?(?:crecemos|crecer|vender m[aá]s|llegar a)|objetivo .{0,40}(?:trimestre|mes|a[nñ]o)/iu],
    ["review", /revisi[oó]n|metacognici[oó]n|review/iu],
    ["correction", /corrige|correcci[oó]n|rectific|correction|al final\b|\bya no\b|en realidad|me equivoqu[eé]|me he equivocado|no (?:es|son|era|eran) .{1,60}\b(?:sino|es|son)\b|(?:lo|la|los|las) dejamos en|ahora (?:es|son|ser[aá]n?|cuesta|vale|cobra)|hemos cambiado|mejor (?:lo|la) (?:dejamos|ponemos)|cambia(?:mos)? de (?:idea|plan)/iu],
    ["evaluation", /eval[uú]a|feedback|evaluation/iu],
    ["six_frame_review", /seis marcos|six.frame/iu],
  ];
  const active = rules.filter(([, pattern]) => pattern.test(text)).map(([trigger]) => trigger);
  return selectSkills(cognitiveSkillCatalog, { triggers: active, remaining: 1,
    poles: { explore:null,apply:null,generate:null,verify:null,expand:null,protect:null } })[0];
}
