import type { RepresentationOntology } from "@agente/domain/representation-ontology";
import { WORKSPACE_SCENARIOS } from "./scenarios";

export const DEMO_INTENT_VERBS = ["ver", "abrir", "avanzar"] as const;

const source = "ui-lab-demo";
const launcher = { family: "app", key: "demo-launcher" } as const;
const confirm = { family: "interaction", key: "demo-confirm-stage" } as const;
const intents = DEMO_INTENT_VERBS.map(verb => ({ family: "intent", key: `demo-${verb}` } as const));

export const demoWorkspaceIdentity = (nativeId: string) => ({
  family: "workspace", key: `demo-${nativeId}`,
} as const);

const workspaces = WORKSPACE_SCENARIOS.map(({ id }) => ({
  nativeId: id,
  semantic: demoWorkspaceIdentity(id),
}));

// Describes shipped UI Lab behavior. These bindings carry no runtime authority.
export const demoRepresentation: RepresentationOntology = {
  schemaVersion: "1.0",
  revision: 1,
  lexicon: {
    schemaVersion: "1.0",
    revision: 1,
    bindings: [
      { source, nativeId: "apps-launcher-v3", semantic: launcher },
      { source, nativeId: "confirm-stage", semantic: confirm },
      ...intents.map((semantic, index) => ({ source, nativeId: DEMO_INTENT_VERBS[index], semantic })),
      ...workspaces.map(binding => ({ source, ...binding })),
    ],
  },
  surfaces: [
    { identity: launcher, revision: "1", mode: "static" },
    ...workspaces.map(({ semantic }) => ({ identity: semantic, revision: "1", mode: "static" as const })),
  ],
  relations: workspaces.flatMap(({ semantic }) => [
    { from: launcher, to: semantic, kind: "contains" },
    { from: semantic, to: confirm, kind: "offers-interaction" },
    ...intents.map(to => ({ from: semantic, to, kind: "supports-intent" as const })),
  ]),
};
