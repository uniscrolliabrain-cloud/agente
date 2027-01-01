// La ventanita de ajedrez: el tablero y, al lado, la charla con quien enseña. El otro juega en contra.
//
// AJEDREZ_V1 - se mueve tocando o escribiendo la jugada. Antes de mover, el cálculo mira si hay algo bastante mejor; si lo hay,
// el tutor avisa y da una pista. A veces deja fallar y lo explica después. Solo lo que no es una jugada va a la IA.
import { txt } from "../i18n";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Lightbulb, Play, SendHorizontal, Settings2, Undo2 } from "lucide-react";
import { alEspanol, apuntada, esNo, esSi } from "./ajedrez-habla";
import { di } from "../../../../packages/domain/src/ajedrez/habla";
import { lee } from "../../../../packages/domain/src/ajedrez/lee";
import type { Analisis } from "../../../../packages/domain/src/ajedrez/motor";
import { a, clave, corona, de, enJaque, legales, NOMBRE, rehace, rey, type Fin, type Jugada, type Posicion } from "../../../../packages/domain/src/ajedrez/reglas";
import { apertura, escritas, hablada, type Tema } from "../../../../packages/domain/src/ajedrez/temas";
import { avisa, aviso, chiva, comenta, cuentaRival, explicaFallo, opina, pista, pistaDe, valora, type Valor } from "../../../../packages/domain/src/ajedrez/tutor";
import { fotoMuro } from "./fotos-muro";
import { guardaAjedrez, hablaAjedrez, leeAjedrez, type PartidaAjedrez, type Quien } from "../api/juego";
import { Calculo } from "./ajedrez-calculo";
import { CARAS } from "./Piezas";
import Tablero from "./Tablero";

const NOMBRES: Record<Quien, string> = { maya: "Maya", gonzo: "Gonzo" }, NIVEL = { facil: txt("Fácil", undefined, "juego"), normal: txt("Normal", undefined, "juego"), dificil: txt("Difícil", undefined, "juego") } as const;
const NUEVA: PartidaAjedrez = { jugadas: [], blancas: true, nivel: "facil", tutor: "maya" };
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");
interface Frase { id: number; mia: boolean; texto: string }
/** Lo que está en el aire: una jugada avisada, una duda sobre ella, o elegir entre varias. */
type Espera = { que: "aviso" | "duda"; m: Jugada; v: Valor } | { que: "cual"; cuales: Jugada[] };
const seAcaba = (fin: Fin, gano: boolean, rival: string) => fin === "mate" ? gano ? txt("¡Jaque mate! Has ganado a {rival}. GG.", { rival }, "juego") : txt("Jaque mate de {rival}. Vuelve atrás y busca dónde se torció, o pide la revancha.", { rival }, "juego") : txt("Tablas: {por}.", { por: { ahogado: txt("a quien le toca no le queda ninguna jugada, pero no está en jaque. Se llama ahogado", undefined, "juego"), repetida: txt("la misma posición ha salido tres veces", undefined, "juego"), cincuenta: txt("lleváis cincuenta jugadas sin comer nada ni mover un peón", undefined, "juego"), material: txt("con las piezas que quedan nadie puede dar mate", undefined, "juego") }[fin] }, "juego");

