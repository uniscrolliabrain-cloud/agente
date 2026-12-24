// FAMILIA_V1 - Ajustes › Espacio de mi hijo. Solo el fundador puede guardarlo; en la demo solo se ensaya.
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { familyAccess, familyMember, inviteFamily, type FamilyAccess, type FamilyMember } from "../api/family";
import { SCHOOL_DEFAULT } from "../../../../packages/domain/src/family-welcome";
import FamilyApp from "./FamilyApp";
import { rehearsalSource, type Source } from "./source";

export default function FamilySettings({ demo }: { demo: boolean }) {
  const [member, setMember] = useState<FamilyMember | null>(null), [ready, setReady] = useState(demo);
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [school, setSchool] = useState(SCHOOL_DEFAULT), [access, setAccess] = useState<FamilyAccess>("completo");
  const [link, setLink] = useState(""), [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null), [busy, setBusy] = useState(false);
  const [rehearsal, setRehearsal] = useState<Source | null>(null);
  useEffect(() => {
    if (demo) return;
    let current = true;
    familyMember().then(({ member: m }) => { if (!current) return; setMember(m); if (m) { setName(m.name); setEmail(m.email); setSchool(m.school || SCHOOL_DEFAULT); setAccess(m.access); } setReady(true); },
      (e: Error) => { if (current) setMessage({ text: e.message, ok: false }); });
    return () => { current = false; };
  }, [demo]);
  const run = async (work: () => Promise<void>) => { setBusy(true); setMessage(null); try { await work(); } catch (e) { setMessage({ text: e instanceof Error ? e.message : "No se pudo completar.", ok: false }); } finally { setBusy(false); } };
  const create = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setMessage({ text: "Escribe su nombre y su correo completo.", ok: false }); return; }
    void run(async () => { const r = await inviteFamily({ name: name.trim(), email: email.trim(), school: school.trim(), access }); setMember(r.member); setLink(`${window.location.origin}/#regalo=${r.token}`); });
  };
  const share = () => run(async () => {
    try { if (navigator.share) await navigator.share({ url: link }); else { await navigator.clipboard.writeText(link); setMessage({ text: "Enlace copiado.", ok: true }); } }
    catch (e) { if ((e as Error).name !== "AbortError") throw new Error("No se pudo compartir. Mantén pulsado el enlace para copiarlo."); }
  });
  return (
    <form className="aj-body" onSubmit={create} noValidate>
      <p className="aj-text">Tu hijo entra con su correo y su contraseña. LAIA le da la bienvenida y le presenta a Gonzo.</p>
      {ready && <>
        <label className="aj-field"><span>Cómo se llama</span><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
        {!demo && <label className="aj-field"><span>Su correo</span><input type="email" autoCapitalize="none" spellCheck={false} value={email} readOnly={member?.joined} onChange={(e) => setEmail(e.target.value)} /></label>}
        <label className="aj-field"><span>Lo que LAIA le dirá sobre el cole</span><textarea rows={5} maxLength={600} value={school} onChange={(e) => setSchool(e.target.value)} /></label>
        {!demo && <label className="aj-field"><span>Qué puede ver</span><select value={access} disabled={busy} onChange={(e) => { const next = e.target.value as FamilyAccess; if (!member) { setAccess(next); return; } void run(async () => { setMember((await familyAccess({ access: next })).member); setAccess(next); setMessage({ text: "Guardado.", ok: true }); }); }}>
          <option value="completo">AgntiaPro completo y su espacio</option><option value="solo">Solo su espacio</option></select></label>}
        <button type="button" className="aj-secondary" disabled={!name.trim()} onClick={() => setRehearsal(rehearsalSource({ name: name.trim(), school }))}>Ver cómo lo verá él</button>
        {!demo && <button type="submit" className="aj-primary" disabled={busy}>{busy ? "Un momento…" : member?.joined ? "Enlace para cambiar su contraseña" : link || member?.invited ? "Crear un enlace nuevo" : "Crear su enlace de regalo"}</button>}
        {link && <div className="aj-field"><span>Su enlace: vale una vez, durante 7 días</span><p>{link}</p><button type="button" className="aj-primary" onClick={() => void share()}>Compartir el enlace</button></div>}
        {member && <p className="aj-text" role="status">{member.active === false ? "Su acceso está cerrado." : member.joined ? member.welcomed ? "Ya ha entrado y ha visto la bienvenida." : "Ya ha creado su cuenta." : "Todavía no ha entrado."}</p>}
        {member?.joined && <button type="button" className="aj-link" disabled={busy} onClick={() => void run(async () => setMember((await familyAccess({ active: member.active === false })).member))}>{member.active === false ? "Abrir su acceso" : "Cerrar su acceso"}</button>}
      </>}
      {message && <p className="aj-message" data-ok={message.ok} role={message.ok ? "status" : "alert"}>{message.text}</p>}
      {rehearsal && createPortal(<div className="fam-over"><FamilyApp source={rehearsal} onLeave={() => setRehearsal(null)} {...(access === "completo" ? { onCompany: () => setRehearsal(null) } : {})} /></div>, document.body)}
    </form>
  );
}
