import assert from "node:assert/strict";
import { test } from "node:test";
import { engineModel, ETHICAL_HANDS, ETHICAL_MODEL, Expert, type EthicalRun } from "./ethical-hacker.ts";
import { codeModelCatalog, codexEnvironment, codexEthicalArguments, modelSees } from "./providers.ts";

const run = (): EthicalRun => ({ asks: 0, revoked: false, signal: new AbortController() });
const call = (pregunta: unknown) => ({ id: 1, method: "tools/call", params: { name: "preguntar", arguments: { pregunta } } });
const answers = (status: number, body: unknown) => (async () => Response.json(body, { status })) as unknown as typeof fetch;

test("solo aparece con su llave y trabaja con un modelo que si usa herramientas y ve fotos", () => {
  const shown = (env: NodeJS.ProcessEnv) => codeModelCatalog(env, [ETHICAL_MODEL]).find((m) => m.id === ETHICAL_MODEL)!.configured;
  assert.equal(shown({ AGNTIA_CODE: "x" }), false); assert.equal(shown({ AGNTIA_CODE: "x", DEEPSEEK_CIBERSAFE: "y" }), true);
  assert.equal(engineModel(ETHICAL_MODEL), ETHICAL_HANDS); assert.ok(modelSees(ETHICAL_HANDS)); assert.equal(engineModel("otro/modelo"), "otro/modelo");
  assert.equal(codexEnvironment({ DEEPSEEK_CIBERSAFE: "y", GITHUB_ETHICAL_HACKER: "z" }).DEEPSEEK_CIBERSAFE, undefined);
  const args = codexEthicalArguments({ CODE_TOOL_URL: "http://127.0.0.1:8789" }).join(" ");
  assert.match(args, /experto-mcp/); assert.doesNotMatch(args, /mcp_servers\.(terminal|video|estudio)/);
});
test("cuenta por que falla, tiene tope por mensaje y se para", async () => {
  const text = async (expert: Expert, r: EthicalRun, q: unknown = "hola") => JSON.stringify(await expert.mcp(r, call(q)));
  assert.match(await text(new Expert("k", answers(402, {})), run()), /saldo de Firestreak/);
  assert.match(await text(new Expert("k", answers(200, { choices: [] })), run()), /vacio/);
  assert.match(await text(new Expert("k", answers(200, {})), run(), ""), /falta o es demasiado larga/);
  const good = new Expert("k", answers(200, { choices: [{ message: { content: "vale" } }] })), r = run();
  for (let i = 0; i < 8; i++) assert.match(await text(good, r), /vale/);
  assert.match(await text(good, r), /8 veces/);
  assert.match(await text(good, { ...run(), revoked: true }), /Parar/);
});
