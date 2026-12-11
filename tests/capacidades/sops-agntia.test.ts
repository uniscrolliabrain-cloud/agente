import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { EMPRESAS } from "./harness.ts";
import { verificarSopEmpresarial } from "./sop-empresarial.ts";

test("sop.ejecutar.agntia.revisar-pipeline", async (t) => {
  const texto = "Revisar el contacto en la siguiente llamada.";
  await verificarSopEmpresarial(t, agencySops, {
    id: "revisar-pipeline",
    input: {},
    texto,
    contexto: "lead-pipeline-mt05",
    contextoAjeno: "lead-ajeno-mt05",
    artefacto: { title: "Pipeline actual", data: { analisis: texto } },
    async prepararDatos(h) {
      await h.db.put(`${EMPRESAS.a}:${h.ownerId}`, "business-records", {
        id: "lead-pipeline-mt05", type: "lead", status: "new",
      });
      await h.db.put(`${EMPRESAS.b}:${h.ownerId}`, "business-records", {
        id: "lead-ajeno-mt05", type: "lead", status: "new",
      });
    },
  });
});

for (const caso of [
  { id: "follow-up-3-dias", title: "Follow-ups del dia", key: "recordatorios", type: "lead", status: "diagnostico" },
  { id: "conciliacion-mensual", title: "Conciliacion del mes", key: "cuadre", type: "invoice", status: "pendiente" },
] as const) {
  test("sop.ejecutar.agntia." + caso.id, async (t) => {
    const texto = "Resultado de prueba para " + caso.id;
    const contexto = "propio-" + caso.id;
    const contextoAjeno = "ajeno-" + caso.id;
    await verificarSopEmpresarial(t, agencySops, {
      id: caso.id, input: {}, texto, contexto, contextoAjeno,
      artefacto: { title: caso.title, data: { [caso.key]: texto } },
      async prepararDatos(h) {
        await h.db.put(`${EMPRESAS.a}:${h.ownerId}`, "business-records", { id: contexto, type: caso.type, status: caso.status });
        await h.db.put(`${EMPRESAS.b}:${h.ownerId}`, "business-records", { id: contextoAjeno, type: caso.type, status: caso.status });
      },
    });
  });
}