export default function Ajedrez({ cierra }: { cierra: () => void }) {
  const [x, setX] = useState<PartidaAjedrez | null>(null), [mal, setMal] = useState(""), [frases, setFrases] = useState<Frase[]>([]), [texto, setTexto] = useState(""), [elegida, setElegida] = useState<number | null>(null), [espera, setEspera] = useState<Espera | null>(null), [ocupado, setOcupado] = useState<"" | "rival" | "tutor" | "mira">(""), [ajustes, setAjustes] = useState(false);
  const calculo = useMemo(() => new Calculo(), []), vez = useRef(0), n = useRef(0), pistas = useRef(0), avisos = useRef(0), dejado = useRef(false), sabidos = useRef(new Set<Tema>()), mirado = useRef<{ de: string; da: Promise<Analisis> } | null>(null), corta = useRef<AbortController | null>(null), fin = useRef<HTMLDivElement>(null), caja = useRef<HTMLDivElement>(null);
  const dice = useCallback((t: string, mia = false) => setFrases((f) => [...f, { id: ++n.current, mia, texto: t }].slice(-60)), []);
  const partida = useMemo(() => rehace(x?.jugadas ?? [])!, [x?.jugadas]), { p } = partida, tutor = x?.tutor ?? "maya", rival: Quien = tutor === "maya" ? "gonzo" : "maya", R = NOMBRES[rival], yo = x?.blancas === false ? -1 : 1, mia = Boolean(x) && !partida.fin && p.turno === yo;

  useEffect(() => { let vivo = true; leeAjedrez().then((r) => { if (!vivo) return; const v = r.partida && rehace(r.partida.jugadas) ? r.partida : NUEVA; setX(v); dice(v.jugadas.length ? txt("Aquí sigue la partida, como la dejaste. Te toca pensar.", undefined, "juego") : saluda(v)); }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, [dice]);
  // Al cerrar se para todo: nada sigue calculando ni contestando a una ventana que ya no está.
  useEffect(() => { caja.current?.focus(); return () => { vez.current++; corta.current?.abort(); calculo.cierra(); }; }, [calculo]);
  // En toda la ventana: al cambiar los botones, el foco se puede quedar fuera.
  useEffect(() => { const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cierra(); }; window.addEventListener("keydown", tecla); return () => window.removeEventListener("keydown", tecla); }, [cierra]);
  useEffect(() => { fin.current?.scrollIntoView({ block: "nearest" }); }, [frases, espera, ocupado]);
  const guarda = useCallback((v: PartidaAjedrez) => { setX(v); guardaAjedrez(v).then(() => setMal(""), () => setMal(txt("La partida no se ha podido guardar. Puedes seguir jugando.", undefined, "juego"))); }, []);
  /** Las cuentas de la posición: se empiezan en cuanto toca mover, así el aviso sale al momento. */
  const mira = useCallback((jugadas: string[]) => { const k = jugadas.join(); if (mirado.current?.de !== k) mirado.current = { de: k, da: calculo.mira(jugadas) }; return mirado.current.da; }, [calculo]);

  const mueveRival = useCallback(async (v: PartidaAjedrez, fallo?: { p: Posicion; m: Jugada; mejor: Jugada; castigo: Jugada | null; avisada: boolean }) => {
    const yoVez = vez.current, q = rehace(v.jugadas)!; if (q.fin) return; setOcupado("rival");
    try {
      const [m] = await Promise.all([calculo.juega(v.jugadas, v.nivel), new Promise((r) => setTimeout(r, 700))]); if (vez.current !== yoVez) return;
      const w = { ...v, jugadas: [...v.jugadas, clave(m)] }, z = rehace(w.jugadas)!, quien = NOMBRES[v.tutor === "maya" ? "gonzo" : "maya"]; guarda(w); pistas.current = 0;
      dice(fallo && fallo.castigo === m ? `${quien}: ${hablada(q.p, m)}.` : cuentaRival(q.p, m, quien, apertura(escritas(z.antes, z.jugadas)), sabidos.current)); if (z.fin) dice(seAcaba(z.fin, false, quien)); else void mira(w.jugadas).catch(() => undefined);
      if (fallo) dice(explicaFallo(fallo.p, fallo.m, fallo.mejor, fallo.castigo, m, quien, fallo.avisada));
    } catch (e) { if (vez.current === yoVez) setMal(dicho(e)); } finally { if (vez.current === yoVez) setOcupado(""); }
  }, [calculo, dice, guarda, mira]);
  // Si le toca al rival al abrir o al empezar con negras, mueve.
  const pendiente = Boolean(x) && !partida.fin && !mia && !ocupado && !mal;
  useEffect(() => { if (pendiente && x) void mueveRival(x); }, [pendiente]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mia && x) void mira(x.jugadas).catch(() => undefined); }, [mia, x, mira]);

  const propone = async (m: Jugada, como: "mueve" | "igual" | "duda" = "mueve") => {
    if (!x || !mia || ocupado) return; const yoVez = vez.current; setElegida(null); setEspera(null); setOcupado("mira"); setMal("");
    try {
      const { opciones } = await mira(x.jugadas), v = valora(opciones, m), flojea = v.mate || v.grado === "fallo" || v.grado === "gordo", tras = [...x.jugadas, clave(m)], z = rehace(tras)!;
      const castigo = flojea && !z.fin ? (await calculo.mira(tras, 300)).opciones[0]?.m ?? null : null; if (vez.current !== yoVez) return;
      if (como === "duda") { dice(opina(v)); setEspera({ que: "duda", m, v }); return; }
      if (como === "mueve" && avisa(v, dejado.current)) { dejado.current = false; pistas.current = Math.max(1, pistas.current); dice(aviso(p, m, v, castigo, R, avisos.current++)); setEspera({ que: "aviso", m, v }); return; }
      if (flojea && como === "mueve") dejado.current = true;
      const w = { ...x, jugadas: tras }, cuenta = comenta(p, m, v.grado, apertura(escritas(z.antes, z.jugadas)), sabidos.current); guarda(w); if (cuenta) dice(cuenta); if (z.fin) { if (z.fin !== "mate" || !cuenta) dice(seAcaba(z.fin, true, R)); else dice(txt("Has ganado a {rival}. GG.", { rival: R }, "juego")); return; }
      void mueveRival(w, flojea ? { p, m, mejor: v.mejor, castigo, avisada: como === "igual" } : undefined); return "sigue";
    } catch (e) { if (vez.current === yoVez) setMal(dicho(e)); } finally { if (vez.current === yoVez) setOcupado((o) => o === "mira" ? "" : o); }
    return undefined;
  };
  const damePista = async () => { if (!x || !mia || ocupado) return; const yoVez = vez.current; setMal(""); try { const { opciones } = await mira(x.jugadas); if (vez.current === yoVez) dice(pista(pistaDe(p, opciones[0]!.m), pistas.current++)); } catch (e) { setMal(dicho(e)); } };
  /** Vuelve a la última vez que le tocaba a quien aprende. */
  const atras = () => { if (!x || !x.jugadas.length) return; let k = x.jugadas.length - 1; while (k > 0 && (k % 2 === 0 ? 1 : -1) !== yo) k--; if ((k % 2 === 0 ? 1 : -1) !== yo) return; vez.current++; corta.current?.abort(); setOcupado(""); setEspera(null); setElegida(null); setMal(""); pistas.current = 0; guarda({ ...x, jugadas: x.jugadas.slice(0, k) }); dice(txt("Atrás. Aquí no ha pasado nada.", undefined, "juego")); };
  const empieza = (v: PartidaAjedrez) => { vez.current++; corta.current?.abort(); setOcupado(""); setEspera(null); setElegida(null); setMal(""); setAjustes(false); pistas.current = 0; dejado.current = false; setFrases([]); guarda({ ...v, jugadas: [] }); dice(saluda(v)); };

  const toca = (c: number) => {
    if (!mia || ocupado) return; setEspera(null);
    const ms = elegida === null ? [] : legales(p).filter((m) => de(m) === elegida && a(m) === c);
    if (ms.length > 1) { setElegida(null); dice(txt("Ha llegado al final. ¿En qué lo conviertes?", undefined, "juego")); setEspera({ que: "cual", cuales: ms }); } else if (ms.length) void propone(ms[0]!); else setElegida(p.t[c]! * yo > 0 && c !== elegida ? c : null);
  };
  const envia = async (t: string) => {
    if (!x || !t || ocupado) return; setTexto(""); setMal(""); dice(t, true); const corto = t.toLowerCase().replace(/[^a-zà-ÿ ]/g, "").trim();
    if (espera && espera.que !== "cual") { if (esSi(corto)) { void propone(espera.m, "igual"); return; } if (esNo(corto)) { setEspera(null); dice(txt("Bien. Con calma, que no hay reloj.", undefined, "juego")); return; } }
    if (mia && /^((dame |otra |una )*pista|ay[uú]dame)$/.test(corto)) { void damePista(); return; } if (/^(volver|vuelve|deshacer|deshaz)( atr[aá]s)?$/.test(corto)) { atras(); return; }
    const r = mia ? lee(alEspanol(t), p) : { que: "charla" as const };
    if (r.que === "jugada") { void propone(r.m, r.duda ? "duda" : "mueve"); return; }
    if (r.que === "imposible") { setEspera(null); dice(r.por); return; } if (r.que === "varias") { dice(r.por); setEspera({ que: "cual", cuales: r.cuales }); return; }
    const yoVez = vez.current, control = new AbortController(); corta.current = control; setOcupado("tutor");
    try {
      const antes = frases.slice(-8).map((f) => ({ de: f.mia ? "Quien aprende" : NOMBRES[tutor], texto: f.texto.slice(0, 900) })), { decir } = await hablaAjedrez({ quien: tutor, dicho: t.slice(0, 600), antes, jugadas: x.jugadas, blancas: x.blancas }, control.signal);
      const mejor = mia ? (await mira(x.jugadas)).opciones[0]?.m : undefined; if (vez.current !== yoVez) return;
      dice(mejor !== undefined && chiva(alEspanol(decir), p, mejor) ? txt("Casi te suelto la jugada. Te lo dejo en pista: {pista}", { pista: pista(pistaDe(p, mejor), 0).replace(/^./, (c) => c.toLowerCase()) }, "juego") : decir);
    } catch (e) { if (vez.current === yoVez) setMal(dicho(e)); } finally { if (vez.current === yoVez) setOcupado(""); }
  };

  const ultima = partida.jugadas.at(-1), notas = escritas(partida.antes, partida.jugadas), duda = espera && espera.que !== "cual" ? [de(espera.m), a(espera.m)] : [];
  const turno = partida.fin ? txt("Partida acabada", undefined, "juego") : ocupado === "rival" ? txt("{nombre} está pensando…", { nombre: R }, "juego") : mia ? txt("Te toca", undefined, "juego") : txt("Un momento…", undefined, "juego");
  return (
    <div className="aj" role="dialog" aria-modal="true" aria-label={txt("Ajedrez", undefined, "juego")} tabIndex={-1} ref={caja}>
      <div className="aj-caja">
        <header><img src={CARAS[rival]} alt="" /><div><h2>{txt("Ajedrez", undefined, "juego")}</h2><small>{txt("Contra", undefined, "juego")}{" "}{R}{x ? ` · ${NIVEL[x.nivel]}` : ""}</small></div>
          <button type="button" className="jg-icono" aria-label={txt("Partida nueva y ajustes", undefined, "juego")} title={txt("Partida nueva y ajustes", undefined, "juego")} aria-expanded={ajustes} disabled={!x} onClick={() => setAjustes(!ajustes)}><Settings2 size={20} /></button><button type="button" className="jg-accion" onClick={cierra}>{txt("Cerrar", undefined, "juego")}</button></header>
        <div className="aj-mesa">
          <Tablero p={p} blancas={yo === 1} toca={toca} quieto={!mia || Boolean(ocupado)} marcas={{ elegida, van: elegida === null ? [] : legales(p).filter((m) => de(m) === elegida).map(a), ultima: ultima === undefined ? [] : [de(ultima), a(ultima)], jaque: enJaque(p) ? rey(p, p.turno) : null, duda }} />
          <p className="aj-turno"><b role="status">{turno}</b><span>{notas.slice(-6).map((s, i) => { const k = Math.max(0, notas.length - 6) + i; return `${k % 2 ? "" : `${k / 2 + 1}. `}${apuntada(s)}`; }).join("  ")}</span></p>
        </div>
        <section className="aj-lado">
          {ajustes && x ? <Ajustes x={x} empieza={empieza} vuelve={() => setAjustes(false)} /> : <>
            <div className="aj-hilo" role="log" aria-label={txt("Charla con {tutor}", { tutor: NOMBRES[tutor] }, "juego")}>
              {frases.map((f, i) => <div key={f.id} className="jg-globo" data-mio={f.mia || undefined}>{!f.mia && <span className="jg-cara" style={{ width: 34, height: 34 }} data-sigue={(frases[i - 1] && !frases[i - 1]!.mia) || undefined}><img src={CARAS[tutor]} alt="" /></span>}<div><p>{f.texto}</p></div></div>)}
              {ocupado === "tutor" && <p className="jg-suave" role="status">{txt("{nombre} está pensando…", { nombre: NOMBRES[tutor] }, "juego")}</p>}{!x && !mal && <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}
              {mal && <p className="jg-fallo" role="alert">{mal}</p>}<div ref={fin} />
            </div>
            <div className="aj-botones">
              {espera?.que === "cual" ? espera.cuales.map((m) => <button key={m} type="button" className="jg-accion" onClick={() => void propone(m)}>{espera.cuales.every((q) => corona(q)) ? di(NOMBRE[corona(m)]!) : hablada(p, m)}</button>)
                : espera ? <><button type="button" className="jg-accion" disabled={Boolean(ocupado)} onClick={() => void propone(espera.m, "igual")}>{espera.que === "aviso" ? txt("Mover igual", undefined, "juego") : txt("Moverla", undefined, "juego")}</button><button type="button" className="jg-accion" onClick={() => { setEspera(null); dice(txt("Bien. Con calma, que no hay reloj.", undefined, "juego")); }}>{txt("Lo pienso otra vez", undefined, "juego")}</button></> : null}
              {partida.fin && x ? <button type="button" className="jg-accion" onClick={() => empieza(x)}><Play size={17} aria-hidden="true" />{txt("Otra partida", undefined, "juego")}</button> : espera?.que !== "cual" && <button type="button" className="jg-accion" disabled={!mia || Boolean(ocupado)} onClick={() => void damePista()}><Lightbulb size={17} aria-hidden="true" />{txt("Pista", undefined, "juego")}</button>}
              {!espera && <button type="button" className="jg-accion" disabled={notas.length < (yo === 1 ? 1 : 2) || Boolean(ocupado)} onClick={atras}><Undo2 size={17} aria-hidden="true" />{txt("Volver atrás", undefined, "juego")}</button>}
            </div>
            <form className="jg-escribir" onSubmit={(e: FormEvent) => { e.preventDefault(); void envia(texto.trim()); }}>
              <input value={texto} maxLength={600} placeholder={txt("caballo a f3, o pregunta algo", undefined, "juego")} aria-label={txt("Di tu jugada o pregunta", undefined, "juego")} autoComplete="off" disabled={!x} onChange={(e) => setTexto(e.target.value)} /><button type="submit" aria-label={txt("Enviar", undefined, "juego")} disabled={!texto.trim() || Boolean(ocupado) || !x}><SendHorizontal size={20} /></button>
            </form></>}
        </section>
      </div>
    </div>
  );
}
const saluda = (v: PartidaAjedrez) => v.blancas ? txt("Juegas con blancas, así que empiezas tú. Toca una pieza o dime la jugada, por ejemplo «caballo a f3». Yo te aviso si veo algo mejor… casi siempre.", undefined, "juego") : txt("Juegas con negras, así que empieza {rival}. Toca una pieza o dime la jugada, por ejemplo «caballo a f6». Yo te aviso si veo algo mejor… casi siempre.", { rival: NOMBRES[v.tutor === "maya" ? "gonzo" : "maya"] }, "juego");

