// PATRIMONIO_V1 - una propuesta de cambio: qué cambia, qué comprueba el kernel y la decisión de la persona.
import { useCallback, useEffect, useState } from "react";
import { txt, txtN } from "../../i18n";
import { ArrowRight, BarChart3, Braces, Check, Clock, FileText, Files, GitBranch, Hourglass, House, Image as ImageIcon, Quote, Share2, ShieldCheck, SlidersHorizontal, Sparkles, UserRound, X } from "lucide-react";
import { decidirPropuesta, elegirEnChoque, leerPropuesta, rechazarPropuesta, type Comprobacion, type EstadoPropuesta, type Propuesta as Datos } from "../../api/patrimonio";
import { dayOf } from "../drive-v1/modelo";
import { Foto, Hoja, Pantalla } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { extension, tipoDe } from "./modelo";
import { Cabeza } from "./piezas";

export const DICHO: Record<EstadoPropuesta, string> = { esperando: txt("Esperando al kernel"), fusionada: txt("Fusionada"), cambios_pedidos: txt("Cambios pedidos"), rechazada: txt("Rechazada"), incierta: txt("Sin confirmar") };
const NOMBRE: Record<Comprobacion["id"], string> = { identidad: txt("Identidad"), permiso: txt("Permiso"), procedencia: txt("Procedencia"), firma: txt("Firma del kernel") };
const ESTADO: Record<Comprobacion["estado"], string> = { ok: txt("OK"), espera: txt("En espera"), falla: txt("No pasa") };

