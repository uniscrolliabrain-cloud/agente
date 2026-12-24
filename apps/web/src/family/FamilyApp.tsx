// FAMILIA_V1 - el espacio de un hijo del fundador. No monta la aplicación de la empresa ni pide sus datos.
import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import { Building2, ChevronRight, LogOut, MessageCircle, PlayCircle, X } from "lucide-react";
import FamilyChat from "./FamilyChat";
import { COLORS, FACES, WORLD } from "./people";
import { type Change, liveSource, type Source, type Space, type Speaker } from "./source";
import Welcome from "./Welcome";
import "./family.css";

const World = lazy(() => import("../workspaces/world-studio-v1/WorldStudioWorkspace"));
type Page = "welcome" | "home" | "world" | Speaker;

export default function FamilyApp({ source = liveSource, onLeave, onCompany }: { source?: Source; onLeave(): void; onCompany?: () => void }) {
  const [space, setSpace] = useState<Space | null>(null), [page, setPage] = useState<Page>("home"), [error, setError] = useState(""), [again, setAgain] = useState(0);
  useEffect(() => {
    let current = true; setError("");
    source.load().then((s) => { if (current) { setSpace(s); setPage(s.welcome.doneAt ? "home" : "welcome"); } }, (e: Error) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [source, again]);
  // El botón «atrás» del móvil vuelve a casa en lugar de salir de la aplicación.
  useEffect(() => { const back = () => setPage((p) => p === "welcome" ? p : "home"); addEventListener("popstate", back); return () => removeEventListener("popstate", back); }, []);
  const go = (next: Page) => { if (next !== "home" && page === "home") history.pushState({ familia: next }, ""); setPage(next); };
  const change = (c: Change) => { setSpace((s) => s && { ...s, ...(c.language ? { language: c.language } : {}), ...(c.color ? { color: c.color } : {}) }); void source.save(c).catch(() => undefined); };
  const color = COLORS.find(([id]) => id === space?.color)?.[1] ?? COLORS[0][1];
  return (
    <div className="fam" style={{ "--fam": color } as CSSProperties}>
      {source.rehearsal && <button type="button" className="fam-rehearsal" onClick={onLeave}><X size={16} aria-hidden="true" />Ensayo · Salir</button>}
      {!space ? <main className="fam-wait">{error ? <><p role="alert">{error}</p><button type="button" className="fam-cta" onClick={() => setAgain((n) => n + 1)}>Probar otra vez</button><button type="button" className="fam-link" onClick={onLeave}>Salir</button></> : <p role="status">Preparando tu espacio…</p>}</main>
        : page === "welcome" ? <Welcome space={space} source={source} onChange={change} onDone={(next) => { setSpace({ ...space, welcome: { step: null, doneAt: space.welcome.doneAt ?? new Date().toISOString() } }); history.pushState({ familia: next }, ""); setPage(next); }} />
        : page === "world" ? <div className="fam-world"><Suspense fallback={<main className="fam-wait"><p role="status">Abriendo el mundo…</p></main>}><World /></Suspense>
            <nav><button type="button" onClick={() => setPage("home")}>Mi espacio</button><span>En construcción</span><button type="button" onClick={() => setPage("gonzo")}><MessageCircle size={18} aria-hidden="true" />Gonzo</button></nav></div>
        : page === "home" ? <main className="fam-home">
            <header><h1>Hola, {space.name}</h1><p>Este es tu espacio.</p></header>
            {(["laia", "gonzo"] as const).map((id) => <button type="button" className="fam-card" key={id} onClick={() => go(id)}><img src={FACES[id].face} alt="" /><span><strong>{FACES[id].name}</strong><small>{FACES[id].what}</small></span><ChevronRight size={22} aria-hidden="true" /></button>)}
            <button type="button" className="fam-worldcard" onClick={() => go("world")}><img src={WORLD} alt="" /><span><strong>Nuestro mundo</strong><small>En construcción. Entra a mirar.</small></span></button>
            {onCompany && <button type="button" className="fam-card" onClick={onCompany}><Building2 size={30} aria-hidden="true" /><span><strong>AgntiaPro</strong><small>La aplicación de papá</small></span><ChevronRight size={22} aria-hidden="true" /></button>}
            <section><h2>Tu color</h2><div className="fam-colors">{COLORS.map(([id, hex]) => <button type="button" key={id} aria-label={id} aria-pressed={(space.color ?? "violeta") === id} style={{ background: hex }} onClick={() => change({ color: id })} />)}</div></section>
            <footer><button type="button" onClick={() => { void source.save({ restart: true }).catch(() => undefined); setSpace({ ...space, welcome: { ...space.welcome, step: null } }); setPage("welcome"); }}><PlayCircle size={19} aria-hidden="true" />Ver la bienvenida otra vez</button>
              <button type="button" onClick={onLeave}><LogOut size={19} aria-hidden="true" />Salir</button></footer>
          </main>
        : <FamilyChat key={page} agent={page} name={space.name} language={space.language} source={source} onBack={() => setPage("home")} />}
    </div>
  );
}
