import { APPS } from "./launcher-catalog";
import { WORKSPACES_BY_ID } from "./workspaces/scenarios";

const normalize = (value: string) => value.toLocaleLowerCase("es")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, " ").trim();

const ignored = new Set(["a", "al", "de", "del", "el", "en", "la", "las", "lo", "los", "me", "mi", "para", "por", "que", "quiero", "un", "una", "ver", "y"]);
const words = (value: string) => normalize(value).split(" ").filter(word => word && !ignored.has(word));

const concepts: Record<string, string> = {
  "04-holded": "emitir emitir factura facturas facturar vencimiento vencimientos impagada impagadas lo que me deben",
  "11-holded-tesoreria": "conciliar conciliacion caja banco saldo balance liquidez previsiones dinero",
  "21-stripe": "pago pagos cobrar cobro cobros reembolso devolucion",
  "03-hubspot": "crm prospecto prospectos lead leads oportunidades vender pipeline propuesta clientes",
  "14-zendesk": "ticket tickets incidencia incidencias reclamacion soporte responder atencion",
  "25-intercom": "posventa seguimiento retencion satisfaccion clientes que ya compraron",
  "02-whatsapp": "mensaje mensajes conversar conversaciones contactar cliente mensajes instantaneos",
  "01-gmail": "email emails mail correo correos bandeja remitente",
  "09-airtable": "base datos tabla tablas dataset filas hoja registros",
  "26-odoo-inventory": "stock existencias almacen inventario faltan unidades mercancia",
  "24-shopify": "ecommerce tienda pedidos envio ventas entrega catalogo fulfillment",
  "16-n8n": "workflow trigger flujos automatizacion automatizar",
  "17-process-street": "sop procedimiento protocolo pasos checklist",
  "30-microsoft-entra": "quien tiene acceso roles seguridad identidad permisos usuarios",
  "29-isms-online": "auditar cumplimiento controles evidencias riesgos",
  "18-factorial": "vacaciones ausencias turnos rrhh plantilla",
  "19-personio": "contratar seleccion vacantes candidatos entrevista",
  "06-google-calendar": "calendario agenda reunion reuniones disponibilidad cita",
  "34-trello": "kanban tablero tarjetas columnas organizar tareas",
  "05-google-drive": "documentos carpeta carpetas archivos buscar pdf",
  "33-langsmith": "diagnostico errores latencia traza trazas monitorizacion",
  "08-chatgpt": "asistente agente ia conversa pregunta explicame chat",
};

export const SEARCH_SUGGESTIONS = [
  "Facturas por cobrar",
  "Cuánto stock queda",
  "Seguimiento de clientes",
  "Revisar permisos",
];

const index = APPS.map(app => {
  const workspace = WORKSPACES_BY_ID.get(app.id);
  return {
    app,
    name: normalize(app.name),
    title: normalize(app.tagline),
    terms: new Set(words(`${app.name} ${app.tagline} ${app.category} ${workspace?.description ?? ""}`)),
    aliases: new Set(words(concepts[app.id] ?? "")),
  };
});

export function searchLauncher(query: string) {
  const phrase = normalize(query);
  const tokens = [...new Set(words(phrase))];
  if (!tokens.length) return phrase ? [] : APPS;
  return index.map(entry => {
    let score = entry.name === phrase ? 40 : entry.name.startsWith(phrase) ? 24 : entry.title.includes(phrase) ? 12 : 0;
    for (const token of tokens) {
      if (entry.aliases.has(token)) score += 8;
      else if (entry.terms.has(token)) score += 6;
      else if (token.length > 2 && [...entry.terms, ...entry.aliases].some(word => word.startsWith(token))) score += 2;
    }
    return { app: entry.app, score };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score).map(result => result.app);
}
