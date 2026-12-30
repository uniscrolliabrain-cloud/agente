// El botón de crear, editar, borrar y enviar para las piezas del patrimonio: las de Drive y las de la empresa.
import { changeItem, openItem } from "../../api/espacio";
import { envioDe } from "../drive-v1/enviar";
import Acciones from "../piel-v1/Acciones";
import { deDireccion, type Envio } from "../piel-v1/envio";
import type { Pieza } from "./modelo";

async function envio(p: Pieza): Promise<Envio> {
  if (p.origen === "drive") return envioDe(await openItem({ id: p.id, de: p.de }));
  return { titulo: p.nombre, texto: `Está en la mediateca de la empresa: «${p.nombre}».`, mime: p.mime, ...(p.url ? { archivo: deDireccion(p.url, p.nombre, p.mime) } : {}) };
}
export default function AccionesPiezas({ piezas, crear, onEditar, onCambio }: { piezas: readonly Pieza[]; crear: { dice: string; haz: () => void }; onEditar: (p: Pieza) => void; onCambio: () => void }) {
  const de = (clave: string) => piezas.find((p) => p.clave === clave)!;
  return <Acciones nombre="el patrimonio" crear={crear} cosas={piezas.map((p) => ({ id: p.clave, nombre: p.nombre, detalle: p.origen === "drive" ? "Tu Drive" : "Mediateca" }))} editar={(k) => onEditar(de(k))}
    borrar={{ vale: (k) => de(k).origen === "drive" && !de(k).de, aviso: () => "Va a la papelera de tu Drive. Desde ahí puedes recuperarlo.", haz: async (k) => { await changeItem(de(k).id, { papelera: true }); onCambio(); } }} enviar={(k) => envio(de(k))} />;
}
