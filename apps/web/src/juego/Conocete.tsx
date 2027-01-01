// «Conócete»: seis cuestionarios para reírse y pensar un rato. Una pregunta cada vez y, al final, qué ha salido.
//
// CONOCETE_V1 - las preguntas y los resultados los trae el servidor (juego-conocete-datos.ts). Cada persona ve solo lo suyo.
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, MessageCircleMore, Repeat } from "lucide-react";
import { hazCuestionario, leeConocete, type Cuestionario, type Quien, type Salio } from "../api/juego";
import { Ventana } from "./Ventana";

const FOTOS = import.meta.glob<{ default: string }>("./img/conocete/*.webp", { eager: true, query: "?url" });
export const foto = (id: string) => FOTOS[`./img/conocete/${id}.webp`]?.default;
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");

export default function Conocete({ cierra, hablar }: { cierra: () => void; hablar: (quien: Quien, texto: string) => void }) {
  const [lista, setLista] = useState<Cuestionario[] | null>(null), [cual, setCual] = useState<string | null>(null), [dadas, setDadas] = useState<number[]>([]), [salio, setSalio] = useState<Salio | null>(null), [mal, setMal] = useState(""), [yendo, setYendo] = useState(false), arriba = useRef<HTMLDivElement>(null);
  useEffect(() => { let vivo = true; leeConocete().then((r) => { if (vivo) setLista(r.cuestionarios); }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, []);
  // Al cambiar de pregunta, el foco y la vista vuelven arriba.
  useEffect(() => { if (cual) { arriba.current?.focus({ preventScroll: true }); arriba.current?.scrollIntoView({ block: "start" }); } }, [cual, dadas.length, salio]);
  const q = lista?.find((x) => x.id === cual), abre = (x: Cuestionario, otraVez = false) => { setMal(""); setDadas([]); setCual(x.id); setSalio(otraVez ? null : x.resultado); };
  const acaba = async (respuestas: number[]) => {
    if (!q) return; setYendo(true); setMal("");
    try { const { resultado } = await hazCuestionario(q.id, respuestas); setSalio(resultado); setLista((l) => l && l.map((x) => x.id === q.id ? { ...x, resultado } : x)); } catch (e) { setMal(dicho(e)); } finally { setYendo(false); }
  };
  const responde = (n: number) => { if (!q || yendo) return; const r = [...dadas, n]; setDadas(r); if (r.length === q.preguntas.length) void acaba(r); };
  const pregunta = q?.preguntas[dadas.length];
  return (
    <Ventana titulo={txt("Conócete", undefined, "juego")} cierra={cierra}>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      {!lista && !mal && <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}
      {lista && !q && <><p>{txt("Seis cuestionarios cortos. No hay nota ni respuestas malas, y mañana te puede salir otra cosa.", undefined, "juego")}</p>
        <ul className="jg-pruebas">{lista.map((x) => <li key={x.id}><button type="button" onClick={() => abre(x)}><img src={foto(x.id)} alt="" loading="lazy" width={840} height={560} /><b>{x.titulo}</b><small>{x.resultado ? txt("Te salió: {nombre}", { nombre: x.resultado.nombre }, "juego") : x.lema}</small></button></li>)}</ul></>}
      {q && <div ref={arriba} tabIndex={-1} className="jg-prueba">
        <button type="button" className="jg-accion jg-volver" onClick={() => dadas.length && !salio ? setDadas(dadas.slice(0, -1)) : setCual(null)}><ArrowLeft size={17} aria-hidden="true" />{dadas.length && !salio ? txt("La de antes", undefined, "juego") : txt("Todos", undefined, "juego")}</button>
        {!salio && pregunta && <><small>{q.titulo} · {dadas.length + 1}{" "}{txt("de", undefined, "juego")}{" "}{q.preguntas.length}</small><h3>{pregunta.p}</h3><div className="jg-respuestas">{pregunta.r.map((r) => <button key={`${dadas.length}-${r.n}`} type="button" onClick={() => responde(r.n)}>{r.texto}</button>)}</div></>}
        {!salio && !pregunta && (yendo ? <p className="jg-suave" role="status">{txt("Echando cuentas…", undefined, "juego")}</p> : <button type="button" className="jg-boton" onClick={() => void acaba(dadas)}>{txt("Probar otra vez", undefined, "juego")}</button>)}
        {salio && <><img src={foto(q.id)} alt="" width={840} height={560} /><small>{q.titulo}</small><h3>{salio.nombre}</h3>
          <p>{salio.dice}{salio.segundo && " " + txt("Y con un toque de «{segundo}».", { segundo: salio.segundo }, "juego")}</p>
          <dl><dt>{txt("Lo bueno", undefined, "juego")}</dt><dd>{salio.bien}</dd><dt>{txt("Ojo con", undefined, "juego")}</dt><dd>{salio.ojo}</dd><dt>{txt("Pruébalo", undefined, "juego")}</dt><dd>{salio.prueba}</dd></dl>
          <p className="jg-suave">{txt("Es un juego, no una etiqueta. Quien más sabe de ti sigues siendo tú.", undefined, "juego")}</p>
          <div className="jg-tipos"><button type="button" onClick={() => hablar(q.quien, q.pregunta)}><MessageCircleMore size={17} aria-hidden="true" />{" "}{txt("Seguir con", undefined, "juego")}{" "}{q.quien === "maya" ? "Maya" : "Gonzo"}</button><button type="button" onClick={() => abre(q, true)}><Repeat size={17} aria-hidden="true" />{" "}{txt("Hacerlo otra vez", undefined, "juego")}</button></div></>}
      </div>}
    </Ventana>);
}
