// FICHA_ARCHIVO_V1 - la ficha de un archivo: a mano o con IA. Enseña las tarjetas en las que se convierte para que los agentes la encuentren.
import { useEffect, useRef, useState } from "react";
import { txt, txtN } from "../../i18n";
import { Plus, Sparkles, X } from "lucide-react";
import { descartaPropuesta, escribeFicha, guardaFicha, leeFicha, type FichaVista } from "../../api/archivos";
import { estaVacia, tarjetasDe, TOPES, VACIA, type FichaArchivo } from "../../../../../packages/domain/src/ficha-archivo";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { claveDe, type Pieza } from "./modelo";
import "./ficha.css";

const LISTAS = [["temas", txt("Temas"), txt("Alquiler, obra")], ["personas", txt("Personas"), "Pilar Gómez"], ["empresas", txt("Empresas"), "Clínica Ruiz"], ["etiquetas", txt("Etiquetas"), "2026, firmado"], ["fechas", txt("Fechas"), txt("14 de marzo")]] as const;
/** Se escribe seguido, con comas. Al salir del campo se queda limpio. */
function Lista({ nombre, ayuda, valor, onCambio }: { nombre: string; ayuda: string; valor: string[]; onCambio: (v: string[]) => void }) {
  const junto = valor.join(", "), [texto, setTexto] = useState(junto), limpio = (s: string) => [...new Set(s.split(",").map((x) => x.trim().slice(0, TOPES.palabra)).filter(Boolean))].slice(0, TOPES.lista);
  useEffect(() => { setTexto((t) => limpio(t).join(", ") === junto ? t : junto); }, [junto]);
  return <label className="pz-field"><span>{nombre}</span><input value={texto} placeholder={ayuda} onChange={(e) => { setTexto(e.target.value); onCambio(limpio(e.target.value)); }} onBlur={() => setTexto(junto)} /></label>;
}
/** Lo que está a medias no se guarda: una tarjeta sin respuesta no sirve para nada. */
export const lista = (f: FichaArchivo): FichaArchivo => ({ ...f, resumen: f.resumen.trim(), tipo: f.tipo.trim(), datos: f.datos.filter((d) => d.nombre.trim() && d.valor.trim()), tarjetas: f.tarjetas.filter((t) => t.pregunta.trim().length > 2 && t.respuesta.trim()) });

