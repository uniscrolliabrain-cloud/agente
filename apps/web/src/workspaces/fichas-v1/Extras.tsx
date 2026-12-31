// FICHAS_V1 - lo que hace especial a cada sitio: avanzar, repetir, seguir pasos, recordar, publicar y enseñar al cliente.
// Todo lo lanza la persona con su dedo. Nada de aquí envía ni publica por su cuenta.
import { useState } from "react";
import { txt, local } from "../../i18n";
import { Check, Copy, ExternalLink, Link2, Mail, MessageCircle, Play, Send } from "lucide-react";
import { pasos, type Modulo } from "@agente/domain/fichas";
import { linkPortal, type Ficha } from "../../api/fichas";
import { useTalkTo } from "../../hooks/useTalkTo";
import { internacional, mensaje } from "./modelo";

export interface Contacto { id: string; nombre: string; telefono: string; correo: string }
const SITES: Record<string, string> = { Instagram: "https://www.instagram.com/", LinkedIn: "https://www.linkedin.com/feed/", TikTok: "https://www.tiktok.com/upload", YouTube: "https://studio.youtube.com/", Facebook: "https://www.facebook.com/", X: "https://x.com/", WhatsApp: "https://web.whatsapp.com/" };

export function Avance({ m, f }: { m: Modulo; f: Ficha }) {
  const va = Number(f.datos[m.progreso!.va] ?? 0), meta = Number(f.datos[m.progreso!.meta] ?? 0); if (!(meta > 0)) return null;
  const say = txt("{actual} de {meta}{unidad}", { actual: va.toLocaleString(local()), meta: meta.toLocaleString(local()), unidad: f.datos.unidad ? ` ${f.datos.unidad}` : "" });
  return <span className="fi-bar"><span role="progressbar" aria-valuemin={0} aria-valuemax={meta} aria-valuenow={Math.min(va, meta)} aria-label={say}><i style={{ width: `${Math.max(0, Math.min(100, va / meta * 100))}%` }} /></span><small>{say}</small></span>;
}
export function Extras({ m, ficha, dirige, locked, dirty, busy, tel, mail, onDone, onSaved, run }: { m: Modulo; ficha: Ficha; dirige: boolean; locked: boolean; dirty: boolean; busy: boolean; tel: string; mail: string; onDone: () => void; onSaved: (f: Ficha) => void; run: (job: () => Promise<void>) => Promise<void> }) {
  const talk = useTalkTo("laia"), [ticks, setTicks] = useState<ReadonlySet<number>>(new Set()), [said, setSaid] = useState(""), [link, setLink] = useState("");
  const text = mensaje(m, ficha), steps = m.id === "procedimientos" ? pasos(ficha) : [], off = busy || dirty, open = !m.cerrados.includes(ficha.estado);
  const copy = async (value: string, done: string) => { try { await navigator.clipboard.writeText(value); setSaid(done); } catch { setSaid(txt("No se ha podido copiar. Mantén pulsado el texto.")); } };
  const share = async (value: { text?: string; url?: string; title?: string }) => { try { await navigator.share(value); } catch { /* lo ha cerrado */ } };
  const pide = typeof ficha.datos.pide === "string" ? ficha.datos.pide : "", post = typeof ficha.datos.texto === "string" ? ficha.datos.texto : "", site = SITES[String(ficha.datos.red)];
  return <>
    {steps.length > 0 && <fieldset className="fi-steps" disabled={busy}><legend>{txt("Pasos ·")}{" "}{ticks.size} {" "}{txt("de")}{" "}{steps.length}</legend>{steps.map((s, i) => <label key={i}><input type="checkbox" checked={ticks.has(i)} onChange={(e) => setTicks((t) => { const n = new Set(t); if (e.target.checked) n.add(i); else n.delete(i); return n; })} /><span>{s}</span></label>)}</fieldset>}
    {m.repite && open && <div className="pz-wrap">
      {m.id === "automatizaciones" && pide && talk && <button type="button" className="pz-main" disabled={off} onClick={() => { onDone(); talk(pide); }}><Play size={16} /> {" "}{txt("Pedírselo a LAIA")}</button>}
      {(m.id !== "automatizaciones" || !pide || !talk) && !(locked && !dirige) && <button type="button" className="pz-main" disabled={off || (steps.length > 0 && ticks.size < steps.length)} onClick={onDone}><Check size={16} /> {steps.length ? txt("Lista terminada") : txt("Hecho hoy")}</button>}
    </div>}
    {text && open && (tel || mail) && <div className="pz-wrap">{tel && <a className="pz-second" target="_blank" rel="noreferrer" href={`https://wa.me/${internacional(tel)}?text=${encodeURIComponent(text)}`}><MessageCircle size={16} /> {m.id === "cobros" ? txt("Recordárselo por WhatsApp") : "WhatsApp"}</a>}{mail && m.id === "cobros" && <a className="pz-second" href={`mailto:${mail}?subject=${encodeURIComponent(ficha.nombre)}&body=${encodeURIComponent(text)}`}><Mail size={16} /> {" "}{txt("Recordárselo por correo")}</a>}</div>}
    {m.id === "redes" && post && open && <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => void copy(post, txt("Texto copiado. Pégalo al publicar."))}><Copy size={16} /> {" "}{txt("Copiar el texto")}</button>{"share" in navigator && <button type="button" className="pz-second" onClick={() => void share({ text: post })}><Send size={16} /> {" "}{txt("Compartir")}</button>}{site && <a className="pz-second" target="_blank" rel="noreferrer" href={site}><ExternalLink size={16} /> {" "}{txt("Abrir")}{" "}{String(ficha.datos.red)}</a>}</div>}
    {m.id === "portal" && dirige && <div className="fi-link">{ficha.estado !== "Abierto" ? <p className="pz-quiet">{txt("Cuando esté lista, ponla en «Abierto» y guarda. Entonces podrás darle el enlace a tu cliente.")}</p>
      : link ? <><p className="pz-quiet">{txt("Dale este enlace. Vale 90 días y no se vuelve a enseñar.")}</p><input readOnly value={link} aria-label={txt("Enlace para el cliente")} onFocus={(e) => e.target.select()} /><div className="pz-wrap"><button type="button" className="pz-main" onClick={() => void copy(link, txt("Enlace copiado."))}><Copy size={16} /> {" "}{txt("Copiar")}</button>{"share" in navigator && <button type="button" className="pz-second" onClick={() => void share({ title: ficha.nombre, url: link })}><Send size={16} /> {" "}{txt("Compartir")}</button>}<a className="pz-second" target="_blank" rel="noreferrer" href={link}>{txt("Verla")}</a></div></>
        : <><button type="button" className="pz-main" disabled={off} onClick={() => { setSaid(""); void run(async () => { const r = await linkPortal(ficha.id); setLink(`${location.origin}/portal#${r.llave}`); onSaved(r.ficha); }); }}><Link2 size={16} /> {" "}{txt("Crear enlace para el cliente")}</button><small className="pz-quiet">{txt("Si ya le diste uno, dejará de valer.")}</small></>}</div>}
    {said && <p className="pz-quiet" role="status">{said}</p>}
  </>;
}
