import assert from "node:assert/strict";
import { test } from "node:test";
import { conversacionReal } from "./conversacion-real.ts";
if (process.env.PA001_FOREIGN_THREADS) {
  assert.ok(process.env.COGNITION_TEST_POSTGRES_URL, "PA001 requires disposable PostgreSQL fixture");
  conversacionReal("Postgres", "baseline");
} else test("PA001 dedicated PostgreSQL fixture", { skip: "run in B01 campaign matrix" }, () => {});
