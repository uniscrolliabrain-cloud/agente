// CUENTA_V1 - «Continuar con Agntia»: dirección y contraseña propias, encima de Google y GitHub.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { txt } from "../../i18n";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { BrandMark } from "../BrandMark";
import { acceptInvitation, inviteToken, loginWithAgntia, readInvitation, rememberFirstTime } from "../../api/auth";

const why = (e: unknown) => e instanceof Error && e.message ? e.message : txt("No se ha podido entrar. Inténtalo de nuevo.");
/** Con la contraseña a la vista, el teclado del móvil la trataría como texto: mayúscula al empezar y correcciones. */
function Clave({ id, label, value, onChange, fresh }: { id: string; label: string; value: string; onChange: (v: string) => void; fresh?: boolean }) {
  const [seen, setSeen] = useState(false);
  return <><label htmlFor={id}>{label}</label><div className="lv3-input-wrap"><input id={id} type={seen ? "text" : "password"} autoComplete={fresh ? "new-password" : "current-password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} /><button type="button" className="lv3-reveal" aria-pressed={seen} aria-label={seen ? txt("Ocultar contraseña") : txt("Mostrar contraseña")} onClick={() => setSeen(!seen)}>{seen ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></>;
}
export default function AgntiaAccess() {
  const [open, setOpen] = useState(false), [address, setAddress] = useState(""), [password, setPassword] = useState(""), [bad, setBad] = useState(""), [busy, setBusy] = useState(false), first = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) first.current?.focus(); else { setPassword(""); setBad(""); } }, [open]);
  const enter = async (e: FormEvent) => { e.preventDefault(); if (busy) return; if (!address.trim() || !password) { setBad(txt("Escribe tu dirección y tu contraseña.")); return; } setBusy(true); setBad(""); try { await loginWithAgntia(address.trim(), password); } catch (error) { setBad(why(error)); setBusy(false); } };
  return (
    <>
      <button type="button" className="lv3-oauth-btn lv3-agntia" aria-expanded={open} aria-controls="lv3-agntia-form" onClick={() => setOpen(!open)}><BrandMark size={20} />{txt("Continuar con Agntia")}</button>
      {open && <form id="lv3-agntia-form" className="lv3-form lv3-agntia-form" onSubmit={(e) => void enter(e)} noValidate>
        <label htmlFor="lv3-agntia-address">{txt("Tu dirección")}</label><input ref={first} id="lv3-agntia-address" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="nombre@agntiapro.com" value={address} onChange={(e) => setAddress(e.target.value)} />
        <Clave id="lv3-agntia-key" label={txt("Contraseña")} value={password} onChange={setPassword} />
        {bad && <p className="lv3-error" role="alert">{bad}</p>}
        <button type="submit" className="lv3-cta lv3-cta-dark" disabled={busy}>{busy ? txt("Entrando…") : txt("Entrar")}{!busy && <ArrowRight size={16} aria-hidden="true" />}</button>
        <p className="lv3-agntia-help">{txt("¿Es tu primera vez con esta dirección? Todavía hay que crearla: entra una vez con Google y elige tu contraseña.")}</p>
        <a className="lv3-underlined" href="/api/auth/oauth/google/start" onClick={() => rememberFirstTime(address)}>{txt("Es mi primera vez: crear mi dirección")}</a>
        <p className="lv3-agntia-help">{txt("Si has olvidado la contraseña, pide un enlace nuevo a quien dirige tu empresa. Si la diriges tú, entra con Google y cámbiala en Ajustes.")}</p>
      </form>}
    </>
  );
}
/** Quien llega con su enlace elige aquí su contraseña. */
export function Estrenar({ onLeave }: { onLeave: () => void }) {
  const [token] = useState(inviteToken), [who, setWho] = useState<{ direccion: string; nombre: string } | null>(null), [password, setPassword] = useState(""), [bad, setBad] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { readInvitation(token).then(setWho, (e) => setBad(why(e))); }, [token]);
  const enter = async (e: FormEvent) => { e.preventDefault(); if (busy) return; if (password.length < 10) { setBad(txt("Pon al menos 10 letras o números.")); return; } setBusy(true); setBad(""); try { await acceptInvitation(token, password); } catch (error) { setBad(why(error)); setBusy(false); } };
  return (
    <div className="agntia-workspace login-v3"><main className="lv3-wrap" style={{ display: "grid", placeItems: "center", minHeight: "100dvh", padding: "24px 20px" }}><section className="lv3-card" style={{ width: "min(100%, 440px)" }} aria-labelledby="lv3-new-title">
      <BrandMark size={40} /><h1 id="lv3-new-title" className="lv3-card-title" style={{ marginTop: 16 }}>{who ? txt("Hola, {nombre}", { nombre: who.nombre }) : txt("Tu cuenta Agntia")}</h1>
      {who ? <form className="lv3-form" onSubmit={(e) => void enter(e)} noValidate><p className="lv3-card-sub">{txt("Tu dirección es")}{" "}<b>{who.direccion}</b>{txt(". Elige una contraseña para entrar.")}</p><input type="text" name="username" autoComplete="username" value={who.direccion} readOnly hidden /><Clave id="lv3-new-key" label={txt("Contraseña (10 letras o más)")} value={password} onChange={setPassword} fresh />{bad && <p className="lv3-error" role="alert">{bad}</p>}<button type="submit" className="lv3-cta lv3-cta-violet" disabled={busy}>{busy ? txt("Entrando…") : txt("Entrar")}</button></form>
        : <><p className="lv3-card-sub" role={bad ? "alert" : "status"}>{bad || txt("Comprobando tu enlace…")}</p>{bad && <button type="button" className="lv3-cta lv3-cta-dark" onClick={onLeave}>{txt("Ir a la entrada")}</button>}</>}
    </section></main></div>
  );
}
