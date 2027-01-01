// ASISTENTE_VOZ_V1 - Ajustes > Asistente.
import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { callsStatus } from "../api/calls";
import { choose, report, useChoices, useRunning, type Choices } from "./ajustes";
import { reachable } from "./Asistente";
import { printOf, type VoicePrint } from "./huella";
import { WAKE_NAMES } from "./nombres";
import { record } from "./oido";
import { forgetPrint, markOf, readPrint, savePrint } from "./quien";
import "./asistente.css";

/** Con todos los sonidos del español y los nombres a los que se llama. */
const READING = "Hey Laia, ¿qué tengo hoy? Hey Marcos, resúmeme los correos de esta mañana. Me gusta trabajar temprano, con la ventana abierta y un café bien caliente. Hey Claude, revisa el último cambio. Hey Codex, ¿cómo va eso? Ayer llovió muchísimo, pero hoy ha salido el sol y la gente pasea junto al mar. Quiero que todo quede claro, sencillo y listo antes del jueves.";
const NEED = 24;

export default function AsistentePage({ user, demo }: { user: string; demo: boolean }) {
  const choices = useChoices(), { state, problem, available } = useRunning();
  const [print, setPrint] = useState<VoicePrint | null>(() => readPrint(user));
  const [teaching, setTeaching] = useState(false), wasOn = useRef(false);
  useEffect(() => {
    if (demo || available) return;
    let off = false;
    void callsStatus().then((status) => { if (!off) report({ available: [...reachable(status.agents, status.tools).keys()] }); }).catch(() => {});
    return () => { off = true; };
  }, [demo, available]);
  const names = WAKE_NAMES.filter(({ key }) => demo || !available || available.includes(key));
  const toggle = (name: "mine" | "written" | "follow" | "awake", label: string, hint: string, disabled = false) => (
    <label className="asv-set"><b>{label}<small>{hint}</small></b>
      <input type="checkbox" role="switch" checked={choices[name]} disabled={disabled} onChange={(event) => choose({ [name]: event.target.checked } as Partial<Choices>)} /></label>
  );
  const doing = !choices.on ? txt("Apagado") : state === "loading" ? txt("Preparándome…") : state === "on" ? txt("Te escucho si me llamas") : state === "needs-touch" ? txt("Toca la pantalla y te escucho") : txt("En pausa");
  if (teaching) return <Teach user={user} onDone={(made) => { setTeaching(false); if (made) { setPrint(made); choose({ mine: true }); } if (wasOn.current) choose({ on: true }); }} />;
  return (
    <div className="aj-body">
      <section className="aj-group">
        <label className="asv-set asv-main"><b>{txt("Escuchar")}<small>{demo ? txt("En la demo no escucha.") : doing}</small></b>
          <input type="checkbox" role="switch" checked={choices.on} disabled={demo} onChange={(event) => { report({ problem: "" }); choose({ on: event.target.checked }); }} /></label>
      </section>
      {problem && <p className="aj-message" data-ok="false" role="status">{problem}</p>}
      <p className="aj-text">{txt("Di «hey» y un nombre, y pídele algo: «Hey Laia, ¿qué tengo hoy?». La primera vez se bajan 40 MB, mejor con wifi.")}</p>
      <h3 className="asv-title">{txt("A quién puedes llamar")}</h3>
      <div className="asv-names">
        {names.map(({ key, label }) => { const on = !choices.off.includes(key); return <button type="button" key={key} aria-pressed={on} onClick={() => choose({ off: on ? [...choices.off, key] : choices.off.filter((name) => name !== key) })}>{txt("Hey")}{" "}{label}</button>; })}
      </div>
      <h3 className="asv-title">{txt("Solo mi voz")}</h3>
      <section className="aj-group">
        {toggle("mine", txt("Que solo me haga caso a mí"), print ? txt("Conoce tu voz.") : txt("Primero enséñale tu voz."), !print)}
        <div className="asv-actions">
          <button type="button" className="aj-link" disabled={demo} onClick={() => { wasOn.current = choices.on; choose({ on: false }); setTeaching(true); }}>{print ? txt("Enseñársela otra vez") : txt("Enseñarle mi voz")}</button>
          {print && <button type="button" className="aj-link" onClick={() => { forgetPrint(user); setPrint(null); choose({ mine: false }); }}>{txt("Olvidarla")}</button>}
        </div>
      </section>
      <p className="aj-text">{txt("Tu voz se queda en este móvil. Es una ayuda, no una contraseña: enviar, borrar o pagar siempre te lo pide con el dedo.")}</p>
      <h3 className="asv-title">{txt("Cómo contesta")}</h3>
      <section className="aj-group">
        {toggle("written", txt("Siempre por escrito"), txt("Si no, dile «por escrito» cuando lo quieras así."))}
        {toggle("follow", txt("Seguir hablando"), txt("Unos segundos después de contestar, sin repetir el nombre."))}
        {toggle("awake", txt("Pantalla encendida"), txt("Con la pantalla apagada no puede escuchar."))}
      </section>
      <h3 className="asv-title">{txt("También entiende")}</h3>
      <ul className="asv-says"><li>{txt("«Hey Laia, abre la agenda»")}</li><li>{txt("«Hey Claude, revisa el último cambio»")}</li><li>{txt("«Para» o «repite»")}</li><li>{txt("«Hey Ana, apágate»")}</li></ul>
      <p className="aj-text">{txt("Si nadie le llama en media hora, se apaga solo.")}</p>
    </div>
  );
}

