// VISTAS_V1 - piezas que comparten las pantallas de cada aplicación, y lo que cada una recibe.
import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import type { Modulo, ModuloId, Valor } from "@agente/domain/fichas";
import type { Ficha } from "../../api/fichas";
import type { Contacto } from "./Extras";

export interface VistaProps {
  modulo: ModuloId; m: Modulo; /** Sin las archivadas. */ items: Ficha[]; names: ReadonlyMap<string, string>; clientes: Contacto[]; dirige: boolean; busy: boolean;
  onOpen: (f: Ficha) => void; onState: (f: Ficha, estado: string) => void; onData: (f: Ficha, datos: Record<string, Valor>) => void; onDone: (f: Ficha) => void; onAdd: (datos: Record<string, Valor>, estado?: string) => void; pide: ((text: string) => void) | null;
}
export const Bloque = ({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) => <section className="vi-bloque"><h2>{title}{extra && <small>{extra}</small>}</h2>{children}</section>;
export const Nada = ({ children }: { children: ReactNode }) => <p className="pz-quiet vi-nada">{children}</p>;
export const Aviso = ({ children }: { children: ReactNode }) => <span className="vi-aviso"><TriangleAlert size={15} aria-hidden="true" />{children}</span>;
