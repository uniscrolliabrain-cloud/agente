// OPORTUNIDADES_V1 - los negocios que la empresa ha aceptado, listos para trabajar con Marcos.
import { useEffect, useState } from "react";
import { txt, txtN, local } from "../../i18n";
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
  if (failed) return <p className="pz-error" role="alert">{txt("Ahora mismo no puedo leer tus oportunidades.")}</p>;
  if (!leads) return <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>;
  if (!found.length) return <div className="pz-empty">{leads.length ? <p>{txt("No encuentro nada con eso.")}</p> : <><h2>{txt("Aún no hay ninguna")}</h2><p>{txt("Pídele a Marcos que busque negocios de tu zona y guarda los que te gusten.")}</p>{talk && <button type="button" className="pz-main" onClick={() => talk(txt("Busca negocios de mi zona que puedan necesitarnos."))}>{txt("Pedírselo a Marcos")}</button>}</>}</div>;
  return (
    <section aria-label={txt("Oportunidades")}>
      <p className="pz-quiet">{found.length === 1 ? txt("1 oportunidad") : txtN(found.length, "{n} oportunidad", "{n} oportunidades")}</p>
      {found.slice(0, shown).map((l) => { const web = webLink(l.website), map = webLink(l.mapsUrl); return (
        <article className="cu-lead" key={l.ref}>
          <div><b>{l.name}</b><span>{l.address}</span>{l.rating ? <span>{l.rating.toLocaleString(local())} {" "}{txt("de 5")}{l.reviews ? txtN(l.reviews, " · {n} opinión", " · {n} opiniones") : ""}</span> : null}</div>
          <div className="pz-wrap" role="group" aria-label={txt("Acciones de {nombre}", { nombre: l.name })}>
            {talk && <button type="button" className="pz-second" onClick={() => talk(txt("Ayúdame a preparar el primer contacto con {nombre}, en {direccion}{web}.", { nombre: l.name, direccion: l.address, web: web ? txt(". Su web es {web}", { web }) : txt(". No tiene web guardada") }))}>{txt("Preparar con Marcos")}</button>}
            {l.phone && <a className="pz-second" href={`tel:${l.phone.replace(/[^+\d]/g, "")}`}>{txt("Llamar")}</a>}
            {web && <a className="pz-second" href={web} target="_blank" rel="noreferrer noopener">{txt("Web")}</a>}
            {map && <a className="pz-second" href={map} target="_blank" rel="noreferrer noopener">{txt("Mapa")}</a>}
          </div>
        </article>); })}
      {found.length > shown && <div className="cu-more"><button type="button" className="pz-second" onClick={() => setShown((n) => n + PAGE)}>{txt("Ver más")}</button></div>}
    </section>
  );
}
