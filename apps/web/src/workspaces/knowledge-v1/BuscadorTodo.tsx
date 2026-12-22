// BUSCADOR_V1 - "Buscar en todo": repositorios, chats y mediateca en una sola caja.
import { Fragment, useEffect, useState } from "react";
import { FileText, Image as ImageIcon, MessageCircle, Search } from "lucide-react";
import { searchAll, type SearchHit } from "../../api/mediateca";

/** El fragmento llega con **marcas**; se pintan como <mark> sin interpretar HTML. */
function Snippet({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <mark key={i}>{part.slice(2, -2)}</mark> : <Fragment key={i}>{part}</Fragment>)}</>;
}

export default function BuscadorTodo() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "empty-index" | "error">("idle");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) { setHits([]); setState("idle"); return; }
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => {
      setState("loading");
      searchAll(query, ctrl.signal)
        .then(r => { setHits(r.results); setTotal(r.documents ?? 0); setState(r.indexed ? "done" : "empty-index"); })
        .catch(() => { if (!ctrl.signal.aborted) setState("error"); });
    }, 220);
    return () => { ctrl.abort(); window.clearTimeout(timer); };
  }, [q]);

  return (
    <section className="mt-root">
      <header className="mt-head">
        <div>
          <h2>Buscar en todo</h2>
          <p>Proyectos, documentos, chats y mediateca de la empresa.</p>
        </div>
      </header>
      <label className="mt-search mt-search--big">
        <Search size={18} aria-hidden="true" />
        <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="¿Qué estás buscando?" />
      </label>
      {state === "loading" && hits.length === 0 && <p className="mt-note" role="status">Buscando…</p>}
      {state === "empty-index" && <p className="mt-note">El buscador todavía no ha recorrido la información de la empresa.</p>}
      {state === "error" && <p className="mt-note" role="alert">No he podido buscar ahora mismo.</p>}
      {state === "done" && hits.length === 0 && <p className="mt-note">No he encontrado nada con «{q.trim()}».</p>}
      {hits.length > 0 && <p className="mt-count">{hits.length} resultados entre {total.toLocaleString("es-ES")} documentos</p>}
      <ol className="mt-results">
        {hits.map(h => (
          <li key={h.id}>
            <span className="mt-kind" aria-hidden="true">
              {h.kind === "chat" ? <MessageCircle size={16} /> : h.kind === "medio" ? <ImageIcon size={16} /> : <FileText size={16} />}
            </span>
            <div>
              <strong>{h.title}{h.heading && h.heading !== h.title ? <em> — {h.heading}</em> : null}</strong>
              <small>{h.project} · {h.path}</small>
              <p><Snippet text={h.snippet} /></p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