function Teach({ user, onDone }: { user: string; onDone(print: VoicePrint | null): void }) {
  const [state, setState] = useState<"ready" | "recording" | "working">("ready");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const mic = useRef<{ stop(): void } | null>(null), gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; mic.current?.stop(); }; }, []);
  const start = async () => {
    setError(""); setSeconds(0); setState("recording");
    const pieces: Float32Array[][] = [[]];
    let rate = 16000, spoken = 0, size = 0, ended = false;
    const finish = async () => {
      if (ended) return;
      ended = true; mic.current?.stop(); mic.current = null; setState("working");
      try {
        const marks: Float32Array[] = [];
        for (const piece of pieces) if (piece.reduce((n, c) => n + c.length, 0) > rate * 1.5) marks.push((await markOf(piece, rate)).mark);
        const made = printOf(marks);
        if (gone.current) return;
        if (!made) { setError(txt("No me ha quedado clara tu voz. Repítelo en un sitio tranquilo, tú solo.")); setState("ready"); return; }
        savePrint(user, made); onDone(made);
      } catch { if (!gone.current) { setError(txt("No se ha podido aprender tu voz. Revisa la conexión y prueba otra vez.")); setState("ready"); } }
    };
    try {
      const opened = await record((chunk, value) => {
        if (ended) return;
        rate = value; pieces.at(-1)!.push(chunk); size += chunk.length; spoken += chunk.length / value;
        if (size > value * 2.4) { pieces.push([]); size = 0; }
        setSeconds(Math.min(NEED, Math.floor(spoken)));
        if (spoken >= NEED) void finish();
      });
      if (gone.current || ended) opened.stop(); else mic.current = opened;
    } catch { setError(txt("Necesito permiso para usar el micrófono.")); setState("ready"); }
  };
  return (
    <div className="aj-body">
      <p className="aj-text">{state === "recording" ? txt("Lee en voz alta, como hablas siempre. Se para solo.") : txt("Vas a leer este texto, medio minuto. Mejor en silencio y sin nadie al lado.")}</p>
      <blockquote className="asv-reading">{READING}</blockquote>
      {state === "recording" && <div className="asv-bar" role="progressbar" aria-label={txt("Voz aprendida")} aria-valuemin={0} aria-valuemax={NEED} aria-valuenow={seconds}><i style={{ width: `${seconds / NEED * 100}%` }} /></div>}
      {state === "working" && <p className="aj-text" role="status">{txt("Aprendiendo tu voz… La primera vez se bajan 28 MB.")}</p>}
      {error && <p className="aj-message" data-ok="false" role="alert">{error}</p>}
      {state === "ready" && <button type="button" className="aj-primary" onClick={() => void start()}>{txt("Empezar a leer")}</button>}
      {state !== "working" && <button type="button" className="aj-link" onClick={() => onDone(null)}>{txt("Ahora no")}</button>}
    </div>
  );
}
