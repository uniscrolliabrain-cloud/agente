// CONSULTA_QUE_FILTRA_V1 - una consulta a una hoja o un csv devuelve lo que se pide, no todas las filas.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { BusinessDataService } from "../apps/server/src/engine/business.ts";

test("csv y sheets filtran por campo y por condiciones", async () => {
  const db = await createStore();
  try {
    for (const row of [{ id: "f1", type: "factura", status: "Pendiente", amount: 900 }, { id: "f2", type: "factura", status: "cobrada", amount: 1650 }, { id: "c1", type: "cliente", status: "activo" }]) await db.put("A:ana", "business-records", row);
    const business = new BusinessDataService(db);
    const ids = async (query: string, params?: Record<string, unknown>, source: "csv" | "sheets" = "sheets") => (await business.query("A:ana", { source, query, ...(params ? { params } : {}) })).rows.map((r) => r.id).sort();
    assert.deepEqual(await ids("facturas", { type: "factura", status: "pendiente" }), ["f1"]);
    assert.deepEqual(await ids("select * from facturas where type = 'factura' and amount > 1000", undefined, "csv"), ["f2"], "1650 es más que 1000 como número");
    assert.deepEqual(await ids("facturas where status != cobrada"), ["c1", "f1"]);
    assert.deepEqual(await ids("facturas where estado = 'cobrada'"), [], "un campo que no existe no devuelve todo");
    assert.deepEqual(await ids("todas"), ["c1", "f1", "f2"], "sin filtro, todas");
    await assert.rejects(ids("facturas where amount between 1 and 5"), /filter is not supported/);
    assert.deepEqual((await business.query("A:berta", { source: "csv", query: "todas" })).rows, [], "nunca las de otra persona");
  } finally { await db.close(); }
});
