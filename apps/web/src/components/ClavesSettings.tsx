// Ajustes › Claves de entrada: el fundador crea y quita las claves con las que Claude o Codex entran a manejar la empresa.
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "../api/client";

interface Clave { id: string; nombre: string; final: string; creada: string; usada: string | null }
const dia = (iso: string) => new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ClavesSettings() {
  const [claves, setClaves] = useState<Clave[] | null>(null), [nombre, setNombre] = useState("Claude"), [nueva, setNueva] = useState("");
  const [quitar, setQuitar] = useState(""), [copiada, setCopiada] = useState(false), [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    let current = true;
    apiFetch<{ claves: Clave[] }>("/api/claves").then((r) => { if (current) setClaves(r.claves); }, (e: Error) => { if (current) setMessage(e.message); });
    return () => { current = false; };
  }, []);
  if (!claves) return <div className="aj-body"><p className="aj-text" role="status">{message || "Un momento…"}</p></div>;
  const haz = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true); setMessage("");
    try { await work(); } catch (e) { setMessage(e instanceof Error ? e.message : "No se ha podido hacer."); } finally { setBusy(false); }
  };
  const crear = (event: FormEvent) => {
    event.preventDefault();
    void haz(async () => {
      const hecha = await apiFetch<{ clave: string; vista: Clave }>("/api/claves", { method: "POST", body: { nombre: nombre.trim() } });
      setNueva(hecha.clave); setCopiada(false); setClaves([hecha.vista, ...claves]);
    });
  };
  const fuera = (id: string) => haz(async () => { await apiFetch(`/api/claves/${id}`, { method: "DELETE" }); setClaves(claves.filter((k) => k.id !== id)); setQuitar(""); setNueva(""); });
  return (
    <form className="aj-body" onSubmit={crear}>
      <p className="aj-text">Con una clave, Claude o Codex entran a manejar la empresa. Queda escrito quién fue. Si la quitas, dejan de entrar.</p>
      {nueva && <div className="aj-field" role="status">
        <span>Cópiala ahora: no se vuelve a enseñar</span>
        <p style={{ userSelect: "all", overflowWrap: "anywhere" }} translate="no">{nueva}</p>
        <button type="button" className="aj-secondary" style={{ margin: "10px 0" }} onClick={() => void navigator.clipboard.writeText(nueva).then(() => setCopiada(true), () => setMessage("No se ha podido copiar. Mantén pulsada la clave y cópiala a mano."))}>{copiada ? "Copiada" : "Copiar"}</button>
        <p className="aj-text">Guárdala en Doppler o en el conector. No la pegues en un chat.</p>
      </div>}
      {claves.map((k) => (
        <div className="aj-field" key={k.id}>
          <span>{k.nombre}</span>
          <p>Acaba en {k.final} · {k.usada ? `Usada el ${dia(k.usada)}` : "Sin usar"}</p>
          {quitar === k.id
            ? <button type="button" className="aj-link aj-link--out" disabled={busy} onClick={() => void fuera(k.id)}>Sí, quitar esta clave</button>
            : <button type="button" className="aj-link" disabled={busy} onClick={() => setQuitar(k.id)}>Quitar</button>}
        </div>
      ))}
      <label className="aj-field"><span>Para quién es</span><input value={nombre} maxLength={60} autoComplete="off" onChange={(e) => setNombre(e.target.value)} /></label>
      {message && <p className="aj-message" data-ok="false" role="alert">{message}</p>}
      <button type="submit" className="aj-primary" disabled={busy || !nombre.trim()}>{busy ? "Un momento…" : "Crear clave"}</button>
    </form>
  );
}
