import { test } from "node:test";
import { sops } from "../../clientes/agntia-iadev/sops.ts";
import { EMPRESAS } from "./harness.ts";
import { verificarSopEmpresarial } from "./sop-empresarial.ts";

test("sop.ejecutar.agntia-iadev.plan-dia-challenge", async (t) => {
  const texto = "Practicar tipos y validación con datos de ejemplo.";
  await verificarSopEmpresarial(t, sops, {
    id: "plan-dia-challenge",
    input: { dia: 4, cohorte: "cohorte-mt05" },
    texto,
    contexto: "temario-propio-mt05",
    contextoAjeno: "temario-ajeno-mt05",
    artefacto: { title: "Challenge dia 4", data: { plan: texto } },
    async prepararDatos(h) {
      const createdAt = new Date().toISOString();
      await h.db.put(`${EMPRESAS.a}:${h.ownerId}`, "memories", {
        id: "temario-mt05", text: "Challenge conceptos: tipos y validación (temario-propio-mt05).", createdAt,
      });
      await h.db.put(`${EMPRESAS.b}:${h.ownerId}`, "memories", {
        id: "temario-mt05", text: "Challenge conceptos: redes (temario-ajeno-mt05).", createdAt,
      });
    },
  });
});

const casosAcademia = [
  { id: "resumen-academia", title: "Resumen semanal Agntia IA Dev", key: "informe", type: "alumno" },
  { id: "resumen-comunidad-semanal", title: "Publicacion semanal de la comunidad", key: "post", type: "progreso" },
  { id: "cuadre-mensual-academia", title: "Cuadre mensual Agntia IA Dev", key: "cuadre", type: "cuota" },
] as const;

for (const caso of casosAcademia) {
  test("sop.ejecutar.agntia-iadev." + caso.id, async (t) => {
    const texto = "Resultado de prueba para " + caso.id;
    const contexto = "propio-" + caso.id;
    const contextoAjeno = "ajeno-" + caso.id;
    await verificarSopEmpresarial(t, sops, {
      id: caso.id, input: {}, texto, contexto, contextoAjeno,
      artefacto: { title: caso.title, data: { [caso.key]: texto } },
      async prepararDatos(h) {
        await h.db.put(`${EMPRESAS.a}:${h.ownerId}`, "business-records", { id: contexto, type: caso.type, status: "pendiente" });
        await h.db.put(`${EMPRESAS.b}:${h.ownerId}`, "business-records", { id: contextoAjeno, type: caso.type, status: "pendiente" });
      },
    });
  });
}
