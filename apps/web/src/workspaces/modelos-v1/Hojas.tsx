// MODELOS_CHAT_V1 - la lista de chats y proyectos de un modelo, y la ventana de sus ajustes.
import { useState } from "react";
import { txt, local } from "../../i18n";
import { ChevronLeft, FolderPlus, Folder, MoreHorizontal, Pin, SquarePen } from "lucide-react";
import { type AjustesModelo, type AppModelo, type Calor, type ChatModelo, type Esfuerzo, type Largo, NIVELES, type ProyectoModelo, type VistaModelo } from "@agente/domain/modelos-chat";
import { addProyecto, dropChat, dropChats, dropProyecto, readChat, setChat, setProyecto } from "../../api/modelos";
import { said } from "../piel-v1/Pedir";
import { Hoja } from "../piel-v1/Piel";

const llano = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function dia(at: string): string {
  const d = new Date(at), hoy = new Date(); d.setHours(0, 0, 0, 0); hoy.setHours(0, 0, 0, 0);
  const n = Math.round((hoy.getTime() - d.getTime()) / 86_400_000); return n <= 0 ? txt("Hoy") : n === 1 ? txt("Ayer") : n < 7 ? txt("Esta semana") : n < 31 ? txt("Este mes") : txt("Antes");
}
interface ListaProps { app: AppModelo; vista: VistaModelo; abierto?: string | undefined; proyecto: string | null; onChat: (c: ChatModelo) => void; onNuevo: (proyecto: string | null) => void; onCambio: () => Promise<unknown>; onBorrado: (chat: string | null) => void; onMovido: (c: ChatModelo) => void; enHoja?: boolean; onClose?: () => void }
export function Lista(p: ListaProps) {
  const { app, vista } = p, [busca, setBusca] = useState(""), [dentro, setDentro] = useState<string | null>(p.proyecto), [mas, setMas] = useState<ChatModelo | null>(null), [edita, setEdita] = useState<ProyectoModelo | "nuevo" | null>(null);
  const este = vista.proyectos.find((x) => x.id === dentro), q = llano(busca.trim());
  const chats = vista.chats.filter((c) => (!este || c.proyecto === este.id) && llano(c.titulo).includes(q)), fijos = chats.filter((c) => c.fijado), grupos = new Map<string, ChatModelo[]>(fijos.length ? [[txt("Fijados"), fijos]] : []);
  for (const c of chats) if (!c.fijado) { const d = dia(c.at); grupos.set(d, [...(grupos.get(d) ?? []), c]); }
  const body = <div className="mc-list">
    {este ? <div className="mc-row"><button type="button" className="mc-open" onClick={() => setDentro(null)}><ChevronLeft size={18} aria-hidden="true" /><b>{este.nombre}</b></button><button type="button" className="es-more" aria-label={txt("Opciones del proyecto {nombre}", { nombre: este.nombre })} onClick={() => setEdita(este)}><MoreHorizontal size={19} /></button></div> : null}
    <button type="button" className="pz-second" onClick={() => p.onNuevo(este?.id ?? null)}><SquarePen size={17} aria-hidden="true" />{este ? txt("Chat nuevo aquí") : txt("Chat nuevo")}</button>
    <input type="search" className="mc-search" value={busca} placeholder={txt("Buscar un chat")} aria-label={txt("Buscar un chat")} onChange={(e) => setBusca(e.target.value)} />
    {!este && !q && <><h3>{txt("Proyectos")}</h3>{vista.proyectos.map((x) => <div key={x.id} className="mc-row"><button type="button" className="mc-open" onClick={() => setDentro(x.id)}><Folder size={18} aria-hidden="true" /><span>{x.nombre}</span></button><button type="button" className="es-more" aria-label={txt("Opciones del proyecto {nombre}", { nombre: x.nombre })} onClick={() => setEdita(x)}><MoreHorizontal size={19} /></button></div>)}
      <div className="mc-row"><button type="button" className="mc-open" onClick={() => setEdita("nuevo")}><FolderPlus size={18} aria-hidden="true" /><span>{txt("Proyecto nuevo")}</span></button></div></>}
    {[...grupos].map(([name, all]) => <section key={name}><h3>{name}</h3>{all.map((c) => <div key={c.id} className="mc-row" data-on={c.id === p.abierto || undefined}><button type="button" className="mc-open" aria-current={c.id === p.abierto || undefined} onClick={() => p.onChat(c)}>{c.fijado && <Pin size={15} aria-hidden="true" />}<span>{c.titulo}</span></button><button type="button" className="es-more" aria-label={txt("Opciones de {titulo}", { titulo: c.titulo })} onClick={() => setMas(c)}><MoreHorizontal size={19} /></button></div>)}</section>)}
    {!chats.length && <p className="pz-quiet">{q ? txt("No hay ningún chat con ese nombre.") : txt("Aquí saldrán tus chats.")}</p>}
  </div>;
  const cambio = async () => { await p.onCambio(); };
  const sobre = mas ? <OpcionesChat app={app} chat={mas} proyectos={vista.proyectos} onClose={() => setMas(null)} onDone={async (c) => { await cambio(); setMas(null); if (c) p.onMovido(c); else p.onBorrado(mas.id); }} />
    : edita ? <EditaProyecto app={app} proyecto={edita === "nuevo" ? null : edita} onClose={() => setEdita(null)} onDone={async (x) => { await cambio(); setEdita(null); setDentro(x); }} /> : null;
  if (!p.enHoja) return <>{body}{sobre}</>;
  // Una hoja cada vez: así «atrás» cierra la que se ve.
  return sobre ?? <Hoja title={txt("Tus chats")} onClose={p.onClose!}>{body}</Hoja>;
}
function useHacer() {
  const [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  return { busy, bad, hacer: async (job: () => Promise<void>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); setBusy(false); } } };
}
function OpcionesChat({ app, chat, proyectos, onClose, onDone }: { app: AppModelo; chat: ChatModelo; proyectos: ProyectoModelo[]; onClose: () => void; onDone: (c: ChatModelo | null) => Promise<void> }) {
  const [titulo, setTitulo] = useState(chat.titulo), [seguro, setSeguro] = useState(false), { busy, bad, hacer } = useHacer();
  return <Hoja title={txt("Este chat")} onClose={onClose}>
    <label className="pz-field"><span>{txt("Nombre")}</span><input value={titulo} maxLength={120} onChange={(e) => setTitulo(e.target.value)} /></label>
    {proyectos.length > 0 && <label className="pz-field"><span>{txt("Proyecto")}</span><select value={chat.proyecto ?? ""} disabled={busy} onChange={(e) => { const x = e.target.value || null; void hacer(async () => onDone(await setChat(app.id, chat.id, { proyecto: x }))); }}><option value="">{txt("Ninguno")}</option>{proyectos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>}
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    <button type="button" className="pz-main" disabled={busy || !titulo.trim()} onClick={() => void hacer(async () => onDone(await setChat(app.id, chat.id, { titulo: titulo.trim() })))}>{txt("Guardar")}</button>
    {seguro && <p>{txt("Se borra este chat y no se puede recuperar.")}</p>}
    <div className="pz-wrap"><button type="button" className="pz-second" disabled={busy} onClick={() => void hacer(async () => onDone(await setChat(app.id, chat.id, { fijado: !chat.fijado })))}>{chat.fijado ? txt("Dejar de fijar") : txt("Fijar arriba")}</button>
      <button type="button" className="pz-second" data-danger disabled={busy} onClick={() => { if (!seguro) setSeguro(true); else void hacer(async () => { await dropChat(app.id, chat.id); await onDone(null); }); }}>{seguro ? txt("Sí, borrar") : txt("Borrar")}</button></div>
  </Hoja>;
}
function EditaProyecto({ app, proyecto, onClose, onDone }: { app: AppModelo; proyecto: ProyectoModelo | null; onClose: () => void; onDone: (id: string | null) => Promise<void> }) {
  const [nombre, setNombre] = useState(proyecto?.nombre ?? ""), [dice, setDice] = useState(proyecto?.instrucciones ?? ""), [seguro, setSeguro] = useState(false), { busy, bad, hacer } = useHacer();
  return <Hoja title={proyecto ? txt("Este proyecto") : txt("Proyecto nuevo")} onClose={onClose}>
    <label className="pz-field"><span>{txt("Nombre")}</span><input value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} /></label>
    <label className="pz-field"><span>{txt("Lo que")}{" "}{app.nombre} {" "}{txt("debe saber en todos sus chats")}</span><textarea rows={5} maxLength={8000} value={dice} onChange={(e) => setDice(e.target.value)} /></label>
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    <button type="button" className="pz-main" disabled={busy || !nombre.trim()} onClick={() => void hacer(async () => { const x = proyecto ? await setProyecto(app.id, proyecto.id, { nombre: nombre.trim(), instrucciones: dice }) : await addProyecto(app.id, nombre.trim(), dice); await onDone(x.id); })}>{proyecto ? txt("Guardar") : txt("Crear")}</button>
    {proyecto && <>{seguro && <p>{txt("Se quita el proyecto. Sus chats se quedan en la lista.")}</p>}<div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => { if (!seguro) setSeguro(true); else void hacer(async () => { await dropProyecto(app.id, proyecto.id); await onDone(null); }); }}>{seguro ? txt("Sí, quitar") : txt("Quitar el proyecto")}</button></div></>}
  </Hoja>;
}
const ESFUERZOS: readonly [Esfuerzo, string][] = [["rapido", txt("Rápido")], ["normal", txt("Normal")], ["fondo", txt("A fondo")]], LARGOS: readonly [Largo, string][] = [["corto", txt("Cortas")], ["normal", txt("Normales")], ["largo", txt("Largas")]], CALORES: readonly [Calor, string][] = [["preciso", txt("Preciso")], ["normal", txt("Normal")], ["creativo", txt("Creativo")]];
export const dinero = (usd: number) => usd > 0 && usd < 0.01 ? txt("menos de 0,01 $") : `${usd.toLocaleString(local(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
export function Ajustes({ app, vista, onAjusta, onClose, onVacio }: { app: AppModelo; vista: VistaModelo; onAjusta: (a: Partial<AjustesModelo>) => Promise<void>; onClose: () => void; onVacio: () => void }) {
  const a = vista.ajustes, modelo = vista.modelos.find((m) => m.id === a.modelo), [dice, setDice] = useState(a.instrucciones), [seguro, setSeguro] = useState(false), { busy, bad, hacer } = useHacer(), [bajando, setBajando] = useState(false), [malo, setMalo] = useState("");
  const elige = <T extends string>(name: string, all: readonly (readonly [T, string])[], now: T, set: (v: T) => void) => <div className="mc-set" role="group" aria-label={name}><h3>{name}</h3><div className="pz-wrap">{all.map(([v, label]) => <button key={v} type="button" className="pz-second" aria-pressed={v === now} onClick={() => set(v)}>{label}</button>)}</div></div>;
  const baja = async () => {
    setBajando(true); setMalo("");
    try {
      const partes: string[] = [];
      for (const c of vista.chats) { const { mensajes } = await readChat(app.id, c.id); partes.push(`# ${c.titulo}\n\n${mensajes.map((m) => `**${m.de === "persona" ? txt("Tú") : app.nombre}:** ${m.texto}`).join("\n\n")}`); }
      const url = URL.createObjectURL(new Blob([partes.join("\n\n---\n\n")], { type: "text/markdown;charset=utf-8" })), el = document.createElement("a"); el.href = url; el.download = txt("Chats con {app}.md", { app: app.nombre }); document.body.append(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (e) { setMalo(said(e)); } finally { setBajando(false); }
  };
  return <Hoja title={txt("Ajustes de {app}", { app: app.nombre })} onClose={onClose}>
    <div className="mc-set" role="radiogroup" aria-label={txt("Modelo")}><h3>{txt("Modelo")}</h3><div>{vista.modelos.map((m) => <button key={m.id} type="button" role="radio" aria-checked={m.id === a.modelo} className="mc-model" onClick={() => void onAjusta({ modelo: m.id })}><i aria-hidden="true" /><span><b>{m.nombre}</b><small>{m.nota}</small></span><em data-nivel={m.nivel}>{NIVELES[m.nivel]}</em></button>)}{!vista.modelos.length && <p className="pz-quiet">{txt("Falta su llave en el servidor.")}</p>}</div>
      {modelo?.nivel === "gratis" && !modelo.id.startsWith("casa/") && <p className="pz-quiet">{txt("Los gratis pueden guardar lo que escribas para aprender. No les cuentes nada privado.")}</p>}</div>
    {elige(txt("Cuánto piensa"), ESFUERZOS, a.esfuerzo, (esfuerzo) => void onAjusta({ esfuerzo }))}
    {elige(txt("Respuestas"), LARGOS, a.largo, (largo) => void onAjusta({ largo }))}
    {modelo?.calor && elige(txt("Forma de contestar"), CALORES, a.calor, (calor) => void onAjusta({ calor }))}
    <label className="pz-field"><span>{txt("Qué debe saber de ti y cómo quieres que te hable")}</span><textarea rows={4} maxLength={4000} value={dice} onChange={(e) => setDice(e.target.value)} /></label>
    {dice.trim() !== a.instrucciones && <button type="button" className="pz-main" onClick={() => void onAjusta({ instrucciones: dice.trim() })}>{txt("Guardar")}</button>}
    <p className="pz-quiet">{txt("Gastado este mes con")}{" "}{app.nombre}: {dinero(vista.gasto)}</p>
    {(bad || malo) && <p className="pz-error" role="alert">{bad || malo}</p>}
    {vista.chats.length > 0 && <>{seguro && <p>{txt("Se borran todos tus chats con")}{" "}{app.nombre} {" "}{txt("y no se pueden recuperar.")}</p>}<div className="pz-wrap"><button type="button" className="pz-second" disabled={bajando} onClick={() => void baja()}>{bajando ? txt("Preparando…") : txt("Descargar mis chats")}</button><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => { if (!seguro) setSeguro(true); else void hacer(async () => { await dropChats(app.id); onVacio(); }); }}>{seguro ? txt("Sí, borrar todos") : txt("Borrar todos")}</button></div></>}
  </Hoja>;
}
