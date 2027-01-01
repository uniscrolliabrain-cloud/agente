// REGALO_V1 - Ajustes › Regalo para mi hijo: su nombre, su correo y el enlace.
import { useEffect, useState, type FormEvent } from "react";
import { txt } from "../i18n";
import { createGift, readGift, type GiftGuest } from "../api/gift";

export default function GiftSettings({ onAgenda }: { onAgenda?: () => void }) {
  const [guest, setGuest] = useState<GiftGuest | null>(null), [name, setName] = useState(""), [email, setEmail] = useState("");
  const [link, setLink] = useState(""), [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    let current = true;
    readGift().then(({ guest: g }) => { if (current && g) { setGuest(g); setName(g.name); setEmail(g.email); } }, (e: Error) => { if (current) setMessage(e.message); });
    return () => { current = false; };
  }, []);
  const create = async (event: FormEvent) => {
    event.preventDefault(); if (busy) return;
    if (!name.trim() || !email.trim()) { setMessage(txt("Escribe su nombre y su correo.")); return; }
    setBusy(true); setMessage("");
    try {
      const made = await createGift({ name: name.trim(), email: email.trim() });
      setGuest(made.guest); setLink(`${window.location.origin}/#regalo=${made.token}`);
      if (made.missing.length) setMessage(txt("No he podido abrirle: {faltan}. Con los demás ya puede hablar.", { faltan: made.missing.join(", ") }));
    } catch (e) { setMessage(e instanceof Error ? e.message : txt("No se pudo crear el enlace.")); } finally { setBusy(false); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setMessage(txt("Enlace copiado.")); } catch { setMessage(txt("Mantén pulsado el enlace para copiarlo.")); } };
  return (
    <form style={{ display: "grid", gap: 16 }} onSubmit={(e) => void create(e)}>
      <p className="aj-text">{txt("Entra en tu equipo humano: ve toda la aplicación y habla con LAIA, Gonzo y los demás.")}</p>
      <label className="aj-field"><span>{txt("Su nombre")}</span><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
      <label className="aj-field"><span>{txt("Su correo")}</span><input type="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {link && <div className="aj-field"><span>{txt("El enlace, para él y para ti")}</span><p style={{ userSelect: "all" }}>{link}</p></div>}
      {message && <p className="aj-text" role="status">{message}</p>}
      {link && <button type="button" className="aj-primary" onClick={() => void copy()}>{txt("Copiar enlace")}</button>}
      <button type="submit" className={link ? "aj-secondary" : "aj-primary"} disabled={busy}>{busy ? txt("Un momento…") : guest ? txt("Crear un enlace nuevo") : txt("Crear enlace")}</button>
      {guest && <p className="aj-text">{txt("Lo que le dicen LAIA y Gonzo está en Agenda, en Pendientes. Toca la tarea y luego Cambiar. Para que otro también lo sepa, añádele una tarea con la categoría «")}{guest.name}».</p>}
      {guest && onAgenda && <button type="button" className="aj-secondary" onClick={onAgenda}>{txt("Abrir la Agenda")}</button>}
    </form>
  );
}
