// MI_EMPRESA_V1 - las fichas de la empresa y a dónde lleva cada aplicación del catálogo.
import { Boxes, FileSignature, Handshake, IdCard, Receipt, ShoppingCart, type LucideIcon } from "lucide-react";
import { MODULO_IDS, MODULOS, type ModuloId } from "@agente/domain/fichas";
import type { AppView } from "./SidebarV2";

const ICONS: Record<ModuloId, LucideIcon> = { clientes: Handshake, compras: ShoppingCart, gastos: Receipt, inventario: Boxes, contratos: FileSignature, personal: IdCard };
export const MI_EMPRESA: { id: ModuloId; label: string; icon: LucideIcon }[] = MODULO_IDS.map((id) => ({ id, label: MODULOS[id].nombre, icon: ICONS[id] }));

/** Cada aplicación abre una pantalla que ya funciona, o dice qué le falta. Ninguna finge. */
export const DESTINO: Readonly<Record<string, { va: AppView } | { falta: string }>> = {
  "01-gmail": { va: "correo" }, "02-whatsapp": { va: "whatsapp" }, "03-hubspot": { va: "clientes" }, "05-google-drive": { va: "drive" }, "06-google-calendar": { va: "agenda" }, "07-linear": { va: "tasks" }, "08-chatgpt": { va: "chat" }, "09-airtable": { va: "hojas" },
  "12-odoo-purchase": { va: "compras" }, "13-productive": { va: "projects" }, "15-docusign": { va: "contratos" }, "18-factorial": { va: "personal" }, "20-ramp": { va: "gastos" }, "26-odoo-inventory": { va: "inventario" }, "30-microsoft-entra": { va: "perfil" }, "32-notion": { va: "docs" }, "34-trello": { va: "tasks" }, "35-centro-mando": { va: "centro-mando" },
  "04-holded": { falta: "Para hacer facturas hay que conectar tu programa de facturas." }, "11-holded-tesoreria": { falta: "Hay que conectar tu banco." }, "21-stripe": { falta: "Hay que conectar tu cuenta de cobros." }, "24-shopify": { falta: "Hay que conectar tu tienda." },
  "22-canva": { falta: "Hay que conectar tu programa de diseño." }, "23-buffer": { falta: "Hay que conectar tus redes sociales." }, "14-zendesk": { falta: "Falta construir la atención a clientes." }, "25-intercom": { falta: "Falta construir la posventa." }, "31-suitedash": { falta: "Falta construir la entrada para tus clientes." },
  "10-perdoo": { falta: "Falta construir los objetivos." }, "16-n8n": { falta: "Falta construir las automatizaciones, y trabajarían solas: antes lo decides tú." }, "17-process-street": { falta: "Falta conectar los procedimientos de tu empresa." }, "19-personio": { falta: "Falta construir la selección de personas." },
  "27-maintainx": { falta: "Falta construir el mantenimiento." }, "28-odoo-manufacturing": { falta: "Falta construir la producción." }, "29-isms-online": { falta: "Falta construir el cumplimiento." }, "33-langsmith": { falta: "Lo que hacen los agentes se ve en Observabilidad." },
};
