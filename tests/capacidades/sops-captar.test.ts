import { test } from "node:test";
import { captarSops } from "../../clientes/agntia/sops/captar.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";

test("N5: las 13 recetas de captar corren enteras con datos de ejemplo", async (t) => {
  await ejecutarRecetas(t, [
    { id: "elegir-sector", input: { zona: "Madrid", experiencia: "Pilotos de automatización" } },
    { id: "estudiar-competencia", input: { negocio: "Estudio de ejemplo", sector: "clínicas dentales", competidores: "Dos clínicas con web informativa y precios no públicos" } },
    { id: "definir-publico", input: { negocio: "Estudio de ejemplo", sector: "clínicas dentales" } },
    { id: "disenar-oferta", input: { negocio: "Estudio de ejemplo", publico: "clínicas con una sola persona en administración", precios: "Precio indicado por el fundador: 900 EUR, 50% al inicio" } },
    { id: "preparar-campana", input: { negocio: "Estudio de ejemplo", objetivo: "Reservar llamadas de diagnóstico", presupuesto_lineas: [{ concepto: "Anuncios", amount: 30000, currency: "EUR" }], moneda: "EUR", cuando_parar: "Cortar si en 14 días no hay ninguna llamada" } },
    { id: "escribir-anuncios", input: { negocio: "Estudio de ejemplo", oferta: "Piloto de ejemplo", publico: "clínicas dentales", tono: "cercano y claro" } },
    { id: "preparar-landing", input: { negocio: "Estudio de ejemplo", oferta: "Piloto de ejemplo", publico: "clínicas dentales", medicion: "Reservas de llamada" } },
    { id: "leer-resultados-campana", input: { campana: "Campaña ejemplo", gasto_lineas: [{ concepto: "Anuncios", amount: 30000, currency: "EUR" }], moneda: "EUR" } },
    { id: "plan-contenido-semanal", input: { negocio: "Estudio de ejemplo", publico: "clínicas dentales", semana: "2027-01-11 a 2027-01-17", canales: "Instagram y LinkedIn" } },
    { id: "adaptar-contenido", input: { idea: "Cómo se prepara una clínica para atender mejor las llamadas", canales: "LinkedIn e Instagram", negocio: "Estudio de ejemplo" } },
    { id: "guion-video-corto", input: { idea: "Tres errores en la primera llamada", negocio: "Estudio de ejemplo", duracion: "45 segundos" } },
    { id: "responder-comunidad", input: { mensajes: "Instagram: ¿Cuánto cuesta? | LinkedIn: Gracias por el artículo", negocio: "Estudio de ejemplo", tono: "cercano" } },
    { id: "revisar-perfiles", input: { negocio: "Estudio de ejemplo", perfiles: "Instagram y LinkedIn revisados a mano" } },
  ], captarSops);
});
