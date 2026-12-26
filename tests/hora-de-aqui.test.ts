// HORA_REAL_V1 - un trabajo de las 6:37 universales, en España y en diciembre, es de las 7:37.
process.env.TZ = "Europe/Madrid";
import assert from "node:assert/strict";
import { test } from "node:test";
import { localTime } from "../apps/server/src/engine/spoken.ts";
import { sucesos } from "../apps/server/src/engine/work-tools.ts";

test("lo que ha pasado se cuenta con la hora de aquí", async () => {
  assert.equal(localTime("2026-12-26T06:37:29.113Z"), "2026-12-26 07:37"); assert.equal(localTime("2026-07-26T22:30:00Z"), "2026-07-27 00:30"); assert.equal(localTime("ayer"), "ayer");
  const db = { list: async (_o: string, kind: string) => kind === "tasks" ? [{ id: "t", title: "Propuesta", status: "succeeded", updatedAt: "2026-12-26T06:37:29.113Z" }] : [] };
  assert.equal((await sucesos(db as never, "ana", new Date("2026-12-26T08:00:00Z"))).hechos[0]!.cuando, "2026-12-26 07:37");
});
