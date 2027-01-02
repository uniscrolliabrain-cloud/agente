// La galería: las imágenes de todos y las de cada uno, en una ventanita. Se tocan y, sin salir, se descargan, se comparten o se crea algo con ellas.
//
// GALERIA_JUEGO_V1 - lo subido va a la carpeta «Galería» del Drive de quien sube. Solo lo ve otra persona si su dueño lo pone para todos.
import { local, txt } from "../i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Clapperboard, Download, Gamepad2, ImagePlus, Link2, PenTool, Share2, Sparkles, Trash2, UsersRound } from "lucide-react";
import { changeItem, createFolder, listDrive, openItem, uploadToDrive, type DriveItem } from "../api/espacio";
import { cortaEnlaceGaleria, hazEnlaceGaleria, leeDibujosManga, leeEnlaceGaleria, leeGaleria, ponPublica, type DeGaleria, type Quien } from "../api/juego";
import type { Creacion } from "../api/chat-views";
import { miniDe } from "../workspaces/drive-v1/miniaturas";
import { Copiar, copiaFoto } from "./Copiar";
import { ADMITE, paraChat } from "./foto-chat";
import { FOTOS_APP } from "./fotos-app";
import { Ventana } from "./Ventana";
import "./galeria.css";

const CARPETA = "Galería", TANDA = 60;
const SUBIDAS = txt("Subidas", undefined, "juego");
const mal = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");
interface Imagen { id: string; nombre: string; grupo: string; /** Ya se puede enseñar. */ url?: string | undefined; /** O está en Drive. */ nodo?: DeGaleria; mia: boolean }
const deNodo = (n: DeGaleria, mia: boolean): Imagen => ({ id: n.id, nombre: n.name.replace(/\.\w{1,5}$/, ""), grupo: SUBIDAS, nodo: n, mia });

let carpeta: Promise<string> | null = null;
const laCarpeta = () => carpeta ??= (async () => ((await listDrive({ carpeta: null })).items.find((n) => n.kind === "carpeta" && n.mio && n.name === CARPETA) ?? await createFolder(CARPETA, null)).id)().catch((e: unknown) => { carpeta = null; throw e; });
const sube = async (dada: Blob, suNombre: string): Promise<DriveItem> => {
  // Algunos móviles dejan elegir fotos en un formato que aquí no se ve (HEIC): se pasan a JPG o se dice que no se puede.
  const vale = ADMITE.split(",").includes(dada.type), foto = vale ? dada : await paraChat(dada, 2560), nombre = vale ? suNombre : `${suNombre.replace(/\.\w{1,5}$/, "")}.jpg`;
  const limpio = nombre.replace(/[\\/\p{Cc}]/gu, " ").trim().slice(-150) || "imagen.png";
  // La carpeta se pudo borrar desde Drive con la galería abierta.
  return uploadToDrive(foto, limpio, { carpeta: await laCarpeta() }).catch(async (e: unknown) => { if ((e as { status?: number }).status !== 404) throw e; carpeta = null; return uploadToDrive(foto, limpio, { carpeta: await laCarpeta() }); });
};
const ext = (b: Blob) => ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" } as Record<string, string>)[b.type] ?? "png";

function Mini({ x, abre }: { x: Imagen; abre: () => void }) {
  const [url, setUrl] = useState(x.url ?? null), nodo = x.nodo;
  useEffect(() => { if (!nodo) return; const c = new AbortController(); void miniDe(nodo, c.signal).then((u) => { if (!c.signal.aborted) setUrl(u); }); return () => c.abort(); }, [nodo]);
  return <li><button type="button" aria-label={x.nombre} onClick={abre}>{url && <img src={url} alt="" loading="lazy" />}{x.mia && nodo?.publica && <i role="img" aria-label={txt("La ven todos", undefined, "juego")}><UsersRound size={14} /></i>}</button></li>;
}

