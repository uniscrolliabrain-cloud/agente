// CHAT_UX_V2_CONTENT - copy de los chips, alineado con ChatPanel.
// Los roles y la cronología se leen de sus componentes reales.
import { txt } from "../../i18n";
export type ChatChip = { id: string; label: string; prompt: string };

export const CHIPS_DEFAULT: ChatChip[] = [
  { id: "resumen", label: txt("Resumen de mi negocio"), prompt: txt("Dame un resumen de mi negocio.") },
  { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  { id: "doc", label: txt("Analizar un documento"), prompt: txt("Analiza el ultimo documento que he subido.") },
];

export const CHIPS_BY_ROLE: Record<string, ChatChip[]> = {
  legal: [
    { id: "clausula", label: txt("Revisar una clausula"), prompt: txt("Revisa la clausula del ultimo contrato.") },
    { id: "riesgo", label: txt("Analizar riesgo legal"), prompt: txt("Analiza los riesgos legales del ultimo documento.") },
    { id: "resumen", label: txt("Resumen de mi negocio"), prompt: txt("Dame un resumen de mi negocio.") },
  ],
  finanzas: [
    { id: "gastos", label: txt("Resumen de gastos"), prompt: txt("Dame un resumen de gastos del mes.") },
    { id: "factura", label: txt("Revisar una factura"), prompt: txt("Revisa la ultima factura que he subido.") },
    { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  ],
  comercial: [
    { id: "lead", label: txt("Analizar un lead"), prompt: txt("Analiza el ultimo lead que ha entrado.") },
    { id: "propuesta", label: txt("Preparar propuesta"), prompt: txt("Prepara una propuesta comercial.") },
    { id: "email", label: txt("Redactar un email"), prompt: txt("Redacta un email profesional.") },
  ],
  marketing: [
    { id: "campana", label: txt("Resumen de campana"), prompt: txt("Dame un resumen de la ultima campana.") },
    { id: "post", label: txt("Preparar un post"), prompt: txt("Prepara un post para redes.") },
    { id: "doc", label: txt("Analizar un documento"), prompt: txt("Analiza el ultimo documento que he subido.") },
  ],
};

/** Ideas rápidas que antes ocupaban el panel: viven en Opciones del chat. */
export const SIDE_CHAT_IDEAS = [
  txt("¿Qué tengo pendiente hoy?"),
  txt("Resume el estado del equipo"),
  txt("Prepara un email para un cliente"),
].map((prompt) => ({ id: prompt, label: prompt, prompt }));
