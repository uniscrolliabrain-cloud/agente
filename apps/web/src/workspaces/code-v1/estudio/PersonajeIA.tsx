// ESTUDIO_NANO_V1 - muñecos con IA: el dibujo del que sale, quién lo hace y cuánto cuesta, y los arreglos de después.
import { useState } from "react";
import { Image, LoaderCircle, Sparkles, Wand2, X } from "lucide-react";
import { IMAGENES_IA } from "../../../../../../packages/domain/src/estudio/ia";
import { ANIMACIONES_TRIPO, ARREGLOS_IA, DIBUJOS_NANO, MUNECOS_IA, precioArreglo, precioPueblo } from "../../../../../../packages/domain/src/estudio/nano";
import { Accion, Campo, Elegir, Mini, Opciones, Regla, type Mesa } from "./piezas";

export const dolares = (usd: number) => `${usd.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} $`;
const PASOS: Record<string, string> = { idle: "Quieto", walk: "Andar", run: "Correr", dive: "Tirarse", climb: "Trepar", jump: "Saltar", slash: "Espada", shoot: "Disparar", hurt: "Daño", fall: "Caer", turn: "Girar" };
const HACE = [["huesos", "Poner huesos"], ["aligerar", "Aligerar"], ["pintar", "Pintar"], ["mover", "Movimientos"], ["partir", "En piezas"]] as const;
/** Cada causa se arregla en un sitio distinto. */
const APAGADO = { lista: "La llave está puesta. Se enciende en unos segundos.", sin_llave: "La app no ve la llave de NanoGPT. Tiene que llamarse NANOGPT_API_KEY, estar en el servidor de la app y reiniciar allí la app. Reiniciar el móvil no basta.", juego: "En el espacio de juegos los muñecos con IA están apagados. Hazlos desde tu empresa y luego se llevan al juego.", motor: "La llave está bien. Lo que falta es poner al día el motor del Estudio en el servidor: es anterior a los muñecos con IA." } as const;
type IA = Pick<Mesa<"personaje">, "p" | "d" | "e" | "puede">;
/** Se dice el precio y se pide el sí antes de gastar. */
const paga = (que: string, usd: number) => window.confirm(`${que}\n\nCuesta unos ${dolares(usd)}. ¿Lo hago?`);

