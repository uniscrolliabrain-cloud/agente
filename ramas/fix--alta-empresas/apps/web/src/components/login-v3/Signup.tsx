import { useState, type FormEvent } from "react";
import { BrandLockup } from "../BrandMark";
import "./agntia-tokens.css";
import "./login-v3.css";

interface Challenge {
  challenge: string;
  separateAccessCode: boolean;
}

async function post<T>(path: string, data: Record<string, FormDataEntryValue>): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = await response.json();
  if (!response.ok) {
    const fields = payload.fields;
    throw new Error(fields?.confirmation ?? payload.error ?? "No se pudo completar la solicitud. Inténtalo de nuevo.");
  }
  return payload as T;
}

export default function Signup() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [complete, setComplete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setError("");
    if (!challenge && data.password !== data.confirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    try {
      if (challenge) {
        await post("/api/auth/verify", { ...data, challenge: challenge.challenge });
        setComplete(true);
      } else {
        setChallenge(await post<Challenge>("/api/auth/signup", data));
      }
      form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="agntia-workspace login-v3 lv3-signup">
      <header className="login-v3-header">
        <div className="lv3-wrap lv3-header-row"><BrandLockup /></div>
      </header>
      <main className="lv3-wrap lv3-signup-main">
        <section className="lv3-card" aria-labelledby="signup-title">
          <h1 className="lv3-card-title" id="signup-title">
            {complete ? "Tu cuenta está lista" : challenge ? "Confirma tu cuenta" : "Crear cuenta"}
          </h1>
          {complete ? (
            <p className="lv3-card-sub" role="status">Puedes iniciar sesión y empezar a trabajar con LAIA.</p>
          ) : (
            <>
              <p className="lv3-card-sub">{challenge
                ? challenge.separateAccessCode
                  ? "Introduce los dos códigos que enviamos a tus correos. Caducan en 10 minutos."
                  : "Introduce el código que enviamos a tu correo. Caduca en 10 minutos."
                : "Tu empresa empezará contigo y LAIA. Podrás activar a otros profesionales en Diseño organizativo, dentro de Tu Empresa."}
              </p>
              <form className="lv3-form" key={challenge ? "verify" : "signup"} onSubmit={submit}>
                {challenge ? (
                  <>
                    {challenge.separateAccessCode && <>
                      <label htmlFor="signup-code-access">Código del correo de acceso</label>
                      <input id="signup-code-access" name="accessCode" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy} />
                    </>}
                    <label htmlFor="signup-code-recovery">Código del correo de recuperación</label>
                    <input id="signup-code-recovery" name="recoveryCode" inputMode="numeric" autoComplete={challenge.separateAccessCode ? "off" : "one-time-code"} pattern="[0-9]{6}" maxLength={6} required disabled={busy} />
                  </>
                ) : (
                  <>
                    <label htmlFor="signup-name">Tu nombre</label>
                    <input id="signup-name" name="name" autoComplete="name" maxLength={120} required disabled={busy} />
                    <label htmlFor="signup-company">Nombre de tu empresa</label>
                    <input id="signup-company" name="organization" autoComplete="organization" minLength={2} maxLength={120} required disabled={busy} />
                    <label htmlFor="signup-email">Correo de acceso</label>
                    <input id="signup-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={busy} />
                    <label htmlFor="signup-password">Contraseña</label>
                    <input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={200} required disabled={busy} />
                    <label htmlFor="signup-repeat">Repite la contraseña</label>
                    <input id="signup-repeat" name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={200} required disabled={busy} />
                    <label htmlFor="signup-recovery">Correo de recuperación</label>
                    <input id="signup-recovery" name="recovery" type="email" autoComplete="section-recovery email" maxLength={254} required disabled={busy} />
                  </>
                )}
                {error && <p className="lv3-error" role="alert">{error}</p>}
                <button className="lv3-cta lv3-cta-dark" type="submit" disabled={busy}>
                  {busy ? "Un momento…" : challenge ? "Confirmar cuenta" : "Enviar código"}
                </button>
              </form>
              {challenge && <button className="lv3-underlined" type="button" disabled={busy} onClick={() => { setChallenge(null); setError(""); }}>Empezar de nuevo</button>}
            </>
          )}
          <a className="lv3-underlined" href="/?acceso=1">{complete ? "Iniciar sesión" : "Volver al inicio de sesión"}</a>
        </section>
      </main>
    </div>
  );
}
