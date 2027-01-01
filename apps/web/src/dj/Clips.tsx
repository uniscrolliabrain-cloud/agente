// Tus clips de sonido, guardados en el servidor: subirlos, oírlos, compartirlos con El Mundo y, en la mesa, lanzarlos o ponerlos en un plato.
//
// CLIPS_V1 - es la misma lista en la mesa de DJ y en el Estudio. `s` es la mesa; sin ella, solo se guardan y se oyen.
import { txt } from "../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { AudioLines, Disc3, Globe, LoaderCircle, Lock, Pencil, Play, Square, Trash2, Upload } from "lucide-react";
import { borraClip, cambiaClip, duraDe, leeClips, sonidoDe, subeClip, type Clip } from "../api/clips";
import type { Lado } from "./motor";
import type { SesionDJ } from "./sesion";
import "./clips.css";

const pesa = (n: number) => n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace(".", ",")} MB`;
/** Hay móviles que no dicen cuánto dura: entonces decide lo que pesa. */
const esCancion = (dura: number, peso: number) => dura ? dura >= 30 : peso > 450_000;
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha podido ser.");
export default function Clips({ s, cierra }: { s?: SesionDJ; /** Al poner uno en un plato. */ cierra?: () => void }) {
  const [clips, setClips] = useState<Clip[] | null>(null), [puede, setPuede] = useState(false), [limpia, setLimpia] = useState(false), [parte, setParte] = useState(true), [lava, setLava] = useState(true), [va, setVa] = useState(""), [marcha, setMarcha] = useState(""), [mal, setMal] = useState(""), [suena, setSuena] = useState<string | null>(null), [borra, setBorra] = useState<string | null>(null), [nombra, setNombra] = useState<string | null>(null);
  const entra = useRef<HTMLInputElement>(null), oye = useRef<{ para(): void } | null>(null), guardados = useRef(new Map<string, Promise<File>>()), vivo = useRef(true);
  const lee = useCallback(() => leeClips().then((r) => { if (vivo.current) { setClips(r.clips); setPuede(r.comparte); setLimpia(r.limpia); for (const c of r.clips) s?.canciones.conoce(c); void s?.refresca(); } }, (e) => { if (vivo.current) setMal(dicho(e)); }), [s]);
  useEffect(() => { vivo.current = true; void lee(); return () => { vivo.current = false; oye.current?.para(); }; }, [lee]);
  const haz = async (que: string, f: () => Promise<unknown>) => { setVa(que); setMal(""); try { await f(); } catch (e) { if (vivo.current) setMal(dicho(e)); } finally { if (vivo.current) setVa(""); } };
  const trae = (c: Clip) => { if (s) return s.canciones.sonido(c); let f = guardados.current.get(c.id); if (!f) { f = sonidoDe(c); f.catch(() => guardados.current.delete(c.id)); guardados.current.set(c.id, f); } return f; };
  const mete = async (fs: FileList | null) => {
    const v = [...(fs ?? [])]; setMal(""); let fallo = "";
    for (const [i, f] of v.entries()) { setVa("sube"); setMarcha(txt("Subiendo {n} de {total}…", { n: i + 1, total: v.length })); try { const c = await subeClip(f, puede && parte, esCancion(await duraDe(f), f.size)); if (limpia && lava) { setMarcha(txt("Limpiando {n} de {total}…", { n: i + 1, total: v.length })); await cambiaClip(c.id, { limpio: true }).catch((e) => { fallo = txt("«{nombre}» está guardado sin limpiar: {fallo}", { nombre: c.nombre, fallo: dicho(e) }); }); } await lee(); } catch (e) { fallo = `«${f.name.slice(0, 40)}»: ${dicho(e)}`; } }
    if (vivo.current) { setVa(""); setMal(fallo); } if (entra.current) entra.current.value = "";
  };
  const toca = (c: Clip) => {
    oye.current?.para(); oye.current = null; if (suena === c.id) { setSuena(null); return; }
    const acaba = () => { if (vivo.current) setSuena((x) => x === c.id ? null : x); };
    // El dedo despierta el sonido ahora: si se espera a que baje el clip, el móvil ya no lo deja.
    if (s) void s.mesa.ctx.resume(); const audio = s ? null : new Audio();
    void haz(c.id, async () => { const f = await trae(c); if (!vivo.current) return; if (s) oye.current = await s.mesa.lanza(await f.arrayBuffer(), acaba); else { const url = URL.createObjectURL(f), para = () => { audio!.pause(); URL.revokeObjectURL(url); }; audio!.src = url; audio!.onended = () => { para(); acaba(); }; oye.current = { para }; await audio!.play(); } setSuena(c.id); });
  };
  const pon = (c: Clip, l: Lado) => void haz(c.id, async () => { await s!.pon(l, s!.canciones.conoce(c)); cierra?.(); });
  const cambia = (c: Clip, x: Parameters<typeof cambiaClip>[1]) => haz("cambia" + c.id, async () => { await cambiaClip(c.id, x); if (x.limpio !== undefined) { oye.current?.para(); setSuena(null); guardados.current.delete(c.id); } await lee(); });
  const enMarcha = va === "sube";
  return <div className="clips">
    <button type="button" className="clips-sube" disabled={Boolean(va)} onClick={() => entra.current?.click()}>{enMarcha ? <LoaderCircle size={18} className="clips-gira" /> : <Upload size={18} />}{enMarcha ? marcha : txt("Subir clips")}</button>
    <input ref={entra} type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus" multiple hidden onChange={(e) => void mete(e.target.files)} />
    {puede && <label className="clips-parte"><input type="checkbox" checked={parte} onChange={(e) => setParte(e.target.checked)} />{txt("Que salgan también en El Mundo")}</label>}
    {limpia && <label className="clips-parte"><input type="checkbox" checked={lava} onChange={(e) => setLava(e.target.checked)} />{txt("Quitar el soplo y subir el volumen")}</label>}
    <p>{txt("Se guardan en el servidor: los tienes en todos tus aparatos.")}{s ? " " + txt("El botón redondo los suelta encima de la mezcla. Con «Canción» salen también en la lista y los usa el DJ.") : ""}</p>
    {mal && <p role="alert" data-mal>{mal}</p>}{!clips && !mal && <p role="status">{txt("Un momento…")}</p>}{clips?.length === 0 && <p>{txt("Todavía no hay ninguno.")}</p>}
    <ul>{clips?.map((c) => <li key={c.id}>
      <div className="clips-uno"><button type="button" aria-label={suena === c.id ? txt("Parar {nombre}", { nombre: c.nombre }) : s ? txt("Lanzar {nombre}", { nombre: c.nombre }) : txt("Oír {nombre}", { nombre: c.nombre })} aria-pressed={suena === c.id} disabled={Boolean(va) && va !== c.id} onClick={() => toca(c)}>{va === c.id ? <LoaderCircle size={20} className="clips-gira" /> : suena === c.id ? <Square size={18} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
        <div><b>{c.nombre}</b><small>{pesa(c.tamano)}{c.estilo && ` · ${c.estilo}`}{c.limpio && " · " + txt("Limpio")}{c.mio ? c.compartido ? " · " + txt("También en El Mundo") : "" : " · " + txt("Compartido contigo")}</small></div></div>
      <div className="clips-mas">{s && (["a", "b"] as const).map((l) => <button key={l} type="button" data-lado={l} disabled={Boolean(va)} aria-label={txt("Poner {nombre} en el plato {plato}", { nombre: c.nombre, plato: l.toUpperCase() })} onClick={() => pon(c, l)}>{txt("Plato {plato}", { plato: l.toUpperCase() })}</button>)}
        {c.mio && <><button type="button" aria-label={c.cancion ? txt("Quitar {nombre} de las canciones de la mesa", { nombre: c.nombre }) : txt("Poner {nombre} entre las canciones de la mesa", { nombre: c.nombre })} aria-pressed={c.cancion} disabled={Boolean(va)} onClick={() => void cambia(c, { cancion: !c.cancion })}><Disc3 size={18} />{txt("Canción")}</button>{limpia && <button type="button" aria-pressed={c.limpio} disabled={Boolean(va)} onClick={() => void cambia(c, { limpio: !c.limpio })}>{va === "cambia" + c.id ? <LoaderCircle size={18} className="clips-gira" /> : <AudioLines size={18} />}{c.limpio ? txt("Limpio") : txt("Limpiar")}</button>}{puede && <button type="button" aria-label={c.compartido ? txt("Quitar {nombre} de El Mundo", { nombre: c.nombre }) : txt("Que {nombre} salga en El Mundo", { nombre: c.nombre })} aria-pressed={c.compartido} disabled={Boolean(va)} onClick={() => void cambia(c, { compartido: !c.compartido })}>{c.compartido ? <Globe size={18} /> : <Lock size={18} />}</button>}
          <button type="button" aria-label={txt("Cambiar o borrar {nombre}", { nombre: c.nombre })} aria-expanded={nombra === c.id} onClick={() => setNombra(nombra === c.id ? null : c.id)}><Pencil size={18} /></button></>}</div>
      {nombra === c.id && <form onSubmit={(e) => { e.preventDefault(); const nombre = String(new FormData(e.currentTarget).get("nombre") ?? "").trim(); const estilo = String(new FormData(e.currentTarget).get("estilo") ?? "").trim(); if (nombre) void cambia(c, { nombre, estilo }).then(() => setNombra(null)); }}><input name="nombre" aria-label={txt("Nombre del clip")} defaultValue={c.nombre} maxLength={100} autoFocus /><input name="estilo" aria-label={txt("Estilo")} placeholder={txt("Estilo: house, salsa…")} defaultValue={c.estilo} maxLength={40} /><button type="submit">{txt("Guardar")}</button><button type="button" aria-label={txt("Borrar {nombre}", { nombre: c.nombre })} aria-expanded={borra === c.id} onClick={() => setBorra(borra === c.id ? null : c.id)}><Trash2 size={18} /></button></form>}
      {borra === c.id && <div className="clips-seguro"><span>{txt("¿Borrar «{nombre}»?", { nombre: c.nombre })}</span><button type="button" data-rojo onClick={() => void haz("cambia", async () => { oye.current?.para(); await borraClip(c.id); s?.canciones.olvida(c.id); setBorra(null); await lee(); })}>{txt("Sí, borrar")}</button><button type="button" onClick={() => setBorra(null)}>{txt("No")}</button></div>}
    </li>)}</ul>
  </div>;
}