export default function EditarFicha({ pieza, onClose, onGuardada }: { pieza: Pieza; onClose: () => void; onGuardada?: () => void }) {
  const clave = claveDe(pieza), [vista, setVista] = useState<FichaVista | null>(null), [f, setF] = useState<FichaArchivo>(VACIA), [apunte, setApunte] = useState(""), [mal, setMal] = useState(""), [dice, setDice] = useState(""), [ocupado, setOcupado] = useState<"ia" | "guarda" | null>(null), curso = useRef<AbortController | null>(null), [ver, setVer] = useState(false);
  useEffect(() => { const c = new AbortController(); leeFicha(clave, c.signal).then((v) => { setVista(v); setF(v.ficha ?? { ...VACIA, etiquetas: pieza.etiquetas }); }, (e) => { if (!c.signal.aborted) setMal(said(e)); }); return () => { c.abort(); curso.current?.abort(); }; }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  const pon = (x: Partial<FichaArchivo>) => { setF((v) => ({ ...v, ...x })); setDice(""); };
  const conIA = async () => {
    const c = curso.current = new AbortController(); setOcupado("ia"); setMal(""); setDice("");
    try { const r = await escribeFicha(clave, apunte.trim(), estaVacia(lista(f)) ? null : lista(f), c.signal); setF(r.ficha); setDice(txt("Repásala y guárdala.{quitado}{corto}", { quitado: r.quitado ? txtN(r.quitado, " He quitado {n} cosa que no sale en el archivo.", " He quitado {n} cosas que no salen en el archivo.") : "", corto: r.corto ? txt(" Es muy largo: he leído el principio y el final.") : "" })); }
    catch (e) { if (!c.signal.aborted) setMal(said(e)); } finally { if (curso.current === c) setOcupado(null); }
  };
  const guarda = async () => { if (!vista) return; setOcupado("guarda"); setMal(""); try { await guardaFicha(clave, vista.version, lista(f)); onGuardada?.(); onClose(); } catch (e) { setMal(said(e)); setOcupado(null); } };
  const tarjetas = tarjetasDe(pieza.nombre, lista(f)), quieto = ocupado !== null;
  return (
    <Hoja title={txt("Ficha")} onClose={onClose}>
      <p className="pz-quiet">{txt("De qué trata «")}{pieza.nombre}{txt("». Con ella, tus agentes lo encuentran y responden mejor.")}</p>
      {!vista && !mal && <p className="pz-quiet">{txt("Abriendo…")}</p>}
      {vista && !vista.mio && <p className="pt-nota">{txt("Es de otra persona: la ficha la escribe ella.")}</p>}
      {vista?.mio && <>
        {vista.propuesta && <section className="fa-propone"><p><b>{vista.propuesta.autor}</b> {" "}{txt("ha propuesto una ficha.")}</p><small>{vista.propuesta.ficha.resumen}</small><span><button type="button" className="pz-second" disabled={quieto} onClick={() => void descartaPropuesta(clave).then(setVista, (e) => setMal(said(e)))}>{txt("Descartar")}</button><button type="button" className="pz-second" disabled={quieto} onClick={() => { setF(vista.propuesta!.ficha); setDice(txt("Esto es lo de {autor}. Repásalo y guárdalo.", { autor: vista.propuesta!.autor })); }}>{txt("Verla")}</button></span></section>}
        <section className="fa-ia"><label className="pz-field"><span>{txt("Cuéntale algo, si quieres")}</span><input value={apunte} maxLength={4000} placeholder={txt("Es el escaparate de Navidad de Lola")} onChange={(e) => setApunte(e.target.value)} /></label>
          {ocupado === "ia" ? <button type="button" className="pt-lila" onClick={() => { curso.current?.abort(); setOcupado(null); }}><X size={19} aria-hidden="true" />{txt("Escribiendo… Parar")}</button> : <button type="button" className="pt-lila" disabled={quieto} onClick={() => void conIA()}><Sparkles size={19} aria-hidden="true" />{txt("Escribir con IA")}</button>}</section>
        {dice && <p className="pt-nota" role="status">{dice}</p>}{mal && <p className="pz-error" role="alert">{mal}</p>}
        <label className="pz-field"><span>{txt("De qué trata")}</span><textarea rows={3} value={f.resumen} maxLength={TOPES.resumen} onChange={(e) => pon({ resumen: e.target.value })} /></label>
        <label className="pz-field"><span>{txt("Qué es")}</span><input value={f.tipo} maxLength={TOPES.tipo} placeholder={txt("Contrato, factura, foto…")} onChange={(e) => pon({ tipo: e.target.value })} /></label>
        {LISTAS.map(([k, n, ayuda]) => <Lista key={k} nombre={n} ayuda={ayuda} valor={f[k]} onCambio={(v) => pon({ [k]: v })} />)}
        <div className="fa-filas"><h3>{txt("Datos")}</h3>{f.datos.map((d, i) => { const cambia = (x: Partial<typeof d>) => pon({ datos: f.datos.map((y, j) => j === i ? { ...y, ...x } : y) }); return <div key={i} className="fa-dato"><input aria-label={txt("Nombre del dato")} placeholder={txt("Renta")} value={d.nombre} maxLength={TOPES.palabra} onChange={(e) => cambia({ nombre: e.target.value })} /><input aria-label={txt("Valor")} placeholder="900 €" value={d.valor} maxLength={TOPES.valor} onChange={(e) => cambia({ valor: e.target.value })} /><button type="button" aria-label={txt("Quitar {nombre}", { nombre: d.nombre || "el dato" })} onClick={() => pon({ datos: f.datos.filter((_, j) => j !== i) })}><X size={18} /></button></div>; })}
          {f.datos.length < TOPES.datos && <button type="button" className="fa-mas" onClick={() => pon({ datos: [...f.datos, { nombre: "", valor: "" }] })}><Plus size={18} aria-hidden="true" />{txt("Añadir un dato")}</button>}</div>
        <div className="fa-filas"><h3>{txt("Preguntas que responde")}</h3>{f.tarjetas.map((t, i) => { const cambia = (x: Partial<typeof t>) => pon({ tarjetas: f.tarjetas.map((y, j) => j === i ? { ...y, ...x } : y) }); return <div key={i} className="fa-tarjeta"><input aria-label={txt("Pregunta")} placeholder={txt("¿Cuándo vence el contrato?")} value={t.pregunta} maxLength={TOPES.pregunta} onChange={(e) => cambia({ pregunta: e.target.value })} /><textarea aria-label={txt("Respuesta")} rows={2} placeholder={txt("El 14 de marzo de 2027.")} value={t.respuesta} maxLength={TOPES.respuesta} onChange={(e) => cambia({ respuesta: e.target.value })} />{t.cita && <small>{txt("Lo pone así: «")}{t.cita}»</small>}<button type="button" aria-label={txt("Quitar la pregunta")} onClick={() => pon({ tarjetas: f.tarjetas.filter((_, j) => j !== i) })}><X size={18} /></button></div>; })}
          {f.tarjetas.length < TOPES.tarjetas && <button type="button" className="fa-mas" onClick={() => pon({ tarjetas: [...f.tarjetas, { pregunta: "", respuesta: "" }] })}><Plus size={18} aria-hidden="true" />{txt("Añadir una pregunta")}</button>}</div>
        {tarjetas.length > 0 && <><button type="button" className="fa-mas" aria-expanded={ver} onClick={() => setVer(!ver)}>{ver ? txt("Ocultar") : txt("Ver")} {" "}{txt("las")}{" "}{tarjetas.length === 1 ? txt("tarjeta") : txtN(tarjetas.length, "{n} tarjeta", "{n} tarjetas")} {" "}{txt("para la IA")}</button>{ver && <ol className="fa-rag">{tarjetas.map((t, i) => <li key={i}><b>{t.titulo}</b><p>{t.texto}</p></li>)}</ol>}</>}
        <button type="button" className="pt-oro" disabled={quieto} onClick={() => void guarda()}>{ocupado === "guarda" ? txt("Guardando…") : txt("Guardar la ficha")}</button>
      </>}
      {mal && !vista && <p className="pz-error" role="alert">{mal}</p>}
    </Hoja>
  );
}
