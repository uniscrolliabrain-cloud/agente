// REGALO_V1 - la puerta del enlace: correo y contraseña dos veces. Sirve para su cuenta nueva y para una que ya existe.
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { AuthUser } from "../api/auth";
import { choosePassword, openGift } from "../api/gift";
import box from "./navidad/regalo.webp";
import { preload } from "./GiftCurtain";
import Snow from "./Snow";
import "./gift.css";

export default function GiftEntry({ token, user, login, onDone }: { token: string; user: AuthUser | null; login(email: string, password: string): Promise<void>; onDone(entered: boolean): void }) {
  const [open, setOpen] = useState(false), [broken, setBroken] = useState("");
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [again, setAgain] = useState("");
  const [show, setShow] = useState(false), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    let current = true;
    preload();
    openGift(token).then(() => { if (current) setOpen(true); }, (e: Error) => { if (current) setBroken(e.message); });
    return () => { current = false; };
  }, [token]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (busy) return;
    const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "Escribe tu correo completo." : password.length < 8 ? "La contraseña necesita al menos 8 caracteres." : password !== again ? "Las dos contraseñas no son iguales." : "";
    setError(problem); if (problem) return;
    setBusy(true);
    try { await choosePassword(token, email.trim(), password); await login(email.trim(), password); onDone(true); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo entrar"); setBusy(false); }
  };
  return (
    <main className="gift gift-entry"><Snow />
      <img className="gift-mark" src={box} alt="" />
      {broken ? <><h1>No se puede abrir</h1><p role="alert">{broken}</p><button type="button" className="gift-go" onClick={() => onDone(false)}>Ir a la entrada</button></>
        : !open ? <p role="status">Abriendo…</p>
        : <form onSubmit={(e) => void submit(e)} noValidate>
            <h1>Entra en AgntiaPro</h1>
            {user && <button type="button" className="gift-go" disabled={busy} onClick={() => onDone(true)}>Seguir como {user.name}</button>}
            <label><span>Tu correo</span><input type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label><span>Tu contraseña</span><input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" aria-label={show ? "Ocultar la contraseña" : "Ver la contraseña"} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></label>
            <label><span>Otra vez la contraseña</span><input type={show ? "text" : "password"} autoComplete="current-password" value={again} onChange={(e) => setAgain(e.target.value)} /></label>
            {error && <p className="gift-error" role="alert">{error}</p>}
            <button type="submit" className="gift-go" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
          </form>}
    </main>
  );
}
