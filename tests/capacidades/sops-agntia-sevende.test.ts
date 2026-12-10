import { test } from "node:test";
import { sops } from "../../clientes/agntia-sevende/sops.ts";
import { verificarSopEmpresarial } from "./sop-empresarial.ts";

test("sop.ejecutar.agntia-sevende.revisar-entrega-encargo", async (t) => {
  const texto = "CON CAMBIOS. Verificar el inventario antes de entregar.";
  await verificarSopEmpresarial(t, sops, {
    id: "revisar-entrega-encargo",
    input: { encargo: "inventario-mt05", entrega: "Borrador interno." },
    texto,
    contexto: "Propuesta de encargo: inventario-mt05",
    artefacto: { title: "Revision de entrega: inventario-mt05", data: { revision: texto } },
  });
});
