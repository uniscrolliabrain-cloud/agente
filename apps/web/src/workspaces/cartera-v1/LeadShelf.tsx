// OPORTUNIDADES_V1 - los negocios que la empresa ha aceptado, listos para trabajar con Marcos.
import { useEffect, useState } from "react";
import { captureSession } from "../../api/client";
import { findLeads, listLeads, webLink, type Lead } from "../../api/leads";
import { useTalkTo } from "../../hooks/useTalkTo";
import "./leads.css";

const PAGE = 40;
export default function LeadShelf({ query }: { query: string }) {
  const [session] = useState(captureSession);
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const talk = useTalkTo("marcos");
  useEffect(() => {
    const c = new AbortController();
    listLeads(c.signal).then((l) => { if (session.isCurrent()) setLeads(l); }, () => { if (!c.signal.aborted) setFailed(true); });
    return () => c.abort();
  }, [session]);
  const found = findLeads(leads ?? [], query);
  return (
    <section className="ld" aria-label="Oportunidades">
      <h2>Oportunidades{leads ? <small>{found.length.toLocaleString("es-ES")}</small> : null}</h2>
      {failed ? <p role="alert">Ahora mismo no puedo leer tus oportunidades.</p> : !leads ? <p role="status">Buscando tus oportunidades…</p>
        : !found.length ? <p>{leads.length ? "Ninguna coincide con tu búsqueda." : "Todavía no has guardado ninguna. Pídele a Marcos que busque negocios de tu zona."}</p>
        : <ul>{found.slice(0, shown).map((l) => { const web = webLink(l.website), map = webLink(l.mapsUrl); return (
          <li key={l.ref}>
            <div><strong>{l.name}</strong><span>{l.address}</span>{l.rating ? <span>{l.rating.toLocaleString("es-ES")} de 5{l.reviews ? ` · ${l.reviews.toLocaleString("es-ES")} opiniones` : ""}</span> : null}</div>
            <nav aria-label={`Acciones de ${l.name}`}>
              {talk && <button type="button" onClick={() => talk(`Ayúdame a preparar el primer contacto con ${l.name}, en ${l.address}${web ? `. Su web es ${web}` : ". No tiene web guardada"}.`)}>Preparar con Marcos</button>}
              {l.phone && <a href={`tel:${l.phone.replace(/[^+\d]/g, "")}`}>Llamar</a>}
              {web && <a href={web} target="_blank" rel="noreferrer noopener">Web</a>}
              {map && <a href={map} target="_blank" rel="noreferrer noopener">Mapa</a>}
            </nav>
          </li>); })}</ul>}
      {found.length > shown && <button type="button" onClick={() => setShown((n) => n + PAGE)}>Ver más</button>}
    </section>
  );
}