export default function Galeria({ cierra, dirige, llevar, manga }: { cierra: () => void; dirige: boolean; /** Pone la imagen en el chat, con un texto empezado y sin mandar nada. */ llevar: (quien: Quien, foto: Blob, texto: string) => void; manga: (foto: Blob) => void }) {
  const [datos, setDatos] = useState<{ todos: DeGaleria[]; mias: DeGaleria[] } | null>(null), [dibujos, setDibujos] = useState<Creacion[]>([]), [fallo, setFallo] = useState("");
  const [mias, setMias] = useState(false), [grupo, setGrupo] = useState(""), [caben, setCaben] = useState(TANDA), [abierta, setAbierta] = useState<Imagen | null>(null), [subiendo, setSubiendo] = useState(""), elige = useRef<HTMLInputElement>(null), vivo = useRef(true);
  const refresca = async () => { const d = await leeGaleria(); if (vivo.current) setDatos(d); return d; };
  useEffect(() => { vivo.current = true; refresca().catch((e) => { if (vivo.current) setFallo(mal(e)); }); leeDibujosManga().then((d) => { if (vivo.current) setDibujos(d); }, () => undefined); return () => { vivo.current = false; }; }, []);
  const todas = useMemo<Imagen[]>(() => mias
    ? [...(datos?.mias ?? []).map((n) => deNodo(n, true)), ...dibujos.filter((d) => d.url).map((d) => ({ id: d.id, nombre: d.que, grupo: txt("De Maya y Gonzo", undefined, "juego"), url: d.url, mia: true }))]
    : [...(datos?.todos ?? []).map((n) => deNodo(n, n.mio)), ...FOTOS_APP.map((f) => ({ ...f, mia: false }))], [mias, datos, dibujos]);
  const grupos = [...new Set(todas.map((x) => x.grupo))], lista = grupo ? todas.filter((x) => x.grupo === grupo) : todas;
  const cambia = (m: boolean) => { setMias(m); setGrupo(""); setCaben(TANDA); };
  const subeVarias = async (fotos: File[]) => {
    // En «De todos» solo sube quien dirige; lo demás entra siempre en «Mías».
    const paraTodos = dirige && !mias; let bien = 0, error = ""; setFallo("");
    for (const [i, f] of fotos.entries()) {
      if (vivo.current) setSubiendo(txt("Subiendo {n} de {total}…", { n: i + 1, total: fotos.length }, "juego"));
      try { const n = await sube(f, f.name); if (paraTodos) await ponPublica(n.id, true); bien++; } catch (e) { error = mal(e); }
    }
    if (!vivo.current) return;
    setSubiendo(""); if (error) setFallo(txt("Han subido {bien} de {total}. {error}", { bien, total: fotos.length, error }, "juego"));
    if (!paraTodos) setMias(true); await refresca().catch((e) => setFallo(mal(e)));
  };
  return (
    <Ventana titulo={txt("Galería", undefined, "juego")} cierra={cierra}>
      {fallo && <p className="jg-fallo" role="alert">{fallo}</p>}
      {abierta ? <Ficha key={abierta.id} x={abierta} atras={() => setAbierta(null)} llevar={llevar} manga={manga} cambiada={async (id) => { const d = await refresca(), n = d.mias.find((m) => m.id === id); setMias(true); setGrupo(""); setAbierta(n ? deNodo(n, true) : null); }} /> : <>
        <div className="jg-tipos" role="group" aria-label={txt("Qué imágenes", undefined, "juego")}><button type="button" aria-pressed={!mias} onClick={() => cambia(false)}>{txt("De todos", undefined, "juego")}</button><button type="button" aria-pressed={mias} onClick={() => cambia(true)}>{txt("Mías", undefined, "juego")}</button></div>
        <button type="button" className="jg-accion" disabled={Boolean(subiendo)} onClick={() => elige.current?.click()}><ImagePlus size={18} aria-hidden="true" /><span aria-live="polite">{subiendo || (mias || !dirige ? txt("Subir imágenes", undefined, "juego") : txt("Subir imágenes para todos", undefined, "juego"))}</span></button>
          <input ref={elige} type="file" accept={ADMITE} multiple hidden onChange={(e) => { const f = [...e.target.files ?? []]; e.target.value = ""; if (f.length) void subeVarias(f); }} />
        {grupos.length > 1 && <div className="jg-tipos gl-grupos" role="group" aria-label={txt("Tema", undefined, "juego")}>{["", ...grupos].map((g) => <button key={g} type="button" aria-pressed={g === grupo} onClick={() => { setGrupo(g); setCaben(TANDA); }}>{g || txt("Todo", undefined, "juego")}</button>)}</div>}
        {!datos && !fallo && <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}
        {datos && !lista.length && <p className="jg-suave">{txt("Aquí van las imágenes que subas y las que te hagan Maya y Gonzo.", undefined, "juego")}</p>}
        <ul className="gl-rejilla">{lista.slice(0, caben).map((x) => <Mini key={x.id} x={x} abre={() => { setFallo(""); setAbierta(x); }} />)}</ul>
        {lista.length > caben && <button type="button" className="jg-accion" onClick={() => setCaben(caben + TANDA)}>{txt("Ver más", undefined, "juego")}</button>}
        {dirige && !mias && <Enlace />}
      </>}
    </Ventana>);
}

