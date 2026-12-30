// SOP_CATALOGO_N10_V1 - prueba general de las 109 recetas de la empresa.
// Estática: ids únicos, estructura de receta buena, relevo real, referencias
// {{...}} que existen, pasos en allowedTools, herramientas del motor v1,
// cuentas con calculate y salidas al exterior solo como propuesta.
// Dinámica: cada receta corre entera por HTTP con datos de ejemplo y modelo
// simulado; un dato obligatorio ausente falla con FALTA_DATO.
import assert from "node:assert/strict";
import { test } from "node:test";
import { once } from "node:events";
import { createServer } from "node:http";
import { agencySops } from "../../clientes/agntia/sops.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import { comprobarEstructura, LEGACY_EXACTAS } from "./sops-reglas.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const HERRAMIENTAS_V1 = new Set([
  "read_mail_thread", "read_workspace", "import_pdf", "inspect_pdf", "fill_pdf",
  "prepare_email", "prepare_event", "read_web", "save_artifact", "ask_user",
  "computer_command", "query_business", "recall_memory", "llm_generate",
  "transition_entity", "code_run", "code_await", "calculate", "capability",
]);

const CON_CALCULO = [
  "preparar-campana", "leer-resultados-campana", "resumen-negocio", "revisar-pipeline",
  "recordar-pago-vencido", "conciliacion-mensual", "calcular-presupuesto", "preparar-factura",
  "salud-cliente", "cierre-semanal", "negociar-condiciones", "cambio-de-alcance",
  "prevision-caja", "revisar-gastos", "rentabilidad-cliente", "revisar-precios",
  "coste-herramientas", "briefing-del-dia",
];

