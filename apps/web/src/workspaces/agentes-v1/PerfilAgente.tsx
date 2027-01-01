// El perfil de un agente en el móvil: su cara, su muro con lo que ha hecho de verdad y su ficha.
//
// PERFIL_AGENTE_V1 - al abrirlo, la caja de escribir de abajo ya habla con él. El muro solo cuenta lo que consta.
import { local, txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleAlert, Clock3, FileText } from "lucide-react";
import { readProfessional, type ProfessionalFile, type WorkState } from "../../api/professionals";
import { ProfessionalFicha } from "../agenda-v1/ProfessionalSheet";
import type { Person } from "../agenda-v1/model";
import { Abajo } from "../piel-v1/Abajo";
import { Cortina, Dato } from "../bloques-v1/Cortina";
import { useMazo, type Carta } from "../bloques-v1/Mazo";
import { Foto, Pantalla } from "../piel-v1/Piel";
import { useVuelve } from "../../lib/pulgar-sitio";
import "../piel-v1/espacio.css";
import "../agenda-v1/agenda.css";
import "./perfil-agente.css";

const DICE: Record<WorkState, string> = { success: txt("Terminado"), working: txt("En ello"), failed: txt("No salió"), queued: txt("En espera"), scheduled: txt("Programado"), other: txt("Pendiente") };
interface Entrada { id: string; tipo: "informe" | "trabajo"; estado?: WorkState; titulo: string; texto?: string; puntos?: string[]; cuando: string }
/** Lo suyo, de lo último a lo primero. */
export function muroDe(f: ProfessionalFile): Entrada[] {
  return [
    ...(f.reports?.items ?? []).map((r): Entrada => ({ id: `i-${r.id}`, tipo: "informe", titulo: r.title, texto: r.summary, puntos: r.proposals, cuando: `${r.day}T12:00:00` })),
    ...f.work.map((w): Entrada => ({ id: `t-${w.id}`, tipo: "trabajo", estado: w.state, titulo: w.title, cuando: w.at })),
  ].sort((a, b) => b.cuando.localeCompare(a.cuando));
}
/** El muro como mazo: se toca una y desde ahí se pasa a las demás. */
function MuroAbierto({ cartas, primera, titulo, onClose }: { cartas: readonly Carta[]; primera: string; titulo: string; onClose: () => void }) { return <Cortina titulo={titulo} mazo={useMazo(cartas, titulo, primera)} onClose={onClose} />; }
const fecha = (c: string) => new Date(c).toLocaleDateString(local(), { day: "numeric", month: "long" });

export default function PerfilAgente({ person, habla, onBack }: { person: Person; /** El servidor deja hablar con él. */ habla: boolean; onBack: () => void }) {
  const [parte, setParte] = useState<"muro" | "ficha">("muro"), [file, setFile] = useState<ProfessionalFile | null>(null), [bad, setBad] = useState("");
  const [mira, setMira] = useState<string | null>(null);
  const sucia = useRef(false), volver = () => { if (!sucia.current || window.confirm(txt("Tienes cambios sin guardar. ¿Salir de la ficha?"))) onBack(); };
  useVuelve(volver);
  useEffect(() => {
    const c = new AbortController();
    readProfessional(person.id, c.signal).then(setFile, (e: unknown) => { if (!c.signal.aborted) setBad(e instanceof Error ? e.message : txt("No se ha podido abrir.")); });
    return () => c.abort();
  }, [person.id]);
  const muro = file ? muroDe(file) : [];
  return (
    <Pantalla className="es-root pa-root">
      <button type="button" className="pa-volver" aria-label={txt("Volver")} onClick={volver} />
      <header className="pa-cara">
        <Foto agent={person.id} name={person.name} size={128} />
        <h1>{person.name}</h1>
        <p>{file?.role ?? person.area}</p>
        <small>{habla ? txt("Escribe abajo y le llega a {nombre}.", { nombre: person.name }) : txt("Ahora no puedes escribirle: abajo sigues con quien estabas.")}</small>
      </header>
      <Abajo><nav className="es-tabs" aria-label={txt("Partes del perfil")}>{([["muro", txt("Muro")], ["ficha", "Ficha"]] as const).map(([k, l]) => <button key={k} type="button" aria-current={parte === k ? "page" : undefined} onClick={() => { if (k !== parte && (!sucia.current || window.confirm(txt("Tienes cambios sin guardar. ¿Salir de la ficha?")))) { sucia.current = false; setParte(k); } }}>{l}</button>)}</nav></Abajo>
      <div className="es-body">
        {parte === "ficha" ? <div className="ag-sheet ag-file pa-ficha"><ProfessionalFicha person={person} state={(d, b) => { sucia.current = d || b; }} /></div> : <>
          {bad && <p className="pz-error" role="alert">{bad}</p>}
          {!file && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
          {file && (file.plan?.length ?? 0) > 0 && <section className="es-card"><h2>{txt("Hoy")}</h2><ul className="pa-hoy">{file.plan!.map((i) => <li key={i.id} data-hecho={i.done || undefined}><time>{i.time}</time><span>{i.title}</span></li>)}</ul></section>}
          {muro.map((e) => <article key={e.id} className="es-card pa-post" role="button" tabIndex={0} aria-haspopup="dialog" onClick={() => setMira(e.id)} onKeyDown={(k) => { if (k.key === "Enter") setMira(e.id); }}>
            <header><Foto agent={person.id} name={person.name} size={40} /><div><b>{person.name}</b><small>{fecha(e.cuando)}</small></div>
              <span data-estado={e.estado ?? "informe"}>{e.tipo === "informe" ? <FileText size={15} /> : e.estado === "success" ? <CheckCircle2 size={15} /> : e.estado === "failed" ? <CircleAlert size={15} /> : <Clock3 size={15} />}{e.tipo === "informe" ? txt("Informe") : DICE[e.estado ?? "other"]}</span></header>
            <p>{e.titulo}</p>{e.texto && <p className="pz-quiet">{e.texto}</p>}
            {!!e.puntos?.length && <ul>{e.puntos.map((p, i) => <li key={i}>{p}</li>)}</ul>}
          </article>)}
          {mira && <MuroAbierto titulo={txt("Muro de {nombre}", { nombre: person.name })} primera={mira} onClose={() => setMira(null)} cartas={muro.map((e): Carta => ({ id: e.id, titulo: e.titulo, texto: e.texto, icono: e.tipo === "informe" ? FileText : CheckCircle2, marca: e.tipo === "informe" ? txt("Informe") : DICE[e.estado ?? "other"], cuando: fecha(e.cuando), ...(e.puntos?.length ? { detalle: () => <Dato titulo={txt("Propone")}><ul>{e.puntos!.map((p, i) => <li key={i}>{p}</li>)}</ul></Dato> } : {}) }))} />}
          {file && !muro.length && <p className="pz-quiet pa-vacio">{txt("Todavía no hay nada en su muro. Cuando {nombre} termine un trabajo o un informe, saldrá aquí.", { nombre: person.name })}</p>}
        </>}
      </div>
    </Pantalla>
  );
}
