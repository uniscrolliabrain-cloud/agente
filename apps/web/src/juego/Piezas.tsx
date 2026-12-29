// Piezas que comparten la portada y las pantallas del espacio de juegos: la cara de cada persona, las de los agentes, la hora y un mensaje.
import type { Casa as Datos, Mensaje, Persona, Quien } from "../api/juego";
import gonzo from "./img/gonzo.webp";
import maya from "./img/maya.webp";

export const CARAS: Record<Quien, string> = { maya, gonzo };
export const hora = (at: string) => { const d = new Date(at), hoy = d.toDateString() === new Date().toDateString(); return new Intl.DateTimeFormat("es-ES", hoy ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d); };
export function Cara({ persona, size = 44 }: { persona?: Persona | undefined; size?: number }) {
  return <span className="jg-cara" style={{ width: size, height: size, fontSize: size * .42 }}>{persona?.foto ? <img src={persona.foto} alt="" /> : <b aria-hidden="true">{(persona?.nombre.trim()[0] ?? "·").toUpperCase()}</b>}{persona?.enLinea && <i role="img" aria-label="En línea" />}</span>;
}
export function Globo({ m, casa }: { m: Mensaje; casa: Datos }) {
  const de = casa.personas.find((p) => p.id === m.de), mio = m.de === casa.yo;
  return <div className="jg-globo" data-mio={mio || undefined}><Cara persona={de} size={34} /><div><p>{m.texto}</p><small>{de?.nombre.split(" ")[0] ?? "Alguien"} • {hora(m.at)}</small></div></div>;
}
