// PORTAL_V1 - lo que ve un cliente con su enlace. Sin sesión, sin cookies y sin nada más de la aplicación.
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Pagina } from "@agente/domain/fichas";
import { BrandLockup } from "../components/BrandMark";
import { Pantalla } from "../workspaces/piel-v1/Piel";
import "./portal.css";

const day = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00` : v).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
const lines = (v?: string) => (v ?? "").split("\n").map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean);
export default function Portal() {
  const [page, setPage] = useState<Pagina | null>(null), [bad, setBad] = useState(""), [turn, setTurn] = useState(0);
  useEffect(() => {
    const c = new AbortController(), again = () => setTurn((n) => n + 1); setBad("");
    fetch("/api/portal", { method: "POST", credentials: "omit", signal: c.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ llave: location.hash.slice(1) }) })
      .then(async (r) => { const body = await r.json().catch(() => null) as (Pagina & { error?: string }) | null; if (!r.ok || !body) throw new Error(body?.error ?? "No se ha podido abrir."); setPage(body); document.title = body.nombre; })
      .catch((e: unknown) => { if (!c.signal.aborted) setBad(e instanceof TypeError ? "No hay conexión. Prueba otra vez." : e instanceof Error ? e.message : "No se ha podido abrir."); });
    window.addEventListener("hashchange", again); return () => { c.abort(); window.removeEventListener("hashchange", again); };
  }, [turn]);
  return (
    <Pantalla className="po-root"><main>
      {bad ? <div className="po-card"><h1>No se puede abrir</h1><p>{bad}</p><button type="button" className="pz-second" onClick={() => setTurn((n) => n + 1)}>Probar otra vez</button></div> : !page ? <p className="pz-quiet" role="status">Abriendo…</p> : <>
        <header>{page.empresa && <p>{page.empresa}</p>}<h1>{page.nombre}</h1></header>
        {page.mensaje && <p className="po-say">{page.mensaje}</p>}
        {page.fecha && <div className="po-card po-date"><small>Entrega prevista</small><b>{day(page.fecha)}</b></div>}
        {lines(page.hecho).length > 0 && <section className="po-card"><h2>Ya está hecho</h2><ul data-done>{lines(page.hecho).map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
        {lines(page.siguiente).length > 0 && <section className="po-card"><h2>Qué viene ahora</h2><ul>{lines(page.siguiente).map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
        {page.enlace && /^https?:\/\//.test(page.enlace) && <a className="pz-main" href={page.enlace} target="_blank" rel="noreferrer noopener">Abrir <ExternalLink size={17} /></a>}
        <small className="pz-quiet">Actualizado el {day(page.cambiada)}</small></>}
      <footer><BrandLockup /></footer>
    </main></Pantalla>
  );
}
