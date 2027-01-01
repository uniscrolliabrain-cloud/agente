// ESTUDIO_NANO_V1 - muñecos con IA: el dibujo del que sale, quién lo hace y cuánto cuesta, y los arreglos de después.
import { txt, local } from "../../../i18n";
import { useState } from "react";
import { Image, LoaderCircle, Sparkles, Wand2, X } from "lucide-react";
import { IMAGENES_IA } from "../../../../../../packages/domain/src/estudio/ia";
import { ARREGLOS_IA, MUNECOS_IA } from "./nombres";
import { ANIMACIONES_TRIPO, DIBUJOS_NANO, precioArreglo, precioPueblo } from "../../../../../../packages/domain/src/estudio/nano";
import { Accion, Campo, Elegir, Mini, Opciones, Regla, type Mesa } from "./piezas";

export const dolares = (usd: number) => `${usd.toLocaleString(local(), { minimumFractionDigits: 2, maximumFractionDigits: 3 })} $`;
const PASOS: Record<string, string> = { idle: txt("Quieto"), walk: txt("Andar"), run: txt("Correr"), dive: txt("Tirarse"), climb: txt("Trepar"), jump: txt("Saltar"), slash: txt("Espada"), shoot: txt("Disparar"), hurt: txt("Daño"), fall: txt("Caer"), turn: txt("Girar") };
const HACE = [["huesos", txt("Poner huesos")], ["aligerar", txt("Aligerar")], ["pintar", txt("Pintar")], ["mover", txt("Movimientos")], ["partir", txt("En piezas")]] as const;
/** Cada causa se arregla en un sitio distinto. */
const APAGADO = { lista: txt("La llave está puesta. Se enciende en unos segundos."), sin_llave: txt("La app no ve la llave de NanoGPT. Tiene que llamarse NANOGPT_API_KEY, estar en el servidor de la app y reiniciar allí la app. Reiniciar el móvil no basta."), juego: txt("En el espacio de juegos los muñecos con IA están apagados. Hazlos desde tu empresa y luego se llevan al juego."), motor: txt("La llave está bien. Lo que falta es poner al día el motor del Estudio en el servidor: es anterior a los muñecos con IA.") } as const;
type IA = Pick<Mesa<"personaje">, "p" | "d" | "e" | "puede">;
/** Se dice el precio y se pide el sí antes de gastar. */
const paga = (que: string, usd: number) => window.confirm(txt("{que}\n\nCuesta unos {dolares}. ¿Lo hago?", { que, dolares: dolares(usd) }));

