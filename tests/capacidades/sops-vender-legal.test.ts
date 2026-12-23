import assert from "node:assert/strict";
import { test } from "node:test";
import { legalSops } from "../../clientes/agntia/sops/legal.ts";
import { venderSops } from "../../clientes/agntia/sops/vender.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";

const parse = (value: unknown) => JSON.parse(String(value)) as Record<string, unknown>;

test("N6: vender y legal corren enteras con datos de ejemplo", async (t) => {
  const { data } = await ejecutarRecetas(t, [
    { id: "preparar-reunion", input: { lead: "Cliente Prueba", objetivo: "Entender cómo atienden las llamadas", contexto_previo: "Escribió pidiendo información" } },
    { id: "resumir-reunion", input: { lead: "Cliente Prueba", notas: "Le contestan tarde las llamadas. Quiere una prueba en enero. Acordamos enviar propuesta." } },
    { id: "responder-objeciones", input: { lead: "Cliente Prueba", objeciones: "Es caro y no tengo tiempo para implantarlo", oferta: "Piloto de ejemplo con acompañamiento" } },
    { id: "negociar-condiciones", input: { lead: "Cliente Prueba", peticion_cliente: "Pide un 10% de descuento", precio_actual: 100000, descuento_pct: 10, minimo: 85000, moneda: "EUR" } },
    { id: "recuperar-oportunidad", input: { lead: "Cliente Prueba", motivo_perdida: "Dijo que lo veía caro para este trimestre", ultimo_contacto: "Correo de hace tres semanas" } },
    { id: "preparar-contrato", input: { cliente: "Cliente Prueba SL", servicio: "Piloto de ejemplo", condiciones: "Alcance: piloto de cuatro semanas. Precio: 900 EUR con 50% al inicio. Plazo: enero." } },
    { id: "revisar-contrato", input: { contraparte: "Proveedor Ejemplo SL", contrato: "Cláusula 4: el proveedor podrá cambiar el precio con 15 días de aviso. Cláusula 9: renovación automática por un año.", nuestro_papel: "proveedor" } },
    { id: "revisar-datos-personales", input: { negocio: "Estudio de ejemplo", datos_tratados: "Nombre, correo y teléfono de leads; se guardan en la hoja de cálculo y en el correo", finalidades: "Responder consultas y hacer seguimiento" } },
    { id: "revisar-publicidad", input: { negocio: "Estudio de ejemplo", textos: "El mejor sistema para clínicas: resultados garantizados en 7 días. Precio desde 900." } },
    { id: "atender-reclamacion", input: { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", reclamacion: "El informe llegó tarde y faltaba un dato", pedido: "Explicación y compensación" } },
    { id: "ordenar-expediente", input: { expediente: "Cliente Prueba", tipo: "entrega", documentos: "Propuesta firmada (2026-12-01); acta de entrega sin fecha" } },
  ], [...venderSops, ...legalSops]);

  const negociacion = data.get("negociar-condiciones")!;
  const cifras = negociacion.cifras as Record<string, unknown>;
  assert.equal(parse(cifras.descuento).total, 10000);
  assert.equal(parse(cifras.precio_nuevo).value, 90000);
  assert.equal(parse(cifras.margen_sobre_minimo).value, 5000);

  const reclamacion = data.get("atender-reclamacion")!;
  assert.ok("decision" in reclamacion && "falta" in reclamacion);
});
