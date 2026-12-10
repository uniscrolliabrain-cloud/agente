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
