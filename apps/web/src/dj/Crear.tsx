// MUSICA_IA_V1 - la hoja para crear una canción con IA. Dice lo que cuesta antes de pedirla.
import { txt, txtDato } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Sparkles, X } from "lucide-react";
import { SITIOS } from "./canciones";
import { encarga, ESTILOS, miraIa, olvida, recoge, type Encargo, type MusicaIa } from "./crea";
import type { SesionDJ } from "./sesion";

export function Crear({ s, falla, cierra }: { s: SesionDJ; falla: (x: unknown) => void; cierra: () => void }) {
  const [ia, setIa] = useState<MusicaIa | null>(null), [no, setNo] = useState(""), [nombre, setNombre] = useState(""), [que, setQue] = useState(""), [estilo, setEstilo] = useState(0), [canta, setCanta] = useState(false), [letra, setLetra] = useState(""), [minutos, setMinutos] = useState(3), [sitio, setSitio] = useState<string>("Fiesta"), [pide, setPide] = useState(false), [vivos, setVivos] = useState<Encargo[]>([]), vivo = useRef(true), donde = useRef(new Map<string, string>()), ocupados = useRef(new Set<string>()), fallaRef = useRef(falla); fallaRef.current = falla;
  useEffect(() => { vivo.current = true; miraIa().then((x) => { if (vivo.current) { setIa(x); setVivos(x.encargos); } }, (e: unknown) => { if (vivo.current) setNo(e instanceof Error ? e.message : txt("No hay conexión.")); }); return () => { vivo.current = false; }; }, []);
  // Mientras haya algo haciéndose, se pregunta cada pocos segundos. Lo que esté listo se guarda solo.
  useEffect(() => {
    if (!vivos.some((e) => e.estado !== "fallo")) return; const mira = async () => { for (const e of vivos) { if (e.estado === "fallo" || ocupados.current.has(e.id)) continue; ocupados.current.add(e.id); try { const r = await recoge(e.id); if (r.archivo) { const en = donde.current.get(e.id); await s.canciones.sube(r.archivo, { nombre: e.nombre, artista: txt("Con IA"), licencia: "ia", ...(en ? { sitios: [en] } : {}) }); await s.refresca(); fallaRef.current(new Error(txt("«{nombre}» ya está en tu música.", { nombre: e.nombre }))); void olvida(e.id).catch(() => undefined); if (vivo.current) setVivos((v) => v.filter((x) => x.id !== e.id)); } else if (r.estado === "fallo" && vivo.current) setVivos((v) => v.map((x) => x.id === e.id ? r : x)); } catch (x) { fallaRef.current(x); } finally { ocupados.current.delete(e.id); } } };
    const t = window.setInterval(() => void mira(), 4000); if (vivos.some((e) => e.estado === "lista")) void mira(); return () => window.clearInterval(t);
  }, [vivos, s]);
  const manda = async () => { setPide(true); try { const e = await encarga({ nombre: nombre.trim() || txt("Canción de {valor}", { valor: ESTILOS[estilo]![0] }), descripcion: `${ESTILOS[estilo]![1]}. ${que.trim()}`.trim(), instrumental: !canta, ...(canta && letra.trim() ? { letra: letra.trim() } : {}), minutos }); donde.current.set(e.id, sitio); setVivos((v) => [...v, e]); } catch (x) { falla(x); } finally { if (vivo.current) setPide(false); } };
  return <section className="dj-hoja" aria-label={txt("Crear una canción con IA")}><header><h2>{txt("Crear con IA")}</h2><button type="button" aria-label={txt("Cerrar")} onClick={cierra}><X size={20}/></button></header>
    {no || ia && !ia.encendida ? <p>{no || txt("Está en preparación: falta encender la IA del Estudio en el servidor.")}</p> : !ia ? <p>{txt("Mirando…")}</p> : <div className="dj-ficha">
      <label><span>{txt("Nombre")}</span><input value={nombre} maxLength={60} placeholder={txt("Noche en la orilla")} onChange={(e) => setNombre(e.target.value)}/></label>
      <fieldset><legend>{txt("Estilo")}</legend>{ESTILOS.map(([n], i) => <button key={n} type="button" aria-pressed={i === estilo} onClick={() => setEstilo(i)}>{n}</button>)}</fieldset>
      <label><span>{txt("Cómo la quieres")}</span><textarea value={que} rows={3} maxLength={1200} placeholder={txt("Alegre, con guitarra española y palmas, que vaya subiendo")} onChange={(e) => setQue(e.target.value)}/></label>
      <fieldset><legend>{txt("Voz")}</legend><button type="button" aria-pressed={!canta} onClick={() => setCanta(false)}>{txt("Solo música")}</button><button type="button" aria-pressed={canta} onClick={() => setCanta(true)}>{txt("Cantada")}</button></fieldset>
      {canta && <label><span>{txt("Letra")}</span><textarea value={letra} rows={4} maxLength={3000} placeholder={txt("Tu letra. Vacío, la inventa ella en español.")} onChange={(e) => setLetra(e.target.value)}/></label>}
      <fieldset><legend>{txt("Cuánto dura")}</legend>{[1, 2, 3, 4].map((n) => <button key={n} type="button" aria-pressed={minutos === n} onClick={() => setMinutos(n)}>{n}{" "}{txt("min")}</button>)}</fieldset>
      <fieldset><legend>{txt("Dónde suena en el juego")}</legend>{SITIOS.map((x) => <button key={x} type="button" aria-pressed={sitio === x} onClick={() => setSitio(x)}>{txtDato(x)}</button>)}</fieldset>
      <button type="button" className="dj-gordo" disabled={pide || vivos.filter((e) => e.estado === "haciendo").length >= 2} onClick={() => void manda()}>{pide ? <LoaderCircle size={18} className="dj-gira"/> : <Sparkles size={18}/>}{txt("Crear ·")}{" "}{Math.round(ia.precio * 100)}{" "}{txt("céntimos de dólar")}</button>
      <p>{txt("La hace")}{" "}{ia.modelo}{txt(". Tarda cerca de un minuto. Si cierras, se recoge al volver aquí en menos de una hora.")}</p></div>}
    {vivos.length > 0 && <ul>{vivos.map((e) => <li key={e.id}><div className="dj-tema"><button type="button" disabled><b>{e.nombre}</b><small>{e.estado === "fallo" ? e.fallo : e.estado === "lista" ? txt("Guardándola…") : txt("Haciéndola…")}</small></button>{e.estado === "fallo" ? <button type="button" aria-label={txt("Quitar {nombre}", { nombre: e.nombre })} onClick={() => { void olvida(e.id).catch(() => undefined); setVivos((v) => v.filter((x) => x.id !== e.id)); }}><X size={16}/></button> : <LoaderCircle size={18} className="dj-gira"/>}</div></li>)}</ul>}</section>;
}
