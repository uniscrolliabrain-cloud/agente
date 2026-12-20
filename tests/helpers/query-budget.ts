import assert from "node:assert/strict";
import pg from "pg";

type Budget = { queries: number; rows: number; rowBytes: number };
type Result = { rows?: unknown[] };
type Query = (this: pg.Client, ...args: unknown[]) => unknown;

// Fixture-only interception at the driver boundary: includes BEGIN, COMMIT,
// RLS set_config and pool queries. Never retain SQL, parameters or row data.
export function installQueryBudget() {
  const original = pg.Client.prototype.query;
  let queries = 0, rows = 0, rowBytes = 0;
  let active = true;
  const observe = (result: unknown) => {
    if (!active) return;
    const results = Array.isArray(result) ? result : [result];
    for (const item of results) {
      const returned = (item as Result | undefined)?.rows ?? [];
      rows += returned.length;
      for (const row of returned) rowBytes += Buffer.byteLength(JSON.stringify(row, (_key, value) => typeof value === "bigint" ? String(value) : value));
    }
  };
  const wrapped: Query = function (...args) {
    if (active) queries++;
    const last = args.length - 1;
    const callback = args[last];
    if (typeof callback === "function") {
      args[last] = function (this: unknown, error: unknown, result: unknown) {
        if (!error) observe(result);
        return Reflect.apply(callback, this, [error, result]);
      };
      return Reflect.apply(original, this, args);
    }
    const result = Reflect.apply(original, this, args) as Promise<unknown>;
    return result.then(value => { observe(value); return value; });
  };
  pg.Client.prototype.query = wrapped as typeof original;
  return {
    reset() { queries = 0; rows = 0; rowBytes = 0; },
    snapshot(): Budget { return { queries, rows, rowBytes }; },
    assertWithin(max: Pick<Budget, "queries" | "rows">) {
      assert.ok(queries <= max.queries && rows <= max.rows,
        `SQL budget exceeded: queries=${queries}/${max.queries}, rows=${rows}/${max.rows}`);
    },
    restore() { active = false; pg.Client.prototype.query = original; },
  };
}
