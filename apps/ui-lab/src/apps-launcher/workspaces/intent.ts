import { WORKSPACE_SCENARIOS } from "./scenarios";

const normalize = (value: string) => value.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function resolveDemoWorkspaceIntent(input: string) {
  const request = normalize(input);
  const match = /^(ver|abrir|avanzar) (.+)$/.exec(request);
  if (!match) return null;
  const [, verb, target] = match;
  const candidates = WORKSPACE_SCENARIOS.flatMap(workspace => {
    const prefix = normalize(workspace.name) + " ";
    if (!target.startsWith(prefix)) return [];
    const reference = target.slice(prefix.length);
    return workspace.records
      .filter(record => [record.title, record.subject, record.id].some(value => normalize(value) === reference))
      .map(record => ({ workspace, record, verb: verb as "ver" | "abrir" | "avanzar" }));
  });
  return candidates.length === 1 ? candidates[0] : null;
}
