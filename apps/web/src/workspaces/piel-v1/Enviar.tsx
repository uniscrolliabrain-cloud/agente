// La ventana «Enviar»: a un agente, a una red social o a una zona de la mediateca. Nada sale sin que la persona lo toque.
//
// ENVIAR_V1 - al agente se le deja escrito en su chat, sin mandar; las redes se abren con el texto puesto y publica la persona.
import { useState } from "react";
import { Check, ChevronRight, Copy, Megaphone, Share2 } from "lucide-react";
import { createFicha } from "../../api/fichas";
import { uploadMedia, type Collection } from "../../api/mediateca";
import { useTeam } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { txt, txtDato } from "../../i18n";
import { PEOPLE } from "../agenda-v1/model";
import { comoArchivo, dicho, enlaceRed, paraAgente, REDES, zonas, type Envio } from "./envio";
import { Foto, Hoja } from "./Piel";
import { said } from "./Pedir";

type Parte = "agentes" | "redes" | "mediateca";
const PARTES: readonly (readonly [Parte, string])[] = [["agentes", txt("Mis agentes")], ["redes", txt("Redes")], ["mediateca", txt("Mediateca")]];
export default function Enviar({ envio, onClose }: { envio: Envio; onClose: () => void }) {
  const bridge = useAppBridge(), equipo = useTeam(), [parte, setParte] = useState<Parte>("agentes"), [hecho, setHecho] = useState<{ texto: string; a?: "redes" | "memory" } | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState("");
  const haz = async (que: string, job: () => Promise<void>) => { if (busy) return; setBusy(que); setBad(""); setHecho(null); try { await job(); } catch (e) { if (!(e instanceof DOMException && e.name === "AbortError")) setBad(said(e) || txt("No se ha podido enviar.")); } finally { setBusy(""); } };
  // LAIA siempre está; los demás, si el servidor dice que se puede hablar con ellos.
  const agentes = PEOPLE.flatMap((p) => { const talk = equipo?.find((t) => t.person === p.id)?.talk; return talk || p.id === "laia" ? [{ p, talk: talk ?? null }] : []; });
  const comparte = () => haz("app", async () => {
    const f = envio.archivo ? await envio.archivo() : null, con = f && navigator.canShare?.({ files: [f] }) ? { files: [f] } : {};
    await navigator.share({ title: envio.titulo, text: dicho(envio), ...(envio.enlace ? { url: envio.enlace } : {}), ...con });
  });
  const guarda = (id: Collection, label: string) => haz(id, async () => { await uploadMedia(await comoArchivo(envio), id, () => undefined, { title: envio.titulo.slice(0, 120) }); setHecho({ texto: txt("Guardado en {lugar}.", { lugar: txtDato(label) }), a: "memory" }); });
  return <Hoja title={txt("Enviar")} onClose={onClose}>
    <p className="en-que">{envio.titulo}</p>
    <nav className="es-tabs en-tabs" aria-label={txt("A dónde")}>{PARTES.map(([id, label]) => <button key={id} type="button" aria-current={parte === id ? "page" : undefined} onClick={() => { setParte(id); setBad(""); setHecho(null); }}>{label}</button>)}</nav>
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    {hecho && <div className="es-done" role="status"><div><Check size={17} aria-hidden="true" /> {hecho.texto}</div>{hecho.a && <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => { onClose(); bridge?.go(hecho.a!); }}>{txt("Verlo")}</button></div>}</div>}
    {parte === "agentes" && <><div className="en-caras">{agentes.map(({ p, talk }) => <button key={p.id} type="button" onClick={() => { onClose(); bridge?.talk(talk, paraAgente(envio)); }}><Foto agent={p.id} name={p.name} size={60} /><b>{p.name}</b><small>{p.area}</small></button>)}</div><p className="pz-quiet">{txt("Se abre su chat con esto escrito. Lo mandas tú.")}</p></>}
    {parte === "redes" && <div className="pz-list">
      {typeof navigator.share === "function" && <button type="button" disabled={Boolean(busy)} onClick={() => void comparte()}><span className="ac-chico"><Share2 size={18} /></span><span><b>{busy === "app" ? txt("Un momento…") : txt("Instagram, TikTok y más")}</b><small>{txt("Elige entre las aplicaciones de tu móvil")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>}
      {REDES.map(([id, label]) => <a key={id} href={enlaceRed(id, envio)} target="_blank" rel="noopener noreferrer"><span className="ac-chico en-letra">{label[0]}</span><span><b>{label}</b></span><ChevronRight size={18} aria-hidden="true" /></a>)}
      <button type="button" disabled={Boolean(busy)} onClick={() => void haz("ficha", async () => { await createFicha("redes", { id: crypto.randomUUID(), nombre: envio.titulo.slice(0, 160), datos: { texto: dicho(envio).slice(0, 4000) } }); setHecho({ texto: txt("Preparada en Redes."), a: "redes" }); })}><span className="ac-chico"><Megaphone size={18} /></span><span><b>{busy === "ficha" ? txt("Un momento…") : txt("Dejarla preparada")}</b><small>{txt("Se guarda en tu app Redes para más tarde")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>
      <button type="button" onClick={() => void haz("copia", async () => { await navigator.clipboard.writeText(dicho(envio)); setHecho({ texto: txt("Copiado.") }); })}><span className="ac-chico"><Copy size={18} /></span><span><b>{txt("Copiar el texto")}</b></span></button>
    </div>}
    {parte === "mediateca" && <div className="en-zonas">{zonas(envio.mime).map((z) => <button key={z.id} type="button" disabled={Boolean(busy)} onClick={() => void guarda(z.id, z.label)}><b>{txtDato(z.label)}</b><small>{busy === z.id ? txt("Guardando…") : txt("Guardar aquí")}</small></button>)}</div>}
  </Hoja>;
}
