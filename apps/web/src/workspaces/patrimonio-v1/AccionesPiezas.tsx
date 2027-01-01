// El botón de crear, editar, borrar y enviar para las piezas del patrimonio: las de Drive y las de la empresa.
import { changeItem, openItem } from "../../api/espacio";
import { AVISO_PAPELERA, tiraArchivo } from "../../api/papelera";
import { envioDe } from "../drive-v1/enviar";
import Acciones from "../piel-v1/Acciones";
import { deDireccion, type Envio } from "../piel-v1/envio";
import type { Pieza } from "./modelo";
import { txt } from "../../i18n";

async function envio(p: Pieza): Promise<Envio> {
  if (p.origen === "drive") return envioDe(await openItem({ id: p.id, de: p.de }));
  return { titulo: p.nombre, texto: txt("Está en la mediateca de la empresa: «{nombre}».", { nombre: p.nombre }), mime: p.mime, ...(p.url ? { archivo: deDireccion(p.url, p.nombre, p.mime) } : {}) };
}
export default function AccionesPiezas({ piezas, crear, onEditar, onCambio }: { piezas: readonly Pieza[]; crear: { dice: string; haz: () => void }; onEditar: (p: Pieza) => void; onCambio: () => void }) {
  const de = (clave: string) => piezas.find((p) => p.clave === clave)!;
  return <Acciones nombre={txt("el patrimonio")} crear={crear} cosas={piezas.map((p) => ({ id: p.clave, nombre: p.nombre, detalle: p.origen === "drive" ? txt("Tu Drive") : "Mediateca" }))} editar={(k) => onEditar(de(k))}
    borrar={{ vale: (k) => !de(k).de, aviso: (c) => de(c.id).origen === "drive" ? txt("Va a la papelera de tu Drive. Desde ahí puedes recuperarlo.") : AVISO_PAPELERA, haz: async (k) => { const p = de(k); await (p.origen === "drive" ? changeItem(p.id, { papelera: true }) : tiraArchivo(p.id)); onCambio(); } }} enviar={(k) => envio(de(k))} />;
}