export default function Propuesta({ id, onBack }: { id: string; onBack: () => void }) {
  const [p, setP] = useState<Datos | null>(null), [bad, setBad] = useState(""), [enviando, setEnviando] = useState(false), [pide, setPide] = useState(false), [motivo, setMotivo] = useState("");
  const lee = useCallback((signal?: AbortSignal) => leerPropuesta(id, signal).then((x) => { if (!signal?.aborted) { setP(x); setBad(""); } }, (e) => { if (!signal?.aborted) setBad(said(e)); }), [id]);
  useEffect(() => { const c = new AbortController(); void lee(c.signal); return () => c.abort(); }, [lee]);
  // Si falla el envío no se sabe si llegó: se vuelve a leer, nunca se repite solo.
  const decide = async (que: "aprobar" | "pedir_cambios") => { if (!p || enviando) return; setEnviando(true); setBad(""); try { setP(await decidirPropuesta(p, que, motivo.trim())); } catch (e) { const porque = said(e); await lee(); setBad(txt("{error} Mira cómo ha quedado antes de repetir.", { error: porque })); } finally { setEnviando(false); setPide(false); setMotivo(""); } };
  const haz = async (job: () => Promise<Datos>) => { if (enviando) return; setEnviando(true); setBad(""); try { setP(await job()); } catch (e) { const porque = said(e); await lee(); setBad(porque); } finally { setEnviando(false); } };
  const mas = p?.archivos.reduce((s, a) => s + a.mas, 0) ?? 0, menos = p?.archivos.reduce((s, a) => s + a.menos, 0) ?? 0;
  return (
    <Pantalla className="es-root pt-root">
      <Cabeza titulo={txt("Propuesta de cambio")} grande onBack={onBack} />
      <div className="pt-body pt-prop">
        {bad && <><p className="pz-error" role="alert">{bad}</p><button type="button" className="pz-second" onClick={() => void lee()}>{txt("Volver a leer")}</button></>}
        {!p && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
        {p && <>
          <div className="pt-lema"><p>{p.titulo}</p><span className="pt-estado" data-e={p.estado} role="status">{p.estado === "fusionada" ? <Check size={16} /> : <Clock size={16} />}{DICHO[p.estado]}</span></div>
          <p className="pt-ramas"><i><GitBranch size={19} /></i><b>{p.origen}</b><ArrowRight size={18} aria-label={txt("hacia")} /><House size={19} aria-hidden="true" /><b>{p.destino}</b></p>
          <p className="pt-quien"><span><Clock size={15} />{dayOf(p.creadaAt)}</span><span><UserRound size={15} />{p.autor}</span></p>

          <section className="pt-caja"><h2><i><BarChart3 size={18} /></i>{txt("Resumen")}</h2>
            <div className="pt-cifras"><p><Files size={22} /><b>{p.archivos.length}</b><small>{p.archivos.length === 1 ? txt("archivo") : txt("archivos")}</small></p><p><Sparkles size={22} /><b>{p.versionesNuevas}</b><small>{txt("versiones nuevas")}</small></p><p><Share2 size={22} /><b>{p.relaciones}</b><small>{txt("relaciones")}</small></p></div></section>

          <section className="pt-caja"><h2><i><Files size={18} /></i>{txt("Cambios por archivo")}<span className="pt-suma"><ins>+{mas}</ins><del>−{menos}</del></span></h2>
            <ul>{p.archivos.map((a) => { const corte = a.ruta.lastIndexOf("/"), nombre = a.ruta.slice(corte + 1), I = extension(nombre) === "json" ? Braces : tipoDe("", nombre) === "documentos" ? FileText : /\.(?:jpe?g|png|webp|gif|avif)$/i.test(nombre) ? ImageIcon : FileText; return <li key={a.ruta}><i data-oro={I === Braces || undefined}><I size={19} /></i><span><b>{nombre}</b><small>{a.ruta.slice(0, Math.max(0, corte))}</small></span>{a.mas + a.menos ? <><ins>+{a.mas}</ins><del>−{a.menos}</del></> : <small>{txt("sin líneas")}</small>}</li>; })}</ul></section>

          {Boolean(p.choques?.length) && <section className="pt-caja"><h2><i><GitBranch size={18} /></i>{txt("Elige qué queda")}</h2><ul>{p.choques!.map((c) => <li key={c.clave} style={{ flexWrap: "wrap" }}><span><b>{c.nombre}</b><small>{txt("Ha cambiado aquí y también en su sitio.")}</small></span><button type="button" className="pz-second" aria-pressed={c.elegida === "nuestra"} disabled={enviando || !p.puede.pedirCambios} onClick={() => void haz(() => elegirEnChoque(p.id, c.clave, "nuestra"))}>{c.elegida === "nuestra" && <Check size={16} />}{txt("Lo de ahora")}</button><button type="button" className="pz-second" aria-pressed={c.elegida === "suya"} disabled={enviando || !p.puede.pedirCambios} onClick={() => void haz(() => elegirEnChoque(p.id, c.clave, "suya"))}>{c.elegida === "suya" && <Check size={16} />}{txt("Lo propuesto")}</button></li>)}</ul></section>}
          {Boolean(p.fallos?.length) && <p className="pz-error" role="alert">{txt("Hay")}{" "}{p.fallos!.length === 1 ? txt("una cosa que no se ha podido guardar") : txtN(p.fallos!.length, "{n} cosa que no se ha podido guardar", "{n} cosas que no se han podido guardar")} {" "}{txt("en su sitio. Pulsa aprobar para seguir.")}</p>}

          {p.revisada && <section className="pt-caja pt-voz"><header><Foto agent={p.revisada.quien.toLowerCase()} name={p.revisada.quien} size={46} /><span><b>{p.revisada.quien}</b><small>{txt("Lo revisó")}{" "}{dayOf(p.revisada.at)}</small></span></header><blockquote><Quote size={17} aria-hidden="true" />{p.revisada.texto}</blockquote>{p.revisada.aprobada && <span className="pt-chip"><Check size={15} />{txt("Le parece bien")}</span>}</section>}

          <section className="pt-caja pt-kernel"><h2><ShieldCheck size={24} />{txt("Autorización del kernel")}</h2>
            <ul>{p.comprobaciones.map((c) => <li key={c.id} data-e={c.estado}><i>{c.estado === "ok" ? <Check size={16} /> : c.estado === "falla" ? <X size={16} /> : <Hourglass size={16} />}</i><span><b>{NOMBRE[c.id]}</b><small>{c.detalle}</small></span><strong>{ESTADO[c.estado]}</strong></li>)}</ul></section>

          {(p.puede.aprobar || p.puede.pedirCambios) && <div className="pt-decide">
            {p.puede.aprobar && <button type="button" className="pt-oro" disabled={enviando} onClick={() => void decide("aprobar")}>{enviando ? txt("Enviando…") : txt("Aprobar y fusionar")}<ArrowRight size={20} aria-hidden="true" /></button>}
            {p.puede.pedirCambios && <button type="button" className="pt-lila" disabled={enviando} onClick={() => setPide(true)}><SlidersHorizontal size={19} aria-hidden="true" />{txt("Pedir cambios")}</button>}
            {p.puede.pedirCambios && <button type="button" className="pz-second" disabled={enviando} onClick={() => { if (window.confirm(txt("¿Rechazar esta propuesta? No se cambia nada."))) void haz(() => rechazarPropuesta(p.id)); }}><X size={18} aria-hidden="true" />{txt("Rechazar")}</button>}
            <small>{txt("Tu sí llega al kernel. Se une cuando él lo firma.")}</small>
          </div>}
        </>}
      </div>
      {pide && <Hoja title={txt("Pedir cambios")} onClose={() => setPide(false)}><label className="pz-field"><span>{txt("Qué hay que cambiar")}</span><textarea rows={4} maxLength={2000} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></label><button type="button" className="pt-oro" disabled={!motivo.trim() || enviando} onClick={() => void decide("pedir_cambios")}>{txt("Enviar")}</button></Hoja>}
    </Pantalla>
  );
}