export function MunecoIA({ p, d, e, puede }: IA) {
  const [pide, setPide] = useState(false), [idea, setIdea] = useState(""), [con, setCon] = useState(MUNECOS_IA[0]!.id), [varios, setVarios] = useState<string[] | null>(null), [cuantos, setCuantos] = useState(20);
  const dibujos = [...(puede.imagenIa ? IMAGENES_IA : []), ...(puede.nanoIa ? DIBUJOS_NANO : [])], [dib, setDib] = useState(""), dibuja = dibujos.find((x) => x.id === dib) ?? dibujos[0], m = MUNECOS_IA.find((x) => x.id === con)!, ref = e.vista?.medios.find((x) => x.id === d.referencia);
  const va = (tipo: string) => e.vista?.trabajos.some((t) => t.proyecto === p.id && t.tipo === tipo && (t.estado === "marcha" || t.estado === "espera")) ?? false, suma = MUNECOS_IA.filter((x) => varios?.includes(x.id)).reduce((a, x) => a + x.precio, 0), pueblo = precioPueblo(cuantos, con, dibuja?.precio ?? DIBUJOS_NANO[0]!.precio);
  if (e.nano === "juego") return <Preparar p={p} d={d} e={e} puede={puede} va={va("adaptar")}/>;
  return <><div className="agest-caja"><b>{txt("1 · El dibujo")}</b><p className="agest-nota">{txt("Una foto o un dibujo de cuerpo entero, de frente y con los brazos separados.")}</p>
    {ref && <div className="agest-botones"><Mini m={ref}/><span className="agest-nota">{ref.nombre}</span><button type="button" aria-label={txt("Quitar el dibujo")} onClick={() => void e.mando("referencia", { medio: null })}><X size={16}/></button></div>}
    <div className="agest-botones"><button type="button" onClick={() => setPide(true)}><Image size={16}/>{ref ? txt("Cambiar") : txt("Elegir o subir")}</button></div>
    <Campo que={txt("O dime cómo es y lo dibujo")} valor={idea} area={2} largo={800} pista={txt("Un pescador con barba, gorro rojo y botas")} guarda={setIdea}/>
    {dibujos.length > 1 && <Opciones que={txt("Dibuja")} valor={dibuja!.id} hay={dibujos.map((x) => [x.id, x.nombre] as const)} elige={setDib}/>}
    <div className="agest-botones"><Accion si={Boolean(dibuja)} va={va("pintar")} onClick={() => { if (idea.trim().length > 2 && paga(txt("Dibujar con {nombre}.", { nombre: dibuja!.nombre }), dibuja!.precio)) void e.mando("dibujar", { descripcion: idea, modelo: dibuja!.id }); }}>{va("pintar") ? <LoaderCircle size={16} className="agvid-spin"/> : <Sparkles size={16}/>}{txt("Dibujarlo")}</Accion></div></div>
  <div className="agest-caja"><b>{txt("2 · El muñeco")}</b>{!varios && <><Opciones que={txt("Lo hace")} valor={con} hay={MUNECOS_IA.map((x) => [x.id, `${x.nombre} · ${dolares(x.precio)}`] as const)} elige={setCon}/><p className="agest-nota">{m.que}. {m.huesos ? txt("Al acabar, Blender le pone tamaño y boca, gratis.") : txt("Viene sin huesos: después se le ponen.")}</p></>}
    {varios && <div className="agest-opciones" role="group" aria-label={txt("Modelos para comparar")}><span>{txt("Comparar")}</span>{MUNECOS_IA.map((x) => <button key={x.id} type="button" aria-pressed={varios.includes(x.id)} onClick={() => setVarios(varios.includes(x.id) ? varios.filter((y) => y !== x.id) : [...varios, x.id])}>{x.nombre} · {dolares(x.precio)}</button>)}</div>}
    <div className="agest-botones">{varios ? <Accion main si={puede.nanoIa} onClick={() => { if (!d.referencia) e.falla(new Error(txt("No puedo usar esto sin el dibujo del paso 1."))); else if (varios.length > 1 && paga(txt("El mismo muñeco con {length} modelos.", { length: varios.length }), suma)) void e.mando("comparar", { modelos: varios }).then((r) => { if (r) setVarios(null); }); }}><Sparkles size={16}/>{txt("Comparar ·")}{" "}{dolares(suma)}</Accion>
      : <Accion main si={puede.nanoIa} va={va("modelar")} onClick={() => { if (!d.referencia) e.falla(new Error(txt("No puedo usar esto sin el dibujo del paso 1."))); else if (paga(txt("Hacer el muñeco con {nombre}.", { nombre: m.nombre }), m.precio)) void e.mando("crear", { modelo: con }); }}>{va("modelar") ? <LoaderCircle size={16} className="agvid-spin"/> : <Sparkles size={16}/>}{txt("Hacer el muñeco ·")}{" "}{dolares(m.precio)}</Accion>}
      <button type="button" aria-pressed={Boolean(varios)} onClick={() => setVarios(varios ? null : ["idol", "hyper", "trellis", "tripo"])}>{txt("Comparar varios")}</button></div>
    {!puede.nanoIa && <p className="agest-nota">{APAGADO[e.nano ?? "sin_llave"]}</p>}</div>
  <Arreglos d={d} e={e} puede={puede} va={va("modelar")}/><Preparar p={p} d={d} e={e} puede={puede} va={va("adaptar")}/>
  <div className="agest-caja"><b>{txt("¿Cuánto cuesta un pueblo?")}</b><Regla que={txt("Habitantes")} valor={cuantos} min={1} max={200} previo={setCuantos} guarda={setCuantos}/><p className="agest-nota">{txt("Con")}{" "}{m.nombre}{txt(": unos")}{" "}{dolares(pueblo.uno)}{" "}{txt("cada uno y")}{" "}<b>{dolares(pueblo.todos)}</b>{" "}{txt("los")}{" "}{cuantos}{txt(", si salen a la primera. Cuenta con repetir alguno. Con el tope de 5 $ al día son")}{" "}{Math.ceil(pueblo.todos / 5)} {pueblo.todos > 5 ? txt("días") : txt("día")}.</p></div>
  {pide && <Elegir tipo="imagen" e={e} cierra={() => setPide(false)} elige={(x) => { setPide(false); void e.mando("referencia", { medio: x.id }); }}/>}</>;
}
function Arreglos({ d, e, puede, va }: Omit<IA, "p"> & { va: boolean }) {
  const [hace, setHace] = useState<(typeof HACE)[number][0]>("huesos"), lista = ARREGLOS_IA.filter((x) => x.hace === hace), [con, setCon] = useState(""), m = lista.find((x) => x.id === con) ?? lista[0]!, [texto, setTexto] = useState(""), [pasos, setPasos] = useState<string[]>(["idle", "walk", "run"]), [accion, setAccion] = useState("0");
  if (!d.medio) return null; const tripo = m.id === "mover-tripo", precio = precioArreglo(m.id, tripo ? pasos.length : 1);
  return <div className="agest-caja"><b>{txt("3 · Arreglos de pago")}</b><Opciones que={txt("Qué")} valor={hace} hay={HACE} elige={setHace}/>{lista.length > 1 && <Opciones que={txt("Con")} valor={m.id} hay={lista.map((x) => [x.id, `${x.nombre} · ${dolares(x.precio)}`] as const)} elige={setCon}/>}
    {hace === "pintar" && <Campo que={txt("Cómo lo quieres")} valor={texto} area={2} largo={800} guarda={setTexto}/>}{m.id === "mover-meshy" && <Campo que={txt("Número del movimiento en el catálogo de Meshy")} valor={accion} largo={4} guarda={(v) => setAccion(v.replace(/\D/g, "") || "0")}/>}
    {tripo && <div className="agest-opciones" role="group" aria-label={txt("Movimientos")}><span>{txt("Hasta cinco")}</span>{ANIMACIONES_TRIPO.map((x) => <button key={x} type="button" aria-pressed={pasos.includes(x)} onClick={() => setPasos(pasos.includes(x) ? pasos.length > 1 ? pasos.filter((y) => y !== x) : pasos : pasos.length < 5 ? [...pasos, x] : pasos)}>{PASOS[x]}</button>)}</div>}
    <div className="agest-botones"><Accion si={puede.nanoIa} va={va} onClick={() => { if (hace === "pintar" && !texto.trim()) return; if (paga(txt("{que} con {nombre}.", { que: m.que, nombre: m.nombre }), precio)) void e.mando("arreglar", { con: m.id, ...(hace === "pintar" ? { texto } : {}), ...(tripo ? { animaciones: pasos } : {}), ...(m.id === "mover-meshy" ? { accion: Number(accion) } : {}) }); }}><Wand2 size={16}/>{m.que} · {dolares(precio)}</Accion></div></div>;
}
/** Lo que hace Blender en casa. No cuesta dinero, así que se puede repetir hasta que la boca caiga en su sitio. */
function Preparar({ d, e, puede, va }: IA & { va: boolean }) {
  const [boca, setBoca] = useState(true), [alto, setAlto] = useState(0.18), [ancho, setAncho] = useState(1), [girar, setGirar] = useState<"0" | "90" | "180" | "270">("0"), [tri, setTri] = useState(15000);
  if (!d.medio || d.medio === d.fabricado) return null;
  return <div className="agest-caja"><b>{txt("4 · Prepararlo para el juego, gratis")}</b><p className="agest-nota">{txt("Le pone nuestros huesos, su tamaño y una boca que habla. Si la boca cae mal, muévela y repite.")}</p>
    <Opciones que={txt("Boca")} valor={boca ? "si" : "no"} hay={[["si", txt("Ponerla")], ["no", txt("Sin boca")]]} elige={(v) => setBoca(v === "si")}/><Opciones que={txt("Girarlo")} valor={girar} hay={[["0", txt("No")], ["90", "90°"], ["180", "180°"], ["270", "270°"]]} elige={setGirar}/>
    <div className="agest-reglas">{boca && <><Regla que={txt("Boca más arriba")} valor={alto} min={0} max={0.5} paso={0.01} guarda={setAlto}/><Regla que={txt("Boca más ancha")} valor={ancho} min={0.4} max={2} paso={0.1} guarda={setAncho}/></>}<Regla que={txt("Triángulos")} valor={tri} min={2000} max={30000} paso={1000} guarda={setTri}/></div>
    <div className="agest-botones"><Accion si={puede.blender} va={va} onClick={() => void e.mando("preparar", { alto: d.ficha.alto, girar: Number(girar), triangulos: tri, boca, boca_alto: alto, boca_ancho: ancho })}>{va ? <LoaderCircle size={16} className="agvid-spin"/> : <Wand2 size={16}/>}{txt("Preparar")}</Accion></div></div>;
}
