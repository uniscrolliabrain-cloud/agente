// REGALO_V1 - la puerta del enlace: correo y contraseña dos veces. Sirve para su cuenta nueva y para una que ya existe.
import { useEffect, useState, type FormEvent } from "react";
import { txt } from "../i18n";
import { Eye, EyeOff } from "lucide-react";
import { choosePassword, openGift } from "../api/gift";
import { ApiError } from "../api/client";
import box from "./navidad/regalo.webp";
import { preload } from "./GiftCurtain";
import Snow from "./Snow";
import "./gift.css";

export default function GiftEntry({ token, login, onDone }: { token: string; login(email: string, password: string): Promise<void>; onDone(entered: boolean): void }) {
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
    const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? txt("Escribe tu correo completo.") : password.length < 8 ? txt("La contraseña necesita al menos 8 caracteres.") : password !== again ? txt("Las dos contraseñas no son iguales.") : "";
    setError(problem); if (problem) return;
    setBusy(true);
    try { const who = await choosePassword(token, email.trim(), password); await login(who.email, password); onDone(true); }
    catch (e) { setError(e instanceof Error ? (e instanceof ApiError ? (e.status === 401 ? txt("Esa contraseña no es la de esta cuenta. Prueba otra vez.") : e.message) : e.message) : txt("No se pudo entrar")); setBusy(false); }
  };
  return (
    <main className="gift gift-entry"><Snow />
      <img className="gift-mark" src={box} alt="" />
      {broken ? <><h1>{txt("No se puede abrir")}</h1><p role="alert">{broken}</p><button type="button" className="gift-go" onClick={() => onDone(false)}>{txt("Ir a la entrada")}</button></>
        : !open ? <p role="status">{txt("Abriendo…")}</p>
        : <form onSubmit={(e) => void submit(e)} noValidate>
            <h1>{txt("Entra en AgntiaPro")}</h1>
            <p>{txt("Escribe tu correo e inventa una contraseña de 8 letras o más. Ponla igual las dos veces.")}</p>
            <label><span>{txt("Tu correo")}</span><input type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label><span>{txt("Tu contraseña")}</span><input type={show ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" aria-label={show ? txt("Ocultar la contraseña") : txt("Ver la contraseña")} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></label>
            <label><span>{txt("Otra vez la contraseña")}</span><input type={show ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" value={again} onChange={(e) => setAgain(e.target.value)} /></label>
            {error && <p className="gift-error" role="alert">{error}</p>}
            <button type="submit" className="gift-go" disabled={busy}>{busy ? txt("Entrando…") : txt("Entrar")}</button>
          </form>}
    </main>
  );
}
