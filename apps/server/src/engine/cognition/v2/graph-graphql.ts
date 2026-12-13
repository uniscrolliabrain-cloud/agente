import { buildSchema, execute, Kind, parse, validate } from "graphql";
import { z } from "zod";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { CognitiveGraphQuery } from "./graph.ts";

const schema = buildSchema(`
  type Query { neighbors(id: ID!, depth: Int! = 1): CognitiveGraph }
  type CognitiveGraph {
    nodes: [CognitiveNode!]!
    edges: [CognitiveEdge!]!
    truncated: Boolean!
  }
  type CognitiveRef { id: ID!, revision: Int!, kind: String! }
  type CognitiveNode {
    id: ID!
    revision: Int!
    kind: String!
    title: String!
    epistemic: String!
    lifecycle: String!
    createdAt: String!
  }
  type CognitiveEdge { id: ID!, from: CognitiveRef!, to: CognitiveRef!, relation: String! }
`);

const requestSchema = z.strictObject({
  query: z.string().min(1).max(4096),
  variables: z.record(z.string(), z.unknown()).nullable().optional(),
  operationName: z.string().max(100).nullable().optional(),
});
const argumentsSchema = z.strictObject({ id: z.string().min(1).max(200), depth: z.number().int().min(0).max(3) });
const invalidQuery = { status: 400 as const, body: { errors: [{ message: "Consulta GraphQL no válida" }] } };

export async function executeGraphQuery(context: ContextServingFacade, identity: CognitiveIdentity, input: unknown) {
  const request = requestSchema.safeParse(input);
  if (!request.success) return invalidQuery;
  const { query, variables, operationName } = request.data;
  let document;
  try { document = parse(query, { maxTokens: 180 }); }
  catch { return invalidQuery; }
  const [operation] = document.definitions;
  // A single root lookup, including when a client uses aliases. Fragments and
  // introspection at the root cannot introduce extra graph reads.
  if (document.definitions.length !== 1 || operation.kind !== Kind.OPERATION_DEFINITION || operation.operation !== "query") return invalidQuery;
  const [field] = operation.selectionSet.selections;
  if (operation.selectionSet.selections.length !== 1 || field.kind !== Kind.FIELD || field.name.value !== "neighbors") return invalidQuery;
  if (validate(schema, document, undefined, { maxErrors: 5 }).length) return invalidQuery;

  const result = await execute({ schema, document, variableValues: variables, operationName,
    rootValue: { neighbors: async (raw: unknown) => {
      const args = argumentsSchema.parse(raw);
      return new CognitiveGraphQuery(context).neighbors(identity, args.id, args.depth);
    } },
  });
  if (result.errors) {
    if (result.errors.some(error => error.originalError && !(error.originalError instanceof z.ZodError))) {
      return { status: 409 as const, body: { errors: [{ message: "No se pudo verificar el grafo. Reintenta la consulta." }] } };
    }
    return invalidQuery;
  }
  return { status: 200 as const, body: { data: result.data } };
}
