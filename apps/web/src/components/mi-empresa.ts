// MI_EMPRESA_V1 - lo de la empresa que está siempre en el menú. Lo demás se abre desde Aplicaciones.
import { Boxes, FileSignature, Handshake, IdCard, Receipt, ShoppingCart, type LucideIcon } from "lucide-react";
import { MODULOS, type ModuloId } from "@agente/domain/fichas";
import { txtDato } from "../i18n";

const item = (id: ModuloId, icon: LucideIcon) => ({ id, label: txtDato(MODULOS[id].nombre), icon });
export const MI_EMPRESA: { id: ModuloId; label: string; icon: LucideIcon }[] = [item("clientes", Handshake), item("compras", ShoppingCart), item("gastos", Receipt), item("inventario", Boxes), item("contratos", FileSignature), item("personal", IdCard)];
