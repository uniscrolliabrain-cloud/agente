// MI_EMPRESA_V1 - las fichas de la empresa.
import { Boxes, FileSignature, Handshake, IdCard, Receipt, ShoppingCart, type LucideIcon } from "lucide-react";
import { MODULO_IDS, MODULOS, type ModuloId } from "@agente/domain/fichas";

const ICONS: Record<ModuloId, LucideIcon> = { clientes: Handshake, compras: ShoppingCart, gastos: Receipt, inventario: Boxes, contratos: FileSignature, personal: IdCard };
export const MI_EMPRESA: { id: ModuloId; label: string; icon: LucideIcon }[] = MODULO_IDS.map((id) => ({ id, label: MODULOS[id].nombre, icon: ICONS[id] }));
