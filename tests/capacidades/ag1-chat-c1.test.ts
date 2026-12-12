import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { lastValueFrom, toArray } from "rxjs";
import { ConversationAgent } from "../../apps/server/src/engine/conversation.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";

test("C1 chat V1 publishes 20 inventoried tools plus Computer and AG-UI to the model", async t => {
  const { requests } = await modelFixture(t, () => ({ chunks: ["Hola"] }));
  const h = await arrancar({ config: { agentBackend: "model", model: "openai/fixture" } });
  t.after(() => h.cerrar());
  const { agent } = h.server;
  const chat = new ConversationAgent(agent.config, agent, h.ownerId);
  await lastValueFrom(chat.run({
    threadId: "c1-chat", runId: "inventory",
    messages: [{ id: "greeting", role: "user", content: "Hola" }],
    tools: [], context: [], state: {},
  }).pipe(toArray()));
  assert.equal(requests.length, 1);
  const { tools } = JSON.parse(requests[0]!.body) as { tools: { name: string }[] };
  const expected = [...readFileSync("docs/plano/informes/AG3-MT01-MATRIZ.md", "utf8")
    .matchAll(/^\| `chat\.v1\.(\w+)`/gm)].map(match => match[1]).sort();
  assert.equal(expected.length, 20);
  // These names are composed separately from conversation.ts's inline tools.
  // Reject unexpected additions and duplicates, including bootstrap-only IDs.
  const computer = [
    "computer_status", "export_computer_pdf", "import_computer_pdf", "list_computer_files",
    "mkdir_computer", "read_computer_file", "run_computer_command", "start_computer",
    "stop_computer", "write_computer_file",
  ];
  const sdk = ["AGUISendStateDelta", "AGUISendStateSnapshot"];
  assert.deepEqual(tools.map(tool => tool.name).sort(), [...expected, ...computer, ...sdk].sort());
  assert.deepEqual(await h.db.list(h.ownerId, "tasks"), []);
  assert.deepEqual(await h.db.list(h.ownerId, "actions"), []);
});
