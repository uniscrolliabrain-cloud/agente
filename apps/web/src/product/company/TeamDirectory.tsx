// EQUIPO_V2 - los profesionales digitales con su cara y lo que llevan hoy, y las personas de la empresa.
import { useEffect, useState } from "react";
import { txt } from "../../i18n";
import { MessageCircle, Search } from "lucide-react";
import { apiFetch, captureSession } from "../../api/client";
import { getCompanyOverview } from "../../api/company";
import { useTeam } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { ProfessionalSheet } from "../../workspaces/agenda-v1/ProfessionalSheet";
import { professionalOf, type Person } from "../../workspaces/agenda-v1/model";
import { Cabecera, Foto, Pantalla } from "../../workspaces/piel-v1/Piel";
import { refKey } from "../base/contracts";
import { peopleFromCompany, readIdentities, searchDirectory, type DirectoryEntry, type Identity } from "./directory";
import "../../workspaces/piel-v1/espacio.css";
import "../../workspaces/piel-v1/cuadros.css";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("es").trim();
export function TeamDirectory() {
  const [session] = useState(captureSession), [people, setPeople] = useState<DirectoryEntry[] | null>(null), [identities, setIdentities] = useState<Identity[] | null>(null);
  const [query, setQuery] = useState(""), [again, setAgain] = useState(0), [sheet, setSheet] = useState<Person | null>(null), [loading, setLoading] = useState(true);
  const bridge = useAppBridge(), team = useTeam();
  useEffect(() => {
    const ctl = new AbortController(), tenant = session.session?.tenantId;
    setPeople(null); setIdentities(null); setLoading(true);
    if (!tenant || !session.isCurrent()) { setLoading(false); return; }
    void Promise.allSettled([
      getCompanyOverview(ctl.signal).then((r) => peopleFromCompany(r, tenant)),
      apiFetch<unknown>("/api/agent-personas", { signal: ctl.signal }).then((r) => readIdentities(r, tenant)),
    ]).then(([p, i]) => { if (!ctl.signal.aborted && session.isCurrent()) { setPeople(p.status === "fulfilled" ? p.value : null); setIdentities(i.status === "fulfilled" ? i.value : null); setLoading(false); } });
    return () => ctl.abort();
  }, [session, again]);
  if (!session.isCurrent()) return null;
  const humans = searchDirectory(people ?? [], query, "person"), crew = (identities ?? []).filter((i) => norm(`${i.name} ${i.role}`).includes(norm(query)));
  const retry = <button type="button" className="pz-second" onClick={() => setAgain((n) => n + 1)}>{txt("Probar otra vez")}</button>;
  /** Solo lo que hay apuntado hoy en la agenda; nunca que esté conectado o trabajando. */
  const today = (p: Person | undefined) => { const t = team?.find((x) => x.person === p?.id); return !t?.planned ? "" : t.done >= t.planned ? txt("Hoy, todo hecho") : txt("Hoy, {hechos} de {total}", { hechos: t.done, total: t.planned }); };
  return (
    <Pantalla className="es-root cu-wide">
      <Cabecera title={txt("Equipo")} star onBack={() => bridge?.go("apps")} action={null} />
      <div className="es-body">
        <label className="es-search"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={txt("Buscar por nombre o por lo que hace")} aria-label={txt("Buscar en el equipo")} /></label>
        {loading ? <p className="pz-quiet" role="status">{txt("Abriendo…")}</p> : <>
          <h2 className="cu-title">{txt("Tus profesionales")}{" "}{crew.length > 0 && <small>{crew.length}</small>}</h2>
          {identities === null ? <><p className="pz-error" role="alert">{txt("Ahora mismo no puedo leer tus profesionales.")}</p>{retry}</>
            : !crew.length ? <p className="pz-quiet">{query.trim() ? txt("Nadie coincide con eso.") : txt("Tu empresa todavía no tiene profesionales.")}</p>
            : <div className="cu-cards">{crew.map((i) => { const person = professionalOf(i.id), said = today(person); return (
              <button key={i.id} type="button" className="cu-card" disabled={!person} onClick={() => { if (person) (bridge?.agente ?? (() => setSheet(person)))(person.id); }}><Foto agent={person?.id} name={i.name} size={72} /><b>{i.name}</b><small>{i.role}</small>{said && <span className="cu-tag">{said}</span>}</button>); })}</div>}
          <h2 className="cu-title">{txt("Personas")}{" "}{humans.length > 0 && <small>{humans.length}</small>}</h2>
          {people === null ? <><p className="pz-error" role="alert">{txt("Ahora mismo no puedo leer las personas de tu empresa.")}</p>{retry}</>
            : !humans.length ? <p className="pz-quiet">{txt("Nadie coincide con eso.")}</p>
            : humans.map((p) => <div className="es-row cu-still" key={refKey(p.ref)}><Foto name={p.name} size={44} /><span><b>{p.name}</b><small>{p.description}{p.enabled ? "" : " " + txt("· cuenta apagada")}</small></span></div>)}
          {bridge && <div className="cu-more"><button type="button" className="pz-second" onClick={() => bridge.go("chat")}><MessageCircle size={16} /> {" "}{txt("Hablar con tu equipo")}</button></div>}
        </>}
      </div>
      {sheet && <ProfessionalSheet person={sheet} onClose={() => setSheet(null)} />}
    </Pantalla>
  );
}
