// OPORTUNIDADES_V1 - los negocios que la empresa ha aceptado, listos para trabajar con Marcos.
import { useEffect, useState } from "react";
import { captureSession } from "../../api/client";
import { findLeads, listLeads, webLink, type Lead } from "../../api/leads";
import { useTalkTo } from "../../hooks/useTalkTo";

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
  if (failed) return <p className="pz-error" role="alert">Ahora mismo no puedo leer tus oportunidades.</p>;
  if (!leads) return <p className="pz-quiet" role="status">Abriendo…</p>;
  if (!found.length) return <div className="pz-empty">{leads.length ? <p>No encuentro nada con eso.</p> : <><h2>Aún no hay ninguna</h2><p>Pídele a Marcos que busque negocios de tu zona y guarda los que te gusten.</p>{talk && <button type="button" className="pz-main" onClick={() => talk("Busca negocios de mi zona que puedan necesitarnos.")}>Pedírselo a Marcos</button>}</>}</div>;
  return (
    <section aria-label="Oportunidades">
      <p className="pz-quiet">{found.length === 1 ? "1 oportunidad" : `${found.length.toLocaleString("es-ES")} oportunidades`}</p>
      {found.slice(0, shown).map((l) => { const web = webLink(l.website), map = webLink(l.mapsUrl); return (
        <article className="cu-lead" key={l.ref}>
          <div><b>{l.name}</b><span>{l.address}</span>{l.rating ? <span>{l.rating.toLocaleString("es-ES")} de 5{l.reviews ? ` · ${l.reviews.toLocaleString("es-ES")} opiniones` : ""}</span> : null}</div>
          <div className="pz-wrap" role="group" aria-label={`Acciones de ${l.name}`}>
            {talk && <button type="button" className="pz-second" onClick={() => talk(`Ayúdame a preparar el primer contacto con ${l.name}, en ${l.address}${web ? `. Su web es ${web}` : ". No tiene web guardada"}.`)}>Preparar con Marcos</button>}
            {l.phone && <a className="pz-second" href={`tel:${l.phone.replace(/[^+\d]/g, "")}`}>Llamar</a>}
            {web && <a className="pz-second" href={web} target="_blank" rel="noreferrer noopener">Web</a>}
            {map && <a className="pz-second" href={map} target="_blank" rel="noreferrer noopener">Mapa</a>}
          </div>
        </article>); })}
      {found.length > shown && <div className="cu-more"><button type="button" className="pz-second" onClick={() => setShown((n) => n + PAGE)}>Ver más</button></div>}
    </section>
  );
}