/** Una imagen en grande con lo que se puede hacer con ella. Se baja al abrirla: así descargar y compartir salen en el mismo toque. */
function Ficha({ x, atras, llevar, manga, cambiada }: { x: Imagen; atras: () => void; llevar: (quien: Quien, foto: Blob, texto: string) => void; manga: (foto: Blob) => void; cambiada: (id: string | null) => Promise<void> }) {
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null), [aviso, setAviso] = useState(""), [error, setError] = useState(""), [yendo, setYendo] = useState(false), [seguro, setSeguro] = useState(false), arriba = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let vivo = true, url = ""; arriba.current?.focus({ preventScroll: true }); arriba.current?.scrollIntoView({ block: "center" });
    void (async () => { const de = x.nodo ? (await openItem(x.nodo)).enlace : x.url, r = de ? await fetch(de) : null; if (!r?.ok) throw new Error(txt("Esa imagen no se ha podido abrir.", undefined, "juego")); const blob = await r.blob(); if (vivo) { url = URL.createObjectURL(blob); setFoto({ blob, url }); } })().catch((e) => { if (vivo) setError(mal(e)); });
    return () => { vivo = false; if (url) URL.revokeObjectURL(url); };
  }, [x]);
  const archivo = foto && `${x.nombre.replace(/[\\/:*?"<>|\p{Cc}]/gu, " ").trim().slice(0, 80) || "imagen"}.${ext(foto.blob)}`, no = !foto || yendo;
  const comparte = async () => {
    if (!foto || !archivo) return; setError(""); setAviso("");
    const files = [new File([foto.blob], archivo, { type: foto.blob.type })];
    try { if (navigator.canShare?.({ files })) await navigator.share({ files }); else { await copiaFoto(foto.url); setAviso(txt("Copiada. Pégala donde quieras.", undefined, "juego")); } } catch (e) { if ((e as Error).name !== "AbortError") setError(txt("No se ha podido compartir. Descárgala y mándala desde ahí.", undefined, "juego")); }
  };
  const haz = async (que: () => Promise<string | null>) => { setYendo(true); setError(""); try { await cambiada(await que()); } catch (e) { setError(mal(e)); setYendo(false); } };
  const publica = Boolean(x.nodo?.publica);
  return <div className="gl-ficha">
    <button ref={arriba} type="button" className="jg-accion" onClick={atras}><ArrowLeft size={17} aria-hidden="true" />{txt("Todas las imágenes", undefined, "juego")}</button>
    {foto ? <img src={foto.url} alt={x.nombre} /> : !error && <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}
    <b>{x.nombre}</b>
    {error && <p className="jg-fallo" role="alert">{error}</p>}{aviso && <p className="jg-suave" role="status">{aviso}</p>}
    <div className="gl-crear">
      <button type="button" disabled={no} onClick={() => foto && llevar("maya", foto.blob, "")}><Sparkles size={20} aria-hidden="true" />{txt("Llevar a Maya", undefined, "juego")}</button>
      <button type="button" disabled={no} onClick={() => foto && llevar("gonzo", foto.blob, "")}><Gamepad2 size={20} aria-hidden="true" />{txt("Llevar a Gonzo", undefined, "juego")}</button>
      <button type="button" disabled={no} onClick={() => foto && llevar("maya", foto.blob, txt("Vamos a crear una historia a partir de esta imagen. Propón tres comienzos y elijo yo.", undefined, "juego"))}><BookOpen size={20} aria-hidden="true" />{txt("Crear historia", undefined, "juego")}</button>
      <button type="button" disabled={no} onClick={() => foto && manga(foto.blob)}><PenTool size={20} aria-hidden="true" />{txt("Crear manga", undefined, "juego")}</button>
      <button type="button" disabled><Clapperboard size={20} aria-hidden="true" /><span>{txt("Crear cortometraje", undefined, "juego")}<small>{txt("Próximamente", undefined, "juego")}</small></span></button>
    </div>
    <div className="jg-copias">
      {foto && archivo ? <a className="jg-copia" href={foto.url} download={archivo}><Download size={16} aria-hidden="true" />{txt("Descargar", undefined, "juego")}</a> : null}
      <button type="button" className="jg-copia" disabled={no} onClick={() => void comparte()}><Share2 size={16} aria-hidden="true" />{txt("Compartir", undefined, "juego")}</button>
      {x.mia && <button type="button" className="jg-copia" disabled={no} onClick={() => void haz(async () => { const id = x.nodo?.id ?? (await sube(foto!.blob, archivo!)).id; await ponPublica(id, !publica); return id; })}><UsersRound size={16} aria-hidden="true" />{publica ? txt("Quitarla de todos", undefined, "juego") : txt("Ponerla para todos", undefined, "juego")}</button>}
      {x.mia && x.nodo && <button type="button" className="jg-copia" disabled={no} onClick={() => { if (!seguro) { setSeguro(true); return; } void haz(async () => { if (publica) await ponPublica(x.id, false); await changeItem(x.id, { papelera: true }); return null; }); }}><Trash2 size={16} aria-hidden="true" />{seguro ? txt("¿Seguro? Va a la papelera de Drive", undefined, "juego") : txt("Borrar", undefined, "juego")}</button>}
    </div>
    {x.mia && <p className="jg-suave">{publica ? txt("La ve quien tenga cuenta aquí y puede acabar en el diseño de la app.", undefined, "juego") : txt("Si la pones para todos, la ve quien tenga cuenta aquí y puede acabar en el diseño de la app.", undefined, "juego")}</p>}
  </div>;
}

