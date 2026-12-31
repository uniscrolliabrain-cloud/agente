// Ajustes › Claves de entrada: el fundador crea y quita las claves con las que Claude o Codex entran a manejar la empresa.
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "../api/client";

interface Clave { id: string; nombre: string; final: string; creada: string; usada: string | null }
const dia = (iso: string) => new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ClavesSettings() {
  const [claves, setClaves] = useState<Clave[] | null>(null), [nombre, setNombre] = useState("Claude"), [nueva, setNueva] = useState("");
  const [correo, setCorreo] = useState(""), [codigo, setCodigo] = useState(""), [ver, setVer] = useState(false);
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
  const pedir = () => haz(async () => {
    const r = await apiFetch<{ correo: string }>("/api/claves/codigo", { method: "POST", body: { nombre: nombre.trim() } });
    setCorreo(r.correo); setCodigo(""); setNueva("");
  });
  const crear = (event: FormEvent) => {
    event.preventDefault();
    if (!correo) { void pedir(); return; }
    void haz(async () => {
      const hecha = await apiFetch<{ clave: string; vista: Clave }>("/api/claves", { method: "POST", body: { codigo } });
      setNueva(hecha.clave); setCopiada(false); setVer(false); setCorreo(""); setCodigo(""); setClaves([hecha.vista, ...claves]);
    });
  };
  const copiar = () => void navigator.clipboard.writeText(nueva).then(() => setCopiada(true), () => { setVer(true); setMessage("No se ha podido copiar sola. Mantén pulsada la clave y cópiala a mano."); });
  const fuera = (id: string) => haz(async () => { await apiFetch(`/api/claves/${id}`, { method: "DELETE" }); setClaves(claves.filter((k) => k.id !== id)); setQuitar(""); setNueva(""); });
  return (
    <form className="aj-body" onSubmit={crear}>
      <p className="aj-text">Con una clave, Claude o Codex entran a manejar la empresa. Queda escrito quién fue. Si la quitas, dejan de entrar.</p>
      {nueva && <div className="aj-field" role="status">
        <span>Tu clave nueva</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          {ver ? <p style={{ userSelect: "all", overflowWrap: "anywhere", minWidth: 0 }} translate="no">{nueva}</p> : <p aria-label="Clave oculta" style={{ letterSpacing: 4 }}>••••••</p>}
          <button type="button" className="aj-secondary" style={{ flex: "none" }} onClick={copiar}>{copiada ? "Copiada" : "Copiar"}</button>
        </div>
        <p className="aj-text">Cópiala ahora: después no se puede recuperar. Guárdala en Doppler o en el conector, nunca en un chat.</p>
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
      {correo
        ? <label className="aj-field"><span>Código que te hemos mandado a {correo}</span><input value={codigo} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} /></label>
        : <label className="aj-field"><span>Para quién es</span><input value={nombre} maxLength={60} autoComplete="off" onChange={(e) => setNombre(e.target.value)} /></label>}
      {message && <p className="aj-message" data-ok="false" role="alert">{message}</p>}
      <button type="submit" className="aj-primary" disabled={busy || (correo ? codigo.length !== 6 : !nombre.trim())}>{busy ? "Un momento…" : correo ? "Confirmar y crear" : "Crear clave"}</button>
      {correo && <button type="button" className="aj-link" disabled={busy} onClick={() => { setCorreo(""); setMessage(""); }}>Volver</button>}
    </form>
  );
}
