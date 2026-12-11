import { test } from "node:test";
import { sops } from "../../clientes/agntia-sevende/sops.ts";
import { EMPRESAS } from "./harness.ts";
import { verificarSopEmpresarial } from "./sop-empresarial.ts";

test("sop.ejecutar.agntia-sevende.revisar-entrega-encargo", async (t) => {
  const texto = "CON CAMBIOS. Verificar el inventario antes de entregar.";
  await verificarSopEmpresarial(t, sops, {
    id: "revisar-entrega-encargo",
    input: { encargo: "inventario-mt05", entrega: "Borrador interno." },
    texto,
    contexto: "alcance-propio-mt05",
    contextoAjeno: "alcance-ajeno-mt05",
    artefacto: { title: "Revision de entrega: inventario-mt05", data: { revision: texto } },
    async prepararDatos(h) {
      const createdAt = new Date().toISOString();
      await h.db.put(`${EMPRESAS.a}:${h.ownerId}`, "memories", {
        id: "alcance-mt05", text: "Propuesta de encargo: verificar inventario (alcance-propio-mt05).", createdAt,
      });
      await h.db.put(`${EMPRESAS.b}:${h.ownerId}`, "memories", {
        id: "alcance-mt05", text: "Propuesta de encargo: editar catálogo (alcance-ajeno-mt05).", createdAt,
      });
    },
  });
});

const casosAcademia = [
  { id: "resumen-academia", title: "Resumen semanal Agntia SeVende", key: "informe", type: "alumno" },
  { id: "resumen-comunidad-semanal", title: "Publicacion semanal de la comunidad", key: "post", type: "progreso" },
  { id: "cuadre-mensual-academia", title: "Cuadre mensual Agntia SeVende", key: "cuadre", type: "cuota" },
] as const;

for (const caso of casosAcademia) {
  test("sop.ejecutar.agntia-sevende." + caso.id, async (t) => {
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