export function MunecoIA({ p, d, e, puede }: IA) {
  const [pide, setPide] = useState(false), [idea, setIdea] = useState(""), [con, setCon] = useState(MUNECOS_IA[0]!.id), [varios, setVarios] = useState<string[] | null>(null), [cuantos, setCuantos] = useState(20);
  const dibujos = [...(puede.imagenIa ? IMAGENES_IA : []), ...(puede.nanoIa ? DIBUJOS_NANO : [])], [dib, setDib] = useState(""), dibuja = dibujos.find((x) => x.id === dib) ?? dibujos[0], m = MUNECOS_IA.find((x) => x.id === con)!, ref = e.vista?.medios.find((x) => x.id === d.referencia);
  const va = (tipo: string) => e.vista?.trabajos.some((t) => t.proyecto === p.id && t.tipo === tipo && (t.estado === "marcha" || t.estado === "espera")) ?? false, suma = MUNECOS_IA.filter((x) => varios?.includes(x.id)).reduce((a, x) => a + x.precio, 0), pueblo = precioPueblo(cuantos, con, dibuja?.precio ?? DIBUJOS_NANO[0]!.precio);
  if (e.nano === "juego") return <Preparar p={p} d={d} e={e} puede={puede} va={va("adaptar")}/>;
  return <><div className="agest-caja"><b>1 · El dibujo</b><p className="agest-nota">Una foto o un dibujo de cuerpo entero, de frente y con los brazos separados.</p>
    {ref && <div className="agest-botones"><Mini m={ref}/><span className="agest-nota">{ref.nombre}</span><button type="button" aria-label="Quitar el dibujo" onClick={() => void e.mando("referencia", { medio: null })}><X size={16}/></button></div>}
    <div className="agest-botones"><button type="button" onClick={() => setPide(true)}><Image size={16}/>{ref ? "Cambiar" : "Elegir o subir"}</button></div>
    <Campo que="O dime cómo es y lo dibujo" valor={idea} area={2} largo={800} pista="Un pescador con barba, gorro rojo y botas" guarda={setIdea}/>
    {dibujos.length > 1 && <Opciones que="Dibuja" valor={dibuja!.id} hay={dibujos.map((x) => [x.id, x.nombre] as const)} elige={setDib}/>}
    <div className="agest-botones"><Accion si={Boolean(dibuja)} va={va("pintar")} onClick={() => { if (idea.trim().length > 2 && paga(`Dibujar con ${dibuja!.nombre}.`, dibuja!.precio)) void e.mando("dibujar", { descripcion: idea, modelo: dibuja!.id }); }}>{va("pintar") ? <LoaderCircle size={16} className="agvid-spin"/> : <Sparkles size={16}/>}Dibujarlo</Accion></div></div>
  <div className="agest-caja"><b>2 · El muñeco</b>{!varios && <><Opciones que="Lo hace" valor={con} hay={MUNECOS_IA.map((x) => [x.id, `${x.nombre} · ${dolares(x.precio)}`] as const)} elige={setCon}/><p className="agest-nota">{m.que}. {m.huesos ? "Al acabar, Blender le pone tamaño y boca, gratis." : "Viene sin huesos: después se le ponen."}</p></>}
    {varios && <div className="agest-opciones" role="group" aria-label="Modelos para comparar"><span>Comparar</span>{MUNECOS_IA.map((x) => <button key={x.id} type="button" aria-pressed={varios.includes(x.id)} onClick={() => setVarios(varios.includes(x.id) ? varios.filter((y) => y !== x.id) : [...varios, x.id])}>{x.nombre} · {dolares(x.precio)}</button>)}</div>}
    <div className="agest-botones">{varios ? <Accion main si={puede.nanoIa} onClick={() => { if (!d.referencia) e.falla(new Error("No puedo usar esto sin el dibujo del paso 1.")); else if (varios.length > 1 && paga(`El mismo muñeco con ${varios.length} modelos.`, suma)) void e.mando("comparar", { modelos: varios }).then((r) => { if (r) setVarios(null); }); }}><Sparkles size={16}/>Comparar · {dolares(suma)}</Accion>
      : <Accion main si={puede.nanoIa} va={va("modelar")} onClick={() => { if (!d.referencia) e.falla(new Error("No puedo usar esto sin el dibujo del paso 1.")); else if (paga(`Hacer el muñeco con ${m.nombre}.`, m.precio)) void e.mando("crear", { modelo: con }); }}>{va("modelar") ? <LoaderCircle size={16} className="agvid-spin"/> : <Sparkles size={16}/>}Hacer el muñeco · {dolares(m.precio)}</Accion>}
      <button type="button" aria-pressed={Boolean(varios)} onClick={() => setVarios(varios ? null : ["idol", "hyper", "trellis", "tripo"])}>Comparar varios</button></div>
    {!puede.nanoIa && <p className="agest-nota">{APAGADO[e.nano ?? "sin_llave"]}</p>}</div>
  <Arreglos d={d} e={e} puede={puede} va={va("modelar")}/><Preparar p={p} d={d} e={e} puede={puede} va={va("adaptar")}/>
  <div className="agest-caja"><b>¿Cuánto cuesta un pueblo?</b><Regla que="Habitantes" valor={cuantos} min={1} max={200} previo={setCuantos} guarda={setCuantos}/><p className="agest-nota">Con {m.nombre}: unos {dolares(pueblo.uno)} cada uno y <b>{dolares(pueblo.todos)}</b> los {cuantos}, si salen a la primera. Cuenta con repetir alguno. Con el tope de 5 $ al día son {Math.ceil(pueblo.todos / 5)} {pueblo.todos > 5 ? "días" : "día"}.</p></div>
  {pide && <Elegir tipo="imagen" e={e} cierra={() => setPide(false)} elige={(x) => { setPide(false); void e.mando("referencia", { medio: x.id }); }}/>}</>;
}
function Arreglos({ d, e, puede, va }: Omit<IA, "p"> & { va: boolean }) {
  const [hace, setHace] = useState<(typeof HACE)[number][0]>("huesos"), lista = ARREGLOS_IA.filter((x) => x.hace === hace), [con, setCon] = useState(""), m = lista.find((x) => x.id === con) ?? lista[0]!, [texto, setTexto] = useState(""), [pasos, setPasos] = useState<string[]>(["idle", "walk", "run"]), [accion, setAccion] = useState("0");
  if (!d.medio) return null; const tripo = m.id === "mover-tripo", precio = precioArreglo(m.id, tripo ? pasos.length : 1);
  return <div className="agest-caja"><b>3 · Arreglos de pago</b><Opciones que="Qué" valor={hace} hay={HACE} elige={setHace}/>{lista.length > 1 && <Opciones que="Con" valor={m.id} hay={lista.map((x) => [x.id, `${x.nombre} · ${dolares(x.precio)}`] as const)} elige={setCon}/>}
    {hace === "pintar" && <Campo que="Cómo lo quieres" valor={texto} area={2} largo={800} guarda={setTexto}/>}{m.id === "mover-meshy" && <Campo que="Número del movimiento en el catálogo de Meshy" valor={accion} largo={4} guarda={(v) => setAccion(v.replace(/\D/g, "") || "0")}/>}
    {tripo && <div className="agest-opciones" role="group" aria-label="Movimientos"><span>Hasta cinco</span>{ANIMACIONES_TRIPO.map((x) => <button key={x} type="button" aria-pressed={pasos.includes(x)} onClick={() => setPasos(pasos.includes(x) ? pasos.length > 1 ? pasos.filter((y) => y !== x) : pasos : pasos.length < 5 ? [...pasos, x] : pasos)}>{PASOS[x]}</button>)}</div>}
    <div className="agest-botones"><Accion si={puede.nanoIa} va={va} onClick={() => { if (hace === "pintar" && !texto.trim()) return; if (paga(`${m.que} con ${m.nombre}.`, precio)) void e.mando("arreglar", { con: m.id, ...(hace === "pintar" ? { texto } : {}), ...(tripo ? { animaciones: pasos } : {}), ...(m.id === "mover-meshy" ? { accion: Number(accion) } : {}) }); }}><Wand2 size={16}/>{m.que} · {dolares(precio)}</Accion></div></div>;
}
/** Lo que hace Blender en casa. No cuesta dinero, así que se puede repetir hasta que la boca caiga en su sitio. */
function Preparar({ d, e, puede, va }: IA & { va: boolean }) {
  const [boca, setBoca] = useState(true), [alto, setAlto] = useState(0.18), [ancho, setAncho] = useState(1), [girar, setGirar] = useState<"0" | "90" | "180" | "270">("0"), [tri, setTri] = useState(15000);
  if (!d.medio || d.medio === d.fabricado) return null;
  return <div className="agest-caja"><b>{"4 · Prepararlo para el juego, gratis"}</b><p className="agest-nota">Le pone nuestros huesos, su tamaño y una boca que habla. Si la boca cae mal, muévela y repite.</p>
    <Opciones que="Boca" valor={boca ? "si" : "no"} hay={[["si", "Ponerla"], ["no", "Sin boca"]]} elige={(v) => setBoca(v === "si")}/><Opciones que="Girarlo" valor={girar} hay={[["0", "No"], ["90", "90°"], ["180", "180°"], ["270", "270°"]]} elige={setGirar}/>
    <div className="agest-reglas">{boca && <><Regla que="Boca más arriba" valor={alto} min={0} max={0.5} paso={0.01} guarda={setAlto}/><Regla que="Boca más ancha" valor={ancho} min={0.4} max={2} paso={0.1} guarda={setAncho}/></>}<Regla que="Triángulos" valor={tri} min={2000} max={30000} paso={1000} guarda={setTri}/></div>
    <div className="agest-botones"><Accion si={puede.blender} va={va} onClick={() => void e.mando("preparar", { alto: d.ficha.alto, girar: Number(girar), triangulos: tri, boca, boca_alto: alto, boca_ancho: ancho })}>{va ? <LoaderCircle size={16} className="agvid-spin"/> : <Wand2 size={16}/>}Preparar</Accion></div></div>;
}
