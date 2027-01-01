// RETRATO_FAMILIA_V1 - poner la cara que habla: se sube un dibujo y se tocan seis sitios. Quien dirige puede dejar una de regalo.
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { conectaRetrato, guardaRetrato, leeRetratos, type Casa, type Persona, type Retrato } from "../api/juego";
import { mide, type Rasgos } from "../lib/cara-viva";
import { CaraViva } from "./CaraViva";
import { Cara } from "./Piezas";

const TOCA = [txt("el centro de un ojo", undefined, "juego"), txt("el centro del otro ojo", undefined, "juego"), txt("una esquina de la boca", undefined, "juego"), txt("la otra esquina de la boca", undefined, "juego"), txt("el centro de la boca, entre los labios", undefined, "juego"), txt("la punta de la barbilla", undefined, "juego")];
type Punto = readonly [number, number];
/** Una voz inventada para verla hablar sin micrófono. */
export const deMuestra = (papel: Float32Array<ArrayBuffer>): number => { const t = performance.now() / 1000, f = Math.max(0, Math.sin(t * 7) * 0.6 + Math.sin(t * 11.3) * 0.5) * (t % 4 < 2.8 ? 0.28 : 0); for (let i = 0; i < papel.length; i++) papel[i] = f * (Math.sin(i * 0.13) + 0.5 * Math.sin(i * 0.34)); return 24000; };
/** Cuadrada, desde el centro y ligera. */
async function prepara(file: File): Promise<string> {
  const img = await createImageBitmap(file), l = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = 720;
  c.getContext("2d")!.drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, 720, 720); img.close();
  const webp = c.toDataURL("image/webp", 0.85); return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.86);
}

export default function Retratos({ casa, refresca }: { casa: Casa | null; refresca: () => void }) {
  const [hay, setHay] = useState<Retrato[] | null>(null), [mal, setMal] = useState(""), [para, setPara] = useState<Persona | null>(null), [foto, setFoto] = useState(""), [puntos, setPuntos] = useState<Punto[]>([]), [va, setVa] = useState(false), elige = useRef<HTMLInputElement>(null);
  const lee = () => leeRetratos().then(setHay, (e: Error) => setMal(e.message)); useEffect(() => { void lee(); }, []);
  const [rasgos, setRasgos] = useState<Rasgos | null>(null);
  if (!casa || !hay) return <p className="jg-suave" role="status">{mal || txt("Un momento…", undefined, "juego")}</p>;
  const yo = casa.personas.find((p) => p.id === casa.yo), haz = async (que: () => Promise<unknown>) => { setVa(true); setMal(""); try { await que(); await lee(); refresca(); return true; } catch (e) { setMal(e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego")); return false; } finally { setVa(false); } };
  const vacia = () => { setPara(null); setFoto(""); setPuntos([]); setRasgos(null); };
  const mio = para?.id === casa.yo, nombre = (p: Persona) => p.nombre.split(" ")[0]!;

  if (para && foto) return <div className="jg-hoja">
    <h2>{rasgos ? txt("¿Queda bien?", undefined, "juego") : txt("Toca {sitio}", { sitio: TOCA[puntos.length] ?? "" }, "juego")}</h2>
    {rasgos ? <div className="jg-toca"><CaraViva foto={foto} rasgos={rasgos} nombre="Prueba" onda={deMuestra} /></div>
      : <button type="button" className="jg-toca" aria-label={txt("Toca {sitio}", { sitio: TOCA[puntos.length] ?? "" }, "juego")} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), todos: Punto[] = [...puntos, [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]]; setPuntos(todos); if (todos.length === 6) setRasgos(mide(todos as unknown as Parameters<typeof mide>[0])); }}>
        <img src={foto} alt="" />{puntos.map(([x, y], i) => <i key={i} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />)}</button>}
    {mal && <p className="jg-fallo" role="alert">{mal}</p>}
    {rasgos && <button type="button" className="jg-boton" disabled={va} onClick={() => void haz(() => guardaRetrato(para.id, foto, rasgos)).then((bien) => { if (bien) vacia(); })}>{mio ? txt("Guardar mi cara", undefined, "juego") : txt("Dejarla de regalo a {nombre}", { nombre: nombre(para) }, "juego")}</button>}
    {puntos.length > 0 && <button type="button" className="jg-accion" onClick={() => { setPuntos(rasgos ? [] : puntos.slice(0, -1)); setRasgos(null); }}>{rasgos ? txt("Repetir los toques", undefined, "juego") : txt("Borrar el último", undefined, "juego")}</button>}
    <button type="button" className="jg-accion" onClick={vacia}>{txt("Cancelar", undefined, "juego")}</button>
  </div>;

  return <div className="jg-hoja">
    <p>{txt("La cara que se ve de ti en la llamada. Habla con tu voz, no la mueve una IA.", undefined, "juego")}</p>
    <input ref={elige} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) prepara(f).then(setFoto, () => setMal(txt("No he podido abrir ese dibujo.", undefined, "juego"))); }} />
    {mal && <p className="jg-fallo" role="alert">{mal}</p>}
    {casa.personas.map((p) => {
      const r = hay.find((x) => x.id === p.id), soy = p.id === casa.yo, espera = Boolean(r?.regalo), abre = () => { setPara(p); elige.current?.click(); };
      return <section key={p.id} className="jg-retrato-fila">
        {r && !(soy && espera) ? <span><CaraViva foto={r.foto} rasgos={r.rasgos} nombre={nombre(p)} onda={soy ? deMuestra : () => null} /></span> : <Cara persona={p} size={84} />}
        <div><b>{soy ? txt("Tú", undefined, "juego") : nombre(p)}</b><small>{soy && espera ? txt("Te han dejado una cara de regalo", undefined, "juego") : espera ? txt("Regalo preparado. Se verá cuando pulse «Conectar»", undefined, "juego") : r ? txt("Ya tiene cara", undefined, "juego") : txt("Todavía sin cara", undefined, "juego")}</small>
          {soy && espera ? <button type="button" className="jg-boton" disabled={va} onClick={() => void haz(conectaRetrato)}>{txt("Conectar", undefined, "juego")}</button>
            : (soy || (yo?.dirige && (!r || r.regalo === casa.yo))) && <button type="button" className="jg-accion" onClick={abre}><ImagePlus size={17} aria-hidden="true" />{r ? txt("Cambiar", undefined, "juego") : soy ? txt("Poner mi cara", undefined, "juego") : txt("Preparar regalo", undefined, "juego")}</button>}</div>
      </section>;
    })}
  </div>;
}