function Ajustes({ x, empieza, vuelve }: { x: PartidaAjedrez; empieza: (v: PartidaAjedrez) => void; vuelve: () => void }) {
  const [v, setV] = useState(x);
  const fila = (titulo: string, opciones: [string, Partial<PartidaAjedrez>][]) => <section><h3>{titulo}</h3><div className="jg-tipos">{opciones.map(([t, c]) => <button key={t} type="button" aria-pressed={Object.entries(c).every(([k, z]) => v[k as keyof PartidaAjedrez] === z)} onClick={() => setV({ ...v, ...c })}>{t}</button>)}</div></section>;
  return <div className="aj-ajustes">
    {fila(txt("¿Quién te enseña?", undefined, "juego"), [["Maya", { tutor: "maya" }], ["Gonzo", { tutor: "gonzo" }]])}<p className="jg-suave">{txt("El otro juega contra ti.", undefined, "juego")}</p>
    {fila(txt("Juegas con", undefined, "juego"), [[txt("Blancas", undefined, "juego"), { blancas: true }], [txt("Negras", undefined, "juego"), { blancas: false }]])}{fila(txt("Nivel", undefined, "juego"), [[txt("Fácil", undefined, "juego"), { nivel: "facil" }], [txt("Normal", undefined, "juego"), { nivel: "normal" }], [txt("Difícil", undefined, "juego"), { nivel: "dificil" }]])}
    <button type="button" className="jg-boton" onClick={() => empieza(v)}>{txt("Empezar partida", undefined, "juego")}</button>{x.jugadas.length > 0 && <p className="jg-suave">{txt("La partida de ahora se borra al empezar otra.", undefined, "juego")}</p>}<button type="button" className="jg-accion" onClick={vuelve}>{txt("Volver", undefined, "juego")}</button>
  </div>;
}

/** La tarjeta de la portada. */
export function TarjetaAjedrez({ abrir }: { abrir: () => void }) {
  return <button type="button" className="jg-tarjeta" onClick={abrir}><img src={fotoMuro("ajedrez/salto")} alt="" loading="lazy" width={1120} height={747} style={{ objectPosition: "50% 0" }} /><span><em>{txt("AJEDREZ", undefined, "juego")}</em><b>{txt("Gánale a Gonzo", undefined, "juego")}</b><small>{txt("Con Maya de tu lado. Te avisa antes de liarla. Casi siempre.", undefined, "juego")}</small></span></button>;
}
