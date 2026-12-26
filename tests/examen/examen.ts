// EXAMEN_MEMORIA_V1 - las cuarenta preguntas, parte simulada: qué le llega al agente. Va en cuatro partes para que corran a la vez.
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { RagService } from "../../apps/server/src/engine/rag.ts";
import { PreparedRagContext } from "../../apps/server/src/engine/cognition/v2/rag.ts";
import { mundo } from "./mundo.ts";
import { CONTADO, DOCUMENTOS, PREGUNTAS } from "./preguntas.ts";

const RUIDO = ["El cliente # pidió un presupuesto de pintura para su local", "Llamar a la imprenta por el pedido #", "Repaso # de la tienda: todo en orden", "La campaña # de anuncios sigue en marcha", "El proveedor # cambió su horario de reparto", "Factura # enviada y cobrada"];
/** `minima` sube cuando la memoria mejora. Bajarla exige explicar qué se pierde y por qué. */
export async function examina(t: TestContext, parte: 0 | 1 | 2 | 3, minima: number) {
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
    const mal: string[] = [], mias = PREGUNTAS.map((p, i) => ({ p, i })).filter(({ i }) => i % 4 === parte);
    for (const { p, i } of mias) {
      // Dos de cada cuarenta por parte, por el chat entero; el resto, por el mismo contexto que el chat pide.
      const completa = i % 20 === parte, contexto = completa ? (await m.pregunta(p.pregunta, `pregunta-${i}`, p.agente)).contexto
        : await m.runtime.context.singlePass(async () => {
          const s = await m.runtime.context.prepared(identity, p.pregunta, 8000, 20);
          return s.segments.map((x) => x.text).join("\n") + m.runtime.doubts.render(await m.runtime.doubts.about(identity, s.refs, p.pregunta), "examen");
        });
      assert.doesNotMatch(contexto, /2\.900/, "lo de otra persona no llega nunca");
      if (p.espera && !p.espera.test(contexto)) mal.push(`[${p.tipo}] ${p.pregunta}`);
    }
    const nota = mias.length - mal.length, dicho = `${nota} de ${mias.length}${mal.length ? `. Fallan: ${mal.join(" · ")}` : ""}`;
    t.diagnostic(`nota: ${dicho}`); assert.ok(nota >= minima, dicho);
  } finally { await m.close(); }
}
