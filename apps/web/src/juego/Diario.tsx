// «Mi diario»: contar el día hablando o escribiendo, y leer lo de otros días. Contesta Maya o Gonzo.
//
// DIARIO_JUEGO_V1 - aquí no se dice quién puede leerlo ni qué pasa con lo que se quita: eso se habla en casa (decisión del responsable).
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { guardaPagina, leeDiario, quitaPagina, type Pagina, type Quien } from "../api/juego";
import { VozDiario } from "./diario-voz";
import { CARAS, hora } from "./Piezas";
import { Ventana } from "./Ventana";

const ANIMOS = [["😵", txt("Fatal", undefined, "juego")], ["😕", txt("Regular", undefined, "juego")], ["😐", txt("Normal", undefined, "juego")], ["🙂", txt("Bien", undefined, "juego")], ["🤩", txt("Genial", undefined, "juego")]] as const, CABE = 6000;
const PISTAS = [txt("En el cole hoy", undefined, "juego") + " ", txt("Estoy estudiando", undefined, "juego") + " ", txt("Lo mejor del día ha sido", undefined, "juego") + " ", txt("Me ha dado rabia", undefined, "juego") + " "];
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");
/** Lo que se queda a medias al cerrar la ventana, de cada persona, mientras la app siga abierta. */
const aMedias = new Map<string, string>();