/** Solo quien dirige: la llave con la que Claude mira las imágenes de todos. Se enseña una vez. */
function Enlace() {
  const [desde, setDesde] = useState<string | null | undefined>(undefined), [llave, setLlave] = useState(""), [error, setError] = useState(""), [yendo, setYendo] = useState(false);
  useEffect(() => { let vivo = true; leeEnlaceGaleria().then((r) => { if (vivo) setDesde(r.desde); }, () => undefined); return () => { vivo = false; }; }, []);
  const haz = async (que: () => Promise<{ desde: string | null; llave?: string }>) => { setYendo(true); setError(""); try { const r = await que(); setDesde(r.desde); setLlave(r.llave ?? ""); } catch (e) { setError(mal(e)); } finally { setYendo(false); } };
  if (desde === undefined) return null;
  return <section className="gl-enlace"><h3><Link2 size={18} aria-hidden="true" />{txt("Enlace para Claude", undefined, "juego")}</h3>
    <p>{llave ? txt("Cópialo y pégaselo a Claude. Solo se enseña esta vez.", undefined, "juego") : desde ? txt("Hecho el {fecha}. Con él, Claude ve las imágenes de todos y nada más.", { fecha: new Date(desde).toLocaleDateString(local()) }, "juego") : txt("Con él, Claude ve las imágenes de todos, y nada más, para diseñar la app.", undefined, "juego")}</p>
    {error && <p className="jg-fallo" role="alert">{error}</p>}
    <div className="jg-copias">
      {llave ? <Copiar texto={`Galería: ${location.origin}/api/auth/galeria llave: ${llave}`}>{txt("Copiar el enlace", undefined, "juego")}</Copiar> : <button type="button" className="jg-copia" disabled={yendo} onClick={() => void haz(hazEnlaceGaleria)}>{desde ? txt("Hacer otro y cortar este", undefined, "juego") : txt("Hacer el enlace", undefined, "juego")}</button>}
      {desde && <button type="button" className="jg-copia" disabled={yendo} onClick={() => void haz(cortaEnlaceGaleria)}>{txt("Cortarlo", undefined, "juego")}</button>}
    </div></section>;
}
