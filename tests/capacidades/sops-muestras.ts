// SOP_CATALOGO_N10_V1 - datos de ejemplo de las 109 recetas y su ejecución entera, por mitades.
// Va en dos archivos de prueba porque cada archivo tiene un tope de 60 segundos y una sola pasada lo rozaba.
import { once } from "node:events";
import { createServer } from "node:http";
import type { TestContext } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";

export const MUESTRAS: Record<string, Record<string, unknown>> = {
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

/** Entre las dos mitades corren todas las recetas, una vez cada una. */
export async function ejecutarMitad(t: TestContext, mitad: 1 | 2) {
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
  const todas = agencySops.filter((sop) => sop.id !== "investigar-leads").map((sop) => ({ id: sop.id, input: MUESTRAS[sop.id]! }));
  const corte = Math.ceil(todas.length / 2), casos = mitad === 1 ? todas.slice(0, corte) : todas.slice(corte);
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
}
