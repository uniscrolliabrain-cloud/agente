// FAMILIA_V1 - abrir el enlace del regalo: su correo y su contraseña dos veces.
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Gift } from "lucide-react";
import { joinFamily, openGift } from "../api/family";
import { FACES } from "./people";
import Snow from "./Snow";
import "./family.css";

export default function JoinGift({ token, onDone }: { token: string; onDone(): void }) {
  const [gift, setGift] = useState<{ name: string; returning: boolean } | null>(null), [broken, setBroken] = useState("");
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [again, setAgain] = useState(""), [show, setShow] = useState(false), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { let current = true; openGift(token).then((g) => { if (current) setGift(g); }, (e: Error) => { if (current) setBroken(e.message); }); return () => { current = false; }; }, [token]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (busy) return;
    const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "Escribe tu correo completo." : password.length < 8 ? "La contraseña necesita al menos 8 caracteres." : password !== again ? "Las dos contraseñas no son iguales." : "";
    setError(problem); if (problem) return;
    setBusy(true);
    try { await joinFamily(token, email.trim(), password, again); onDone(); } catch (e) { setError(e instanceof Error ? e.message : "No se pudo entrar"); setBusy(false); }
  };
  return (
    <div className="fam"><main className="fam-stage fam-join" data-who="laia"><img className="fam-back" src={FACES.laia.back} alt="" /><Snow />
      <Gift size={46} strokeWidth={1.5} aria-hidden="true" />
      {broken ? <><h1>No se puede abrir</h1><p role="alert">{broken}</p><button type="button" className="fam-cta" onClick={onDone}>Ir a la entrada</button></>
        : !gift ? <p role="status">Abriendo…</p>
        : <form onSubmit={(e) => void submit(e)} noValidate>
            <h1>{gift.returning ? `Hola otra vez, ${gift.name}` : `Hola, ${gift.name}`}</h1>
            <p>{gift.returning ? "Pon tu correo y una contraseña nueva." : "Pon tu correo e inventa una contraseña. Escríbela dos veces."}</p>
            <label><span>Tu correo</span><input type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label><span>Tu contraseña</span><input type={show ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" aria-label={show ? "Ocultar la contraseña" : "Ver la contraseña"} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></label>
            <label><span>Otra vez la contraseña</span><input type={show ? "text" : "password"} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></label>
            {error && <p className="fam-error" role="alert">{error}</p>}
            <button type="submit" className="fam-cta" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
          </form>}
    </main></div>
  );
}