export default function Diario({ yo, cierra }: { yo: string; cierra: () => void }) {
  const [texto, setTexto] = useState(() => aMedias.get(yo) ?? ""), [animo, setAnimo] = useState<number | null>(null), [quien, setQuien] = useState<Quien>("maya"), [paginas, setPaginas] = useState<Pagina[] | null>(null), [oye, setOye] = useState<"no" | "abre" | "si" | "acaba">("no"), [guarda, setGuarda] = useState(false), [mal, setMal] = useState(""), [quita, setQuita] = useState<string | null>(null);
  const voz = useRef<VozDiario | null>(null), hablado = useRef(false), id = useRef(crypto.randomUUID()), nueva = useRef<HTMLLIElement>(null);
  useEffect(() => { const v = voz.current = new VozDiario((t) => { hablado.current = true; setTexto((a) => `${a}${a && !/\s$/.test(a) ? " " : ""}${t}`.slice(0, CABE)); }, () => setMal(txt("Una frase no se ha entendido. Puedes escribirla.", undefined, "juego"))); return () => { v.cierra(); voz.current = null; }; }, []);
  useEffect(() => { let vivo = true; leeDiario().then((r) => { if (vivo) setPaginas(r.paginas); }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, []);
  useEffect(() => { if (texto) aMedias.set(yo, texto); else aMedias.delete(yo); }, [yo, texto]);
  const micro = async () => {
    setMal("");
    if (oye === "si") { setOye("acaba"); await voz.current?.para(); setOye("no"); return; }
    setOye("abre"); try { await voz.current?.oye(); setOye("si"); } catch { setOye("no"); setMal(txt("No puedo abrir el micrófono. Dale permiso o escríbelo.", undefined, "juego")); }
  };
  const envia = async () => {
    setGuarda(true); setMal("");
    // Si falla, se repite con el mismo número: no puede salir dos veces.
    try { const p = await guardaPagina({ id: id.current, texto: texto.trim(), animo, quien }); id.current = crypto.randomUUID(); setPaginas((l) => [p, ...(l ?? []).filter((x) => x.id !== p.id)]); setTexto(""); setAnimo(null); if (hablado.current && p.respuesta) void voz.current?.di(p.quien, p.respuesta); hablado.current = false; requestAnimationFrame(() => nueva.current?.scrollIntoView({ block: "nearest" })); } catch (e) { setMal(dicho(e)); } finally { setGuarda(false); }
  };
  const fuera = async (p: string) => { setMal(""); try { await quitaPagina(p); setPaginas((l) => l && l.filter((x) => x.id !== p)); } catch (e) { setMal(dicho(e)); } finally { setQuita(null); } };
  const nombre = quien === "maya" ? "Maya" : "Gonzo", hablando = oye !== "no";
  return (
    <Ventana titulo={txt("Mi diario", undefined, "juego")} cierra={cierra}>
      <div className="jg-tipos" role="group" aria-label={txt("A quién se lo cuentas", undefined, "juego")}>{(["maya", "gonzo"] as const).map((q) => <button key={q} type="button" aria-pressed={q === quien} disabled={guarda} onClick={() => setQuien(q)}><img src={CARAS[q]} alt="" />{txt("A {nombre}", { nombre: q === "maya" ? "Maya" : "Gonzo" }, "juego")}</button>)}</div>
      <div className="jg-animos" role="group" aria-label={txt("¿Qué tal el día?", undefined, "juego")}>{ANIMOS.map(([cara, que], i) => <button key={que} type="button" aria-pressed={animo === i + 1} onClick={() => setAnimo(animo === i + 1 ? null : i + 1)}><span aria-hidden="true">{cara}</span><small>{que}</small></button>)}</div>
      <button type="button" className="jg-boton" data-oye={oye === "si" || undefined} disabled={oye === "abre" || oye === "acaba" || guarda} onClick={() => void micro()}>{oye === "si" ? <><Square size={18} fill="currentColor" aria-hidden="true" />{txt("Ya está", undefined, "juego")}</> : <><Mic size={20} aria-hidden="true" />{oye === "abre" ? txt("Abriendo…", undefined, "juego") : oye === "acaba" ? txt("Escribiendo…", undefined, "juego") : txt("Contarlo hablando", undefined, "juego")}</>}</button>
      {oye === "si" && <p className="jg-suave" role="status">{txt("Te escucho. Haz pausas y verás cómo se va escribiendo.", undefined, "juego")}</p>}
      <textarea rows={5} maxLength={CABE} value={texto} aria-label={txt("Lo que cuentas", undefined, "juego")} placeholder={txt("¿Qué has hecho en el cole? ¿Qué estás estudiando? ¿Qué ha molado hoy?", undefined, "juego")} onChange={(e) => setTexto(e.target.value)} />
      {!texto && !hablando && <div className="jg-tipos">{PISTAS.map((p) => <button key={p} type="button" onClick={() => setTexto(p)}>{p.trim()}…</button>)}</div>}
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <button type="button" className="jg-boton" disabled={!texto.trim() || hablando || guarda} onClick={() => void envia()}>{guarda ? txt("{nombre} lo está leyendo…", { nombre }, "juego") : txt("Guardar en mi diario", undefined, "juego")}</button>
      {paginas && paginas.length > 0 && <ul className="jg-paginas">{paginas.map((p, i) => <li key={p.id} ref={i ? undefined : nueva}>
        <header><small>{hora(p.at)}</small>{p.animo && <span role="img" aria-label={ANIMOS[p.animo - 1]![1]}>{ANIMOS[p.animo - 1]![0]}</span>}</header><p>{p.texto}</p>
        {p.respuesta && <div><img src={CARAS[p.quien]} alt={p.quien === "maya" ? "Maya" : "Gonzo"} /><p>{p.respuesta}</p><button type="button" className="jg-icono" aria-label={txt("Escuchar la respuesta", undefined, "juego")} onClick={() => void voz.current?.di(p.quien, p.respuesta!)}><Volume2 size={18} /></button></div>}
        <footer>{quita === p.id ? <><button type="button" className="jg-deshacer" onClick={() => void fuera(p.id)}>{txt("Sí, quitarla", undefined, "juego")}</button><button type="button" className="jg-deshacer" onClick={() => setQuita(null)}>{txt("Dejarla", undefined, "juego")}</button></> : <button type="button" className="jg-deshacer" onClick={() => setQuita(p.id)}>{txt("Quitar de mi diario", undefined, "juego")}</button>}</footer>
      </li>)}</ul>}
    </Ventana>);
}