const MUESTRAS: Record<string, Record<string, unknown>> = {
  // Captar
  "elegir-sector": { zona: "Madrid" },
  "investigar-leads": { leadRefs: ["ficha-1"] },
  "auditar-web-lead": { lead: "Cliente Prueba", domain: "ejemplo.test" },
  "estudiar-competencia": { negocio: "Estudio de ejemplo", sector: "clínicas dentales" },
  "definir-publico": { negocio: "Estudio de ejemplo", sector: "clínicas dentales" },
  "disenar-oferta": { negocio: "Estudio de ejemplo", publico: "clínicas dentales" },
  "preparar-campana": { negocio: "Estudio de ejemplo", objetivo: "Reservar llamadas", presupuesto_lineas: [{ concepto: "Anuncios", amount: 30000, currency: "EUR" }] },
  "escribir-anuncios": { negocio: "Estudio de ejemplo", oferta: "Piloto de ejemplo", publico: "clínicas dentales" },
  "preparar-landing": { negocio: "Estudio de ejemplo", oferta: "Piloto de ejemplo", publico: "clínicas dentales" },
  "leer-resultados-campana": { campana: "Campaña ejemplo", gasto_lineas: [{ amount: 30000, currency: "EUR" }] },
  "plan-contenido-semanal": { negocio: "Estudio de ejemplo", publico: "clínicas dentales" },
  "adaptar-contenido": { idea: "Idea de ejemplo", canales: "LinkedIn e Instagram", negocio: "Estudio de ejemplo" },
  "guion-video-corto": { idea: "Idea de ejemplo", negocio: "Estudio de ejemplo" },
  "responder-comunidad": { mensajes: "¿Cuánto cuesta?", negocio: "Estudio de ejemplo" },
  "revisar-perfiles": { negocio: "Estudio de ejemplo" },
  // Vender
  "verificar-base-contacto": { lead: "Cliente Prueba", canal: "email", origen: "web pública" },
  "primer-contacto": { lead: "Cliente Prueba", email: "cliente@ejemplo.test" },
  "follow-up-3-dias": {},
  "agendar-discovery-call": { lead: "Cliente Prueba", email: "cliente@ejemplo.test", start: "2027-01-12T10:00:00+01:00", end: "2027-01-12T10:30:00+01:00", timeZone: "Europe/Madrid" },
  "preparar-reunion": { lead: "Cliente Prueba", objetivo: "Entender su problema" },
  "resumir-reunion": { lead: "Cliente Prueba", notas: "Quiere una prueba en enero" },
  "responder-objeciones": { lead: "Cliente Prueba", objeciones: "Es caro" },
  "calcular-presupuesto": { lead: "Cliente Prueba", lineas: [{ concepto: "Piloto", amount: 100000, currency: "EUR" }], descuento_pct: 10 },
  "preparar-propuesta-piloto": { lead: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo", precio: "Precio indicado por el fundador: 900 EUR" },
  "negociar-condiciones": { lead: "Cliente Prueba", peticion_cliente: "Pide un 10% de descuento", precio_actual: 100000, descuento_pct: 10, minimo: 85000, moneda: "EUR" },
  "revisar-pipeline": {},
  "recuperar-oportunidad": { lead: "Cliente Prueba" },
  // Arrancar y entregar
  "empezar-cliente": { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" },
  "pedir-accesos": { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" },
  "plan-implementacion-piloto": { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" },
  "diagnosticar-problema": { cliente: "Cliente Prueba", sintomas: "El informe tarda más de un minuto" },
  "preparar-encargo-codigo": { proyecto: "Cliente Prueba", objetivo: "Cargar el informe en diez segundos", criterios_aceptacion: "Con cien filas carga en menos de diez segundos" },
  "revisar-calidad": { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" },
  "revisar-seguridad-entrega": { proyecto: "Cliente Prueba", entrega: "Panel interno" },
  "entregar-proyecto": { lead: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo" },
  "formar-cliente": { cliente: "Cliente Prueba", servicio: "Panel de informes" },
  "resolver-incidencia": { lead: "Cliente Prueba", email: "cliente@ejemplo.test", descripcion: "El informe tarda en cargar" },
  "cambio-de-alcance": { cliente: "Cliente Prueba", servicio: "Piloto de ejemplo", cambio: "Añadir otro idioma", precio_actual: 90000, importe_cambio: 20000, moneda: "EUR" },
  "informe-de-avance": { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo", avances: "Se montó el panel" },
  // Dinero
  "preparar-factura": { cliente: "Cliente Prueba SL", cliente_id: "cli-1", lineas: [{ concepto: "Piloto", amount: 90000, currency: "EUR" }], iva_pct: 21, vencimiento: "2027-01-15" },
  "recordar-pago-vencido": { email: "cliente@ejemplo.test" },
  "conciliacion-mensual": {},
  "idear-juego": { idea: "una isla con vecinos que se acuerdan de ti" },
  "preparar-prototipo": { juego: "La última guagua", bucle: "llegar a la guagua antes de que salga" },
  "probar-juego": { juego: "La última guagua", observado: "se rió al perderla y repitió tres veces" },
  "usar-mastermind": { objetivo: "que los guías ayuden a encontrar el tesoro y bailen al saludar", modo: "humano" },
  "prevision-caja": { saldo_actual: 200000, entradas: [{ amount: 150000, currency: "EUR" }], salidas: [{ amount: 80000, currency: "EUR" }], moneda: "EUR" },
  "revisar-gastos": { gastos: [{ concepto: "IA", categoria: "IA", amount: 12000, currency: "EUR" }] },
  "rentabilidad-cliente": { cliente_id: "cli-1", coste_total: 30000, moneda: "EUR" },
  "revisar-precios": { servicio: "Piloto de ejemplo", precio_actual: 90000, coste_trabajo: 110000, moneda: "EUR" },
  "coste-herramientas": { herramientas: [{ herramienta: "Modelo A", tipo: "ia", amount: 12000, currency: "EUR" }] },
  // Legal
  "preparar-contrato": { cliente: "Cliente Prueba SL", servicio: "Piloto de ejemplo", condiciones: "Piloto de cuatro semanas; 900 EUR con 50% al inicio" },
  "revisar-contrato": { contraparte: "Proveedor Ejemplo SL", contrato: "El proveedor podrá cambiar el precio con 15 días de aviso." },
  "revisar-datos-personales": { negocio: "Estudio de ejemplo", datos_tratados: "Nombre y correo de leads" },
  "revisar-publicidad": { negocio: "Estudio de ejemplo", textos: "Resultados garantizados en 7 días" },
  "atender-reclamacion": { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", reclamacion: "El informe llegó tarde" },
  "ordenar-expediente": { expediente: "Cliente Prueba", tipo: "entrega", documentos: "Propuesta firmada" },
  // Cuidar y dirigir
  "resumen-negocio": {},
  "briefing-del-dia": { fecha: "2026-12-23" },
  "cierre-semanal": {},
  "preparar-decision": { decision: "Subir el precio del piloto", opciones: "Subir 10% | Mantener" },
  "salud-cliente": {},
  "pedir-testimonio": { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo" },
  "caso-de-exito": { cliente: "Cliente Prueba", antes: "Las consultas tardaban días", despues: "Se contestan el mismo día", permiso: "Solo alias" },
  "proponer-renovacion": { cliente: "Cliente Prueba", servicio_actual: "Piloto de ejemplo" },
  "aprender-de-un-proyecto": { proyecto: "Piloto de ejemplo", hechos: "La formación se dejó para el final" },
  // Gestoría
  "revisar-verifactu-huella": { datos: {"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "tipo_factura": "F1", "cuota_total": "12.35", "importe_total": "123.45", "fecha_hora_huso": "2024-01-01T19:20:30+01:00"} },
  "preparar-registro-verifactu": { datos: {"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "tipo_factura": "F1", "cuota_total": "12.35", "importe_total": "123.45", "fecha_hora_huso": "2024-01-01T19:20:30+01:00"} },
  "preparar-anulacion-verifactu": { datos: {"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "huella_anterior": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "fecha_hora_huso": "2024-01-02T10:00:00+01:00", "motivo": "Factura emitida por error"} },
  "generar-qr-verifactu": { datos: {"nif": "89890001K", "num_serie": "12345678/G33", "fecha": "2024-01-01", "importe": "123.45"} },
  "validar-cadena-verifactu": { datos: {"registros": [{"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "tipo_factura": "F1", "cuota_total": "12.35", "importe_total": "123.45", "fecha_hora_huso": "2024-01-01T19:20:30+01:00"}]} },
  "preparar-lote-verifactu": { datos: {"registros": [{"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "tipo_factura": "F1", "cuota_total": "12.35", "importe_total": "123.45", "fecha_hora_huso": "2024-01-01T19:20:30+01:00"}]} },
  "simular-envio-verifactu": { datos: {"registros": [{"nif_emisor": "89890001K", "num_serie": "12345678/G33", "fecha_expedicion": "01-01-2024", "tipo_factura": "F1", "cuota_total": "12.35", "importe_total": "123.45", "fecha_hora_huso": "2024-01-01T19:20:30+01:00"}]} },
  "revisar-numeracion-verifactu": { datos: {"serie": "A", "numeros": ["A001", "A002"]} },
  "calendario-fiscal": { datos: {"hoy": "2026-12-26"} },
  "revisar-iva-periodo": { datos: {"year": 2026, "period": "4T"} },
  "calcular-prorrata-iva": { datos: {"cuotas_deducibles": "75", "cuotas_totales": "100"} },
  "preparar-borrador-factura": { datos: {"lineas": [{"descripcion": "Servicio", "cantidad": "1", "precio_unitario": "100", "tipo_impuesto": "21"}]} },
  "calcular-vencimiento-factura": { datos: {"fecha_emision": "2027-01-01", "dias": 30} },
  "revisar-antiguedad-cobros": { datos: {"fecha_corte": "2026-12-26", "facturas": [{"cliente": "Cliente ejemplo", "importe": "121.00", "vencimiento": "2026-12-01"}]} },
  "preparar-recordatorios-cobro": { datos: {"fecha_corte": "2026-12-26", "facturas": [{"cliente": "Cliente ejemplo", "importe": "121.00", "vencimiento": "2026-12-01"}]} },
  "validar-asiento-contable": { datos: {"entry_date": "2026-12-01", "concept": "Compra", "lines": [{"account": "621", "debit": "100", "credit": "0"}, {"account": "572", "debit": "0", "credit": "100"}]} },
  "preparar-amortizacion": { datos: {"valor_adquisicion": "1000", "valor_residual": "100", "vida_util_anios": 3, "anio_inicio": 2026} },
  "revisar-ratios-empresa": { datos: {"activo_corriente": "150", "pasivo_corriente": "100"} },
  "preparar-finiquito": { datos: {"salario_mensual": "1500", "dias_trabajados_mes": 15, "vacaciones_pendientes_dias": 2} },
  "revisar-rgpd-actividades": { datos: {"actividades": [{"nombre": "Clientes", "finalidad": "Facturar", "base_juridica": "Contrato", "categorias_datos": ["nombre", "nif"], "destinatarios": ["AEAT"], "plazo_conservacion": "6 anos"}]} },
  "plan-retencion-documental": { datos: {"documentos": [{"id": "doc-1", "tipo": "fiscal", "fecha": "2024-01-01"}], "fecha_corte": "2026-12-26"} },
  "buscar-modulos-odoo": { datos: {"consulta": "verifactu"} },
  // Formación (reels)
  "listar-fichas-reel": { datos: { "bloque": "VeriFactu", "limite": 5 } },
  "obtener-ficha-reel": { datos: { "id": "G-001" } },
  "revisar-ficha-reel": { datos: { "id": "G-001" } },
  "preparar-guion-reel": { datos: { "ficha": "G-001" } },
  "validar-guion-reel": { datos: { "ficha": "G-001", "guion": { "schema": "reel-guion/1", "ficha": "G-001", "titulo": "Ficha resumida de cliente", "escenas": [] } } },
  "preparar-objetivo-reel": { datos: { "ficha": "G-001" } },
  "preparar-pistas-reel": { datos: { "ficha": "G-001", "nivel": 2 } },
  "preparar-rubrica-reel": { datos: { "ficha": "G-001" } },
  "revisar-licencias-reel": { datos: { "medios": [{ "archivo": "stock/a.mp4", "tipo": "stock", "licencia": "CC0" }] } },
  "preparar-plan-editor-reel": { datos: { "guion": { "schema": "reel-guion/1", "ficha": "G-001", "titulo": "Ficha resumida de cliente", "escenas": [] } } },
  "preparar-temario-reel": { datos: { "incluir_odoo": false } },
  // Patrimonio
  "repasar-proyecto": { proyecto: "tema:reformas" },
  "guardar-lo-hablado": { origen: "chat:conversacion-de-ejemplo" },
  "guardar-idea": { clase: "decision", nombre: "Trabajamos solo con presupuesto firmado" },
  "leer-carpeta-entera": { carpeta: "drive:carpeta-de-ejemplo", nombre: "Archivos de ejemplo" },
  "expediente-de-cliente": { cliente: "Cliente Prueba", nombre: "Expediente de Cliente Prueba" },
  "guardar-version-patrimonio": { nombre: "Enero 2027" },
  "descubrir-en-patrimonio": {},
  "ordenar-archivos": { pasos: "[]" },
  "cinco-enfoques": { pedido: "Diseña una empresa de ejemplo" },
  "encargo-en-equipo": { pedido: "Prepara un plan de ejemplo" },

};

const refsDe = (value: unknown, out: string[] = []): string[] => {
  if (typeof value === "string") {
    for (const m of value.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)) out.push(m[1]!.trim());
  } else if (Array.isArray(value)) value.forEach((v) => refsDe(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => refsDe(v, out));
  return out;
};

test("N10: catálogo de 109 recetas con estructura, relevo, referencias y herramientas válidas", () => {
  assert.equal(agencySops.length, 109, "el catálogo tiene 109 recetas");
  const ids = new Set(agencySops.map((sop) => sop.id));
  assert.equal(ids.size, 109, "los identificadores son únicos");
  for (const sop of agencySops) {
    comprobarEstructura(sop, ids, true);
    const inputs = new Set(sop.inputs.map((input) => input.name));
    const vistos = new Set<string>();
    for (const step of sop.steps) {
      assert.ok(HERRAMIENTAS_V1.has(step.tool), `${sop.id}/${step.id}: herramienta desconocida ${step.tool}`);
      assert.ok(sop.allowedTools.includes(step.tool), `${sop.id}/${step.id}: fuera de allowedTools`);
      for (const ref of refsDe([step.params, (step as { when?: unknown }).when])) {
        const [root, field] = ref.split(".");
        if (root === "input") assert.ok(inputs.has(field ?? ""), `${sop.id}/${step.id}: input no declarado «${ref}»`);
        else if (root === "state") continue;
        else assert.ok(vistos.has(root ?? ""), `${sop.id}/${step.id}: referencia a paso inexistente o posterior «${ref}»`);
      }
      if (step.tool === "llm_generate") {
        const instruction = String((step.params as { instruction?: string }).instruction ?? "");
        assert.match(instruction, /No afirmes que se envió, publicó o cobró nada/, `${sop.id}/${step.id}: falta la prohibición de afirmar envío, publicación o cobro`);
      }
      if (step.tool === "prepare_email" || step.tool === "prepare_event") {
        // Lo que verá un cliente y pasa por el modelo lleva paso de revisión.
        if (sop.steps.some((s) => s.tool === "llm_generate")) {
          assert.ok(sop.steps.some((s) => s.id.startsWith("revis")), `${sop.id}: salida externa sin revisión`);
        }
      }
      vistos.add(step.id);
    }
    // Lo que sale hacia fuera es propuesta: prepare_email y prepare_event no envían por sí solos.
    for (const step of sop.steps.filter((s) => s.tool === "prepare_email")) {
      assert.ok(Array.isArray((step.params as { to?: unknown }).to), `${sop.id}/${step.id}: prepare_email sin destinatario`);
    }
  }
  for (const id of CON_CALCULO) {
    const sop = agencySops.find((s) => s.id === id);
    assert.ok(sop, `existe ${id}`);
    assert.ok(sop.steps.some((step) => step.tool === "calculate"), `${id}: debería calcular con calculate`);
  }
  // Todas las recetas tienen datos de ejemplo para ejecutarlas enteras.
  for (const sop of agencySops) {
    const muestra = MUESTRAS[sop.id];
    assert.ok(muestra, `hay muestra para ${sop.id}`);
    for (const input of sop.inputs) {
      if (input.required === false) continue;
      assert.ok(input.name in muestra!, `la muestra de ${sop.id} incluye el input obligatorio ${input.name}`);
    }
  }
  assert.equal(Object.keys(MUESTRAS).length, 109);
});

test("N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado", async (t) => {
  // Worker de navegador simulado en el borde para read_web (no hay navegador real en tests).
  const worker = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    res.writeHead(200, { "Content-Type": "application/json" });
    if (req.method === "POST" && req.url === "/sessions") {
      const input = JSON.parse(body || "{}") as { id?: string; url?: string };
      res.end(JSON.stringify({ id: input.id ?? "s1", title: "Página de ejemplo", url: input.url ?? "https://ejemplo.test", status: "active", updatedAt: new Date().toISOString() }));
    } else {
      res.end(JSON.stringify({ url: "https://ejemplo.test", title: "Página de ejemplo", text: "Texto de la página de ejemplo.", truncated: false }));
    }
  });
  worker.listen(0, "127.0.0.1");
  await once(worker, "listening");
  t.after(() => { worker.closeAllConnections(); worker.close(); });
  const address = worker.address() as { port: number };
  // investigar-leads va por el trabajador tipado de la campaña 18 (necesita fichas
  // aceptadas en Places): se comprueba aparte en esta prueba general.
  const casos = agencySops.filter((sop) => sop.id !== "investigar-leads").map((sop) => ({ id: sop.id, input: MUESTRAS[sop.id]! }));
  await ejecutarRecetas(t, casos, agencySops, async (h) => {
    const owner = `empresa-a:${h.ownerId}`;
    // investigar-leads exige el agente autorizado y activo de la empresa.
    await h.db.put(owner, "agent-roles", { id: "marcos", name: "Marcos", active: true, sops: ["investigar-leads"] });
    await h.db.put(owner, "business-records", { id: "lead-1", type: "lead", status: "new", client_id: "cli-1", amount: 10000, currency: "EUR" });
    await h.db.put(owner, "business-records", { id: "lead-2", type: "lead", status: "diagnostico" });
    await h.db.put(owner, "business-records", { id: "cli-1", type: "client", status: "activo", amount: 90000, currency: "EUR" });
    await h.db.put(owner, "business-records", { id: "fac-1", type: "invoice", status: "cobrada", client_id: "cli-1", amount: 90000, currency: "EUR" });
    await h.db.put(owner, "business-records", { id: "fac-2", type: "invoice", status: "pendiente", client_id: "cli-1", amount: 40000, currency: "EUR" });
  }, { workerUrl: `http://127.0.0.1:${address.port}`, workerToken: "test-worker-token" });
});

test("N10: investigar-leads arranca por su trabajador tipado y pide fichas aceptadas si no las hay", async (t) => {
  await modelFixture(t, () => ({ chunks: ["no debería llamarse"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  const sop = agencySops.find((s) => s.id === "investigar-leads");
  assert.ok(sop);
  await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
  await h.db.put(`empresa-a:${h.ownerId}`, "agent-roles", { id: "marcos", name: "Marcos", active: true, sops: ["investigar-leads"] });
  const task = await h.json<AgentTask>("a", "/api/sops/investigar-leads/run", {
    method: "POST",
    body: { input: { leadRefs: ["ficha-1"] }, idempotencyKey: "catalogo:investigar-leads" },
  });
  await h.server.agent.worker.tick();
  const detalle = await h.json<{ task: AgentTask & { error?: string; question?: string }; artifacts: unknown[] }>("a", `/api/agent/tasks/${task.id}`);
  assert.equal(detalle.task.status, "waiting_input", detalle.task.error ?? "");
  assert.match(String((detalle.task as { question?: string }).question ?? detalle.task.state?.question ?? ""), /fichas aceptadas/i);
});

test("N10: un dato obligatorio ausente falla con FALTA_DATO sin gastar modelo", async (t) => {
  const modelo = await modelFixture(t, () => ({ chunks: ["no debería llamarse"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  for (const id of ["preparar-campana", "negociar-condiciones", "preparar-factura", "preparar-contrato"]) {
    const sop = agencySops.find((s) => s.id === id);
    assert.ok(sop);
    await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
    const task = await h.json<AgentTask>("a", `/api/sops/${id}/run`, {
      method: "POST",
      body: { input: {}, idempotencyKey: `falta:${id}` },
    });
    await h.server.agent.worker.tick();
    const detalle = await h.json<{ task: AgentTask & { error?: string }; artifacts: unknown[] }>("a", `/api/agent/tasks/${task.id}`);
    assert.equal(detalle.task.status, "failed", `${id} falla sin datos`);
    assert.match(detalle.task.error ?? "", /FALTA_DATO/, `${id} explica el dato que falta`);
    assert.equal(detalle.artifacts.length, 0);
  }
  assert.equal(modelo.requests.length, 0);
});
