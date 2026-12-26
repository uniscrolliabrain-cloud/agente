// EXAMEN_MEMORIA_V1 - lo guardado en Drive y en el editor llega a la memoria, se actualiza al editar y se va al tirarlo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../../apps/server/src/db.ts";
import { RagService } from "../../apps/server/src/engine/rag.ts";
import { fromMarkdown } from "../../apps/server/src/espacio/documento.ts";
import { Drive } from "../../apps/server/src/espacio/drive.ts";

test("Drive: entra, cambia, se retira y no se mezcla entre personas", async () => {
  const db = await createStore(), dataDir = await mkdtemp(join(tmpdir(), "drive-memoria-"));
  try {
    const rag = new RagService(db), drive = new Drive({ db, dataDir, tenantId: () => "A", isMember: async () => true, documentos: rag });
    const todo = async (who = "ana") => { let n = 0; while (await drive.indexPending(who)) assert.ok(++n < 20, "no debe dar vueltas"); return n; };
    const busca = async (q: string, who = "ana") => (await rag.search(who, q, 5)).map((h) => h.text).join("\n");
    const nota = await drive.save("ana", { name: "Tarifas.txt", parent: null, bytes: new TextEncoder().encode("El plan de mantenimiento anual cuesta 1.480 euros para todos los clientes.") });
    assert.equal(await todo(), 1); assert.match(await busca("mantenimiento anual"), /1\.480/);
    assert.equal(await todo(), 0, "sin cambios no se repite"); assert.equal(await busca("mantenimiento anual", "berta"), "");
    await drive.save("ana", { name: "Tarifas.txt", parent: null, replaces: nota.id, bytes: new TextEncoder().encode("El plan de mantenimiento anual cuesta 1.650 euros para todos los clientes.") });
    await todo(); const ahora = await busca("mantenimiento anual"); assert.match(ahora, /1\.650/); assert.doesNotMatch(ahora, /1\.480/);
    const doc = await drive.createDoc("ana", "Acta", null, fromMarkdown(""), "ana"), abierto = await drive.open("ana", doc.id);
    await drive.saveDoc(abierto, (await drive.doc(abierto)).version, fromMarkdown("# Acuerdos\n\nLa inauguración de la tienda será el martes por la tarde."), "ana");
    await todo(); assert.match(await busca("inauguración"), /martes/);
    await drive.patch("ana", doc.id, { papelera: true });
    assert.equal(await busca("inauguración"), "", "a la papelera es ya, sin esperar a nadie");
    await drive.patch("ana", doc.id, { papelera: false }); await todo(); assert.match(await busca("inauguración"), /martes/, "y si vuelve, vuelve");
  } finally { await db.close(); await rm(dataDir, { recursive: true, force: true }); }
});
