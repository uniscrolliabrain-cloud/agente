// EXAMEN_MEMORIA_V1 - las cuarenta preguntas, parte simulada: qué le llega al agente. La nota no puede bajar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RagService } from "../../apps/server/src/engine/rag.ts";
import { PreparedRagContext } from "../../apps/server/src/engine/cognition/v2/rag.ts";
import { mundo } from "./mundo.ts";
import { CONTADO, DOCUMENTOS, PREGUNTAS } from "./preguntas.ts";

const RUIDO = ["El cliente # pidió un presupuesto de pintura para su local", "Llamar a la imprenta por el pedido #", "Repaso # de la tienda: todo en orden", "La campaña # de anuncios sigue en marcha", "El proveedor # cambió su horario de reparto", "Factura # enviada y cobrada"];
/** Sube cuando la memoria mejora. Bajarla exige explicar qué se pierde y por qué. */
const NOTA_MINIMA = 39; // La que falta («que me reembolsen») no comparte palabras con el documento: la acierta la búsqueda por significado, que aquí no está.
test("cuarenta preguntas: a cada una le llega lo que necesita y nada de otra persona", { timeout: 120000 }, async (t) => {
  assert.equal(PREGUNTAS.length, 40);
  const m = await mundo((input) => {
    const said = input.context!.map((c) => c.body).filter((b) => CONTADO.some((x) => b.includes(x.texto))).at(-1);
    const texto = said && CONTADO.findLast((x) => said.includes(x.texto))?.texto;
    return texto ? { title: texto.split(" ").slice(0, 6).join(" "), body: texto, ...(/decidido/.test(texto) ? { family: "decision" as const } : {}),
      changes: /Al final/.test(texto) ? (input.known ?? []).filter((k) => /1\.480/.test(k.body)).map((k) => ({ note: k.n, relation: "sustituye" })) : [] } : null;
  });
  try {
    m.profesional("carla", "Carla", "Marketing");
    for (const [i, x] of CONTADO.entries()) { await m.di(x.texto, `contado-${i}`, x.agente, "Entendido.", x.quien); if (i === 10) await m.reposo(); }
    await m.reposo();
    const rag = new RagService(m.db), identity = await m.identity(); m.runtime.preparedRag = new PreparedRagContext(m.runtime.context, m.runtime.sink, rag);
    for (const d of DOCUMENTOS) await m.runtime.preparedRag.prepareSource(identity, await rag.ingestSource("alicia", { sourceId: d.id, sourceName: d.nombre, kind: "upload" }, d.texto), 0, 10);
    while (await m.runtime.projector.tick("A"));
    // Ruido parecido a lo que se pregunta: la nota buena tiene que ganarse el sitio.
    const [row] = await m.db.rawQuery<{ data: Record<string, unknown> }>("SELECT data FROM cognition_v2_objects WHERE tenant='A' AND id LIKE 'slow:%' AND data->'visibility'->>'ownerActorId'='alicia' LIMIT 1");
    const { inferenceDependencies: _d, classification: _c, ontology: _o, ...base } = row!.data;
    for (let i = 0; i < 60; i++) {
      const id = `ruido:${i}`, body = RUIDO[i % RUIDO.length]!.replace("#", String(i));
      await m.runtime.context.projections.apply({ ...base, id, title: body.split(" ").slice(0, 4).join(" "), body, evidence: [{ tenantId: "A", kind: "event", id, revision: 1 }], sourceEventId: id, createdAt: new Date(Date.now() + i).toISOString(),
        visibility: { ...(base.visibility as object), policyRevision: identity.policyRevision } } as never, String(i));
    }
    const mal: string[] = [];
    for (const [i, p] of PREGUNTAS.entries()) {
      // Tres por el chat entero; el resto, por el mismo contexto que el chat pide.
      const completa = i % 16 === 0, contexto = completa ? (await m.pregunta(p.pregunta, `pregunta-${i}`, p.agente)).contexto
        : await m.runtime.context.singlePass(async () => {
          const s = await m.runtime.context.prepared(identity, p.pregunta, 8000, 20);
          return s.segments.map((x) => x.text).join("\n") + m.runtime.doubts.render(await m.runtime.doubts.about(identity, s.refs, p.pregunta), "examen");
        });
      assert.doesNotMatch(contexto, /2\.900/, "lo de otra persona no llega nunca");
      if (p.espera && !p.espera.test(contexto)) mal.push(`[${p.tipo}] ${p.pregunta}`);
    }
    t.diagnostic(`nota: ${40 - mal.length} de 40${mal.length ? `; fallan: ${mal.join(" · ")}` : ""}`);
    assert.ok(40 - mal.length >= NOTA_MINIMA, `${40 - mal.length} de 40. Fallan: ${mal.join(" · ")}`);
  } finally { await m.close(); }
});
