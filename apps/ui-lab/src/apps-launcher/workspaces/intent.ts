import { DEMO_INTENT_VERBS } from "./representation";
import { WORKSPACE_SCENARIOS } from "./scenarios";

const normalize = (value: string) => value.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function resolveDemoWorkspaceIntent(input: string) {
  const request = normalize(input);
  const verb = DEMO_INTENT_VERBS.find(candidate => request.startsWith(candidate + " "));
  if (!verb) return null;
  const target = request.slice(verb.length + 1);
  const candidates = WORKSPACE_SCENARIOS.flatMap(workspace => {
    const prefix = normalize(workspace.name) + " ";
    if (!target.startsWith(prefix)) return [];
    const reference = target.slice(prefix.length);
    return workspace.records
      .filter(record => [record.title, record.subject, record.id].some(value => normalize(value) === reference))
      .map(record => ({ workspace, record, verb }));
  });
  return candidates.length === 1 ? candidates[0] : null;
}
