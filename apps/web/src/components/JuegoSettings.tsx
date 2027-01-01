// Ajustes › Espacio de juegos: el fundador crea las dos primeras cuentas del espacio de Gonzo, el juego y Agntia Code.
import { useEffect, useState, type FormEvent } from "react";
import { txt } from "../i18n";
import { apiFetch } from "../api/client";

interface Estado { dominio: string; direcciones: string[] }
const VACIA = { nombre: "", direccion: "", clave: "" };

export default function JuegoSettings() {
  const [estado, setEstado] = useState<Estado | null>(null), [nombre, setNombre] = useState("Juegos"), [dueno, setDueno] = useState(VACIA), [colaborador, setColaborador] = useState(VACIA);
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    let current = true;
    apiFetch<Estado>("/api/juego").then((e) => { if (current) setEstado(e); }, (e: Error) => { if (current) setMessage(e.message); });
    return () => { current = false; };
  }, []);
  if (!estado) return <div className="aj-body"><p className="aj-text" role="status">{message || txt("Un momento…")}</p></div>;
  if (estado.direcciones.length) return (
    <div className="aj-body">
      <p className="aj-text" role="status">{txt("El espacio de juegos está creado. Se entra con estas direcciones y su contraseña:")}</p>
      <div className="aj-field"><span>{txt("Cuentas")}</span>{estado.direcciones.map((d) => <p key={d} style={{ userSelect: "all", overflowWrap: "anywhere" }}>{d}</p>)}</div>
      <p className="aj-text">{txt("Para añadir a alguien más, entra en ese espacio y abre Mi perfil › Cuenta.")}</p>
      <p className="aj-text">{txt("Para entrar con otra cuenta, cierra antes tu sesión de aquí.")}</p>
    </div>
  );
  const crear = async (event: FormEvent) => {
    event.preventDefault(); if (busy) return;
    // Se puede escribir la dirección entera o solo lo de antes de la arroba.
    const limpia = (p: typeof VACIA) => { const d = p.direccion.trim().toLowerCase(), fin = `@${estado.dominio}`; return { ...p, nombre: p.nombre.trim(), direccion: d.endsWith(fin) ? d.slice(0, -fin.length) : d }; };
    const a = limpia(dueno), b = limpia(colaborador);
    if ([a, b].some((p) => !p.nombre || !p.direccion || !p.clave)) { setMessage(txt("Rellena el nombre, la dirección y la contraseña de los dos.")); return; }
    if ([a, b].some((p) => p.direccion.includes("@"))) { setMessage(txt("Las direcciones tienen que acabar en @{dominio}.", { dominio: estado.dominio })); return; }
    setBusy(true); setMessage("");
    try {
      const hecho = await apiFetch<{ dueno: string; colaborador: string }>("/api/juego", { method: "POST", body: { nombre: nombre.trim(), dueno: a, colaborador: b } });
      setEstado({ ...estado, direcciones: [hecho.dueno, hecho.colaborador] });
    } catch (e) { setMessage(e instanceof Error ? e.message : txt("No se ha podido crear.")); } finally { setBusy(false); }
  };
  const cuenta = (titulo: string, p: typeof VACIA, pon: (p: typeof VACIA) => void) => <>
    <p className="aj-text"><b>{titulo}</b></p>
    <label className="aj-field"><span>{txt("Nombre")}</span><input value={p.nombre} maxLength={80} autoComplete="off" onChange={(e) => pon({ ...p, nombre: e.target.value })} /></label>
    <label className="aj-field"><span>{txt("Dirección")}</span><input value={p.direccion} maxLength={120} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" placeholder={`nombre@${estado.dominio}`} onChange={(e) => pon({ ...p, direccion: e.target.value })} /></label>
    <label className="aj-field"><span>{txt("Contraseña (10 letras o más)")}</span><input type="password" value={p.clave} maxLength={200} autoComplete="new-password" onChange={(e) => pon({ ...p, clave: e.target.value })} /></label>
  </>;
  return (
    <form className="aj-body" onSubmit={(e) => void crear(e)}>
      <p className="aj-text">{txt("Un espacio aparte de Agntia, solo con Gonzo, el juego y Agntia Code. Tú lo diriges y puedes leer los chats.")}</p>
      <label className="aj-field"><span>{txt("Nombre del espacio")}</span><input value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} /></label>
      {cuenta(txt("Tu cuenta"), dueno, setDueno)}
      {cuenta(txt("La cuenta de tu hijo"), colaborador, setColaborador)}
      {message && <p className="aj-text" role="alert">{message}</p>}
      <button type="submit" className="aj-primary" disabled={busy}>{busy ? txt("Un momento…") : txt("Crear espacio de juegos")}</button>
    </form>
  );
}
