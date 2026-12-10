import { test } from "node:test";
import { sops } from "../../clientes/agntia-iadev/sops.ts";
import { verificarSopEmpresarial } from "./sop-empresarial.ts";

test("sop.ejecutar.agntia-iadev.plan-dia-challenge", async (t) => {
  const texto = "Falta el temario para concretar la práctica del día.";
  await verificarSopEmpresarial(t, sops, {
    id: "plan-dia-challenge",
    input: { dia: 4, cohorte: "cohorte-mt05" },
    texto,
    contexto: "challenge 30 dias dia 4 conceptos",
    artefacto: { title: "Challenge dia 4", data: { plan: texto } },
  });
});
