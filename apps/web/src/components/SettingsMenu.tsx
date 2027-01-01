// AJUSTES_V2 - un solo sitio para cuenta, color, conexiones y cierre de sesión.
// Reúne el menú del engranaje y el antiguo modal «Mi perfil»: mismas operaciones
// y mismos contratos, con una portada corta y una página por tarea.
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { txt, txtDato } from "../i18n";
import { BotonIdioma } from "./BotonIdioma";
import { AtSign, AudioLines, Download, Gamepad2, Gift, GitBranch, KeyRound, Phone, ArrowLeft, Building2, ChevronRight, Code2, Compass, Cpu, LogOut, Mail, Moon, ShieldCheck, Sparkles, Sun, UserRound, X } from "lucide-react";
import { updateMe, type AuthUser } from "../api/auth";
import { ApiError } from "../api/client";
import AntesalaSwitch from "./AntesalaSwitch";
import BrowserPushSetting from "./BrowserPushSetting";
import LearningReview from "./LearningReview";
import CompanyBrandSettings from "./CompanyBrandSettings";
import CallFacesPage from "./CallFacesPage";
import { showVoces } from "../voces/estado";
import { connectGitHub, disconnectGitHub, githubStatus, type GitHubStatus } from "../api/github";
import { connectGoogle, disconnectGoogle, googleStatus, type GoogleStatus } from "../api/google";
import { useChoices } from "../asistente/ajustes";
import { ACCENTS, applyAccent, readAccent, type AccentId } from "../lib/accent";
import { askInstall, isInstalled } from "../lib/install-app";
import "./SettingsMenu.css";

const AsistentePage = lazy(() => import("../asistente/AsistentePage"));
const ModelsPage = lazy(() => import("./ModelsPage"));
const GiftSettings = lazy(() => import("../gift/GiftSettings"));
const ClavesSettings = lazy(() => import("./ClavesSettings"));
const JuegoSettings = lazy(() => import("./JuegoSettings"));

interface Props {
  open: boolean;
  startPage?: "home" | "install";
  onClose: () => void;
  user: AuthUser | null;
  tenantLabel: string;
  demo: boolean;
  /** La identidad real nunca se sobrescribe con una respuesta sintética. */
  identityReadOnly?: boolean;
  onSaved: (user: AuthUser) => void;
  /** Abre Mi Empresa en la sesión activa. Demo solo identifica sesiones demo. */
  onOpenCompany?: () => void;
  /** Abre Perfil y cuenta: la dirección propia y su contraseña. */
  onOpenAccount?: () => void;
  onOpenCode?: () => void;
  onOpenAgenda?: () => void;
  onOpenObservability?: () => void;
  onExitDemo: () => void;
  onLogout: () => void;
  /** THEME_TOGGLE_V1 - sol/luna: cambia entre modo claro y oscuro. */
  dark?: boolean;
  onToggleTheme?: (origin?: { x: number; y: number }) => void;
}

type Page = "home" | "account" | "google" | "github" | "assistant" | "models" | "calls" | "gift" | "juego" | "claves" | "welabs" | "brand" | "recipes" | "install";
const TITLES: Record<Page, string> = { home: txt("Ajustes"), install: txt("Instalar la app"), account: txt("Mi cuenta"), google: "Google", github: "GitHub", assistant: txt("Asistente"), models: txt("Modelos"), calls: txt("Voces y caras"), gift: txt("Regalo para mi hijo"), juego: txt("Espacio de juegos"), claves: "Claves de entrada", welabs: "WeLabs", brand: txt("Marca de empresa"), recipes: txt("Recetas propuestas") };

export default function SettingsMenu({ open, ...props }: Props) {
  return open && props.user ? <SettingsDialog {...props} user={props.user} /> : null;
}

function SettingsDialog({
  startPage = "home", onClose, user, tenantLabel, demo, identityReadOnly = false, onSaved, dark = false, onToggleTheme,
  onOpenAgenda, onOpenCompany, onOpenAccount, onOpenCode, onOpenObservability, onExitDemo, onLogout,
}: Omit<Props, "open" | "user"> & { user: AuthUser }) {
  const [page, setPage] = useState<Page>(startPage);
  const listens = useChoices().on;
  const canEditBrand = !demo && user.companies?.some(company => company.tenantId === user.tenantId && company.role === "owner");
  // Solo decide si se enseña la fila: quien autoriza es el servidor.
  const founder = !demo && user.tenantId === "agntia" && user.companies?.some((c) => c.tenantId === "agntia" && c.role === "owner") === true;
  const directs = demo || user.companies?.some((c) => c.tenantId === user.tenantId && c.role === "owner") === true;
  const labBuild = import.meta.env.VITE_UI_LAB === "true";
  const openLab = (section: string) => {
    const query = section === "Claude" ? "?claude=1" : "?studio=1&section=" + encodeURIComponent(section);
    window.location.assign("./" + query);
  };
  const [accent, setAccent] = useState<AccentId>(readAccent);
  const [google, setGoogle] = useState<GoogleStatus | null>(null);
  const [googleFailed, setGoogleFailed] = useState(false);
  const [github, setGithub] = useState<GitHubStatus | null>(null);
  const [githubFailed, setGithubFailed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const refreshGoogle = async () => {
    const status = await googleStatus();
    setGoogle(status);
    setGoogleFailed(false);
  };

  const refreshGithub = async () => {
    setGithub(await githubStatus());
    setGithubFailed(false);
  };

  useEffect(() => {
    let cancelled = false;
    void githubStatus()
      .then((status) => { if (!cancelled) setGithub(status); })
      .catch(() => { if (!cancelled) setGithubFailed(true); });
    void googleStatus()
      .then((status) => { if (!cancelled) setGoogle(status); })
      .catch(() => { if (!cancelled) setGoogleFailed(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => previous?.focus({ preventScroll: true });
  }, []);
  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, [page]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return page === "home" ? onClose() : setPage("home");
      if (event.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)")];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, page]);

  const leave = (action: () => void) => () => { onClose(); action(); };
  const googleHint = googleFailed ? txt("No se pudo comprobar") : !google ? txt("Comprobando…") : google.connected ? google.account ?? txt("Conectado") : txt("Sin conectar");

  const githubHint = githubFailed ? txt("No se pudo comprobar") : !github ? txt("Comprobando…") : github.connected ? github.account ?? txt("Conectado") : github.pending ? txt("Sin terminar") : txt("Sin conectar");

  const row = (icon: ReactNode, label: string, action: () => void, hint?: string) => (
    <button type="button" className="aj-row" onClick={action}>
      {icon}
      <span>{label}</span>
      {hint && <small>{hint}</small>}
      <ChevronRight size={17} aria-hidden="true" />
    </button>
  );

  return (
    <>
      <button type="button" className="settings-backdrop aj-backdrop" aria-label={txt("Cerrar ajustes")} tabIndex={-1} onClick={onClose} />
      <div className="settings-menu aj" role="dialog" aria-modal="true" aria-label={txt("Ajustes y cuenta")} tabIndex={-1} ref={panel}>
        <header className="aj-head">
          {page !== "home" && (
            <button type="button" className="aj-icon" aria-label={txt("Volver a ajustes")} onClick={() => setPage("home")}><ArrowLeft size={20} aria-hidden="true" /></button>
          )}
          <h2>{TITLES[page]}</h2>
          {page === "home" && <BotonIdioma />}
          {page === "home" && onToggleTheme && (
            <button type="button" className="aj-icon aj-theme" aria-label={dark ? txt("Cambiar a modo claro") : txt("Cambiar a modo oscuro")} aria-pressed={dark} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}>
              {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
          )}
          <button type="button" className="aj-icon" aria-label={txt("Cerrar")} onClick={onClose}><X size={20} aria-hidden="true" /></button>
        </header>

        {page === "home" && (
          <div className="aj-body">
            <div className="aj-group">
              {row(<UserRound size={20} aria-hidden="true" />, txt("Mi cuenta"), () => setPage("account"), user.name)}
              {onOpenAccount && row(<AtSign size={20} aria-hidden="true" />, txt("Tu correo AgntiaPro"), leave(onOpenAccount), txt("Para entrar"))}
              {row(<Mail size={20} aria-hidden="true" />, "Google", () => setPage("google"), googleHint)}
              {row(<GitBranch size={20} aria-hidden="true" />, "GitHub", () => setPage("github"), githubHint)}
              {row(<AudioLines size={20} aria-hidden="true" />, txt("Asistente"), () => setPage("assistant"), listens ? txt("Encendido") : txt("Apagado"))}
              {directs && row(<Cpu size={20} aria-hidden="true" />, txt("Modelos"), () => setPage("models"), txt("Agentes y Slow"))}
              {!demo && row(<Phone size={20} aria-hidden="true" />, txt("Voces y caras"), () => setPage("calls"))}
              {founder && row(<AudioLines size={20} aria-hidden="true" />, txt("Probar voces en directo"), () => { showVoces(true); onClose(); })}
              {founder && <AntesalaSwitch />}
              {founder && row(<Gift size={20} aria-hidden="true" />, txt("Regalo para mi hijo"), () => setPage("gift"))}
              {founder && row(<Gamepad2 size={20} aria-hidden="true" />, txt("Espacio de juegos"), () => setPage("juego"))}
              {founder && row(<KeyRound size={20} aria-hidden="true" />, "Claves de entrada", () => setPage("claves"), "Claude y Codex")}
              <div className="aj-row aj-row--static">
                <span className="aj-swatch" aria-hidden="true" />
                <span>{txt("Color")}</span>
                <div className="aj-colors" role="radiogroup" aria-label={txt("Color de la aplicación")}>
                  {ACCENTS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={accent === option.id}
                      aria-label={txtDato(option.label)}
                      title={txtDato(option.label)}
                      onClick={() => { setAccent(option.id); applyAccent(option.id); }}
                    >
                      <i style={{ background: option.swatch[0] }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="aj-group">
              {labBuild && row(<Sparkles size={20} aria-hidden="true" />, "WeLabs", () => setPage("welabs"))}
              {!isInstalled() && row(<Download size={20} aria-hidden="true" />, txt("Instalar la app"), () => { if (!askInstall()) setPage("install"); })}
              {!demo && <BrowserPushSetting key={user.tenantId} />}
              {canEditBrand && import.meta.env.VITE_AGNTIA_LEARNING_REVIEW === "true" && row(<Sparkles size={20} aria-hidden="true" />, txt("Recetas propuestas"), () => setPage("recipes"))}
              {canEditBrand && row(<Building2 size={20} aria-hidden="true" />, txt("Marca de empresa"), () => setPage("brand"))}
              {onOpenCompany && row(<Compass size={20} aria-hidden="true" />, txt("Mi Empresa"), leave(onOpenCompany), demo ? "Demo" : undefined)}
              {onOpenCode && row(<Code2 size={20} aria-hidden="true" />, "Agntia Code", leave(onOpenCode))}
              {onOpenObservability && row(<ShieldCheck size={20} aria-hidden="true" />, txt("Observabilidad y Ciberseguridad"), leave(onOpenObservability))}
            </div>
            <div className="aj-group">
              {demo && row(<Sparkles size={20} aria-hidden="true" />, txt("Salir de la demo"), leave(onExitDemo))}
              <button type="button" className="aj-row aj-row--out" onClick={leave(onLogout)}>
                <LogOut size={20} aria-hidden="true" /><span>{txt("Cerrar sesión")}</span>
              </button>
            </div>
            <p className="aj-foot"><Building2 size={15} aria-hidden="true" /> <span>{tenantLabel}</span> · <span>{user.email}</span></p>
          </div>
        )}

        {page === "install" && (
          <div className="aj-body aj-install">
            <p>{txt("Tu navegador no ha dado el botón de instalar. Hazlo tú en tres toques:")}</p>
            <ol>
              {/iPhone|iPad/i.test(navigator.userAgent)
                ? <><li>{txt("Abre esta página en")}{" "}<b>{txt("Safari")}</b>.</li><li>{txt("Pulsa")}{" "}<b>{txt("Compartir")}</b>{txt(", el cuadrado con la flecha.")}</li><li>{txt("Elige")}{" "}<b>{txt("Añadir a pantalla de inicio")}</b>.</li></>
                : <><li>{txt("Abre esta página en")}{" "}<b>{txt("Chrome")}</b>.</li><li>{txt("Pulsa los")}{" "}<b>{txt("tres puntos ⋮")}</b> {" "}{txt("de arriba a la derecha.")}</li><li>{txt("Elige")}{" "}<b>{txt("Añadir a pantalla de inicio")}</b> {" "}{txt("y luego")}{" "}<b>{txt("Instalar")}</b>.</li></>}
            </ol>
          </div>
        )}

        {page === "welabs" && (
          <div className="aj-body aj-welabs">
            <button type="button" className="aj-welabs-entry" onClick={() => openLab("Claude")}>
              <span>{txt("Diseños de Claude")}</span><small>{txt("Explora las nuevas interfaces deslizando el dedo.")}</small>
            </button>
            {[
              ["Interfaces", txt("Workspaces e interfaces")],
              ["Componentes", txt("Componentes visuales")],
              ["Branding", txt("Identidad visual")],
              ["IAMotion", txt("Movimiento y transiciones")],
              ["Generative UI", txt("Interfaces generativas")],
              ["Experimentos", txt("Laboratorio creativo")],
              ["Versiones", txt("Versiones anteriores")],
              ["Proyectos", txt("Otros proyectos")],
            ].map(([section, label]) => (
              <button type="button" className="aj-welabs-entry" key={section} onClick={() => openLab(section!)}><span>{label}</span></button>
            ))}
          </div>
        )}
        {page === "recipes" && canEditBrand && <LearningReview key={user.tenantId} />}
        {page === "brand" && canEditBrand && <CompanyBrandSettings initialName={tenantLabel} />}
        {page === "account" && <AccountPage user={user} readOnly={identityReadOnly} onSaved={onSaved} />}
        {page === "github" && <GitHubPage status={github} failed={githubFailed} onRefresh={refreshGithub} />}
        {page === "models" && <Suspense fallback={<p className="aj-text" role="status">{txt("Un momento…")}</p>}><ModelsPage /></Suspense>}
        {page === "assistant" && <Suspense fallback={<p className="aj-text" role="status">{txt("Un momento…")}</p>}><AsistentePage user={user.id} demo={demo} /></Suspense>}
        {page === "calls" && <CallFacesPage />}
        {page === "gift" && <Suspense fallback={<p className="aj-text" role="status">{txt("Un momento…")}</p>}><GiftSettings {...(onOpenAgenda ? { onAgenda: leave(onOpenAgenda) } : {})} /></Suspense>}
        {page === "juego" && <Suspense fallback={<p className="aj-text" role="status">{txt("Un momento…")}</p>}><JuegoSettings /></Suspense>}
        {page === "claves" && <Suspense fallback={<p className="aj-text" role="status">{txt("Un momento…")}</p>}><ClavesSettings /></Suspense>}
        {page === "google" && <GooglePage status={google} failed={googleFailed} onRefresh={refreshGoogle} />}
      </div>
    </>
  );
}

function Field({ label, error, ...input }: { label: string; error?: string | undefined } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="aj-field">
      <span>{label}</span>
      <input {...input} aria-invalid={Boolean(error)} />
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

function AccountPage({ user, readOnly, onSaved }: { user: AuthUser; readOnly: boolean; onSaved: (user: AuthUser) => void }) {
  const [name, setName] = useState(user.name);
  const [changing, setChanging] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const edit = (field: string, set: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    set(event.target.value);
    setMessage(null);
    setErrors(({ [field]: _removed, ...rest }) => rest);
  };
  const dirty = name.trim() !== user.name || Boolean(current || next || confirm);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (readOnly || busy || !dirty) return;
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = txt("Escribe tu nombre.");
    if (current || next || confirm) {
      if (!current) found.currentPassword = txt("Escribe tu contraseña actual.");
      if (next.length < 8) found.newPassword = txt("Usa al menos 8 caracteres.");
      if (next !== confirm) found.confirmPassword = txt("Las contraseñas no coinciden.");
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage(null);
    try {
      const updated = await updateMe({
        ...(name.trim() !== user.name ? { name: name.trim() } : {}),
        ...(next ? { currentPassword: current, newPassword: next } : {}),
      });
      setCurrent(""); setNext(""); setConfirm(""); setChanging(false);
      setMessage({ text: txt("Cambios guardados."), ok: true });
      onSaved(updated);
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setErrors(error.fields);
        if (error.fields.currentPassword || error.fields.newPassword) setChanging(true);
      } else setMessage({ text: error instanceof Error ? error.message : txt("No se pudo guardar."), ok: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="aj-body" onSubmit={(event) => void submit(event)} noValidate>
      {readOnly && <p className="aj-text">{txt("Aquí no se puede editar esta cuenta.")}</p>}
      <Field label={txt("Nombre")} value={name} readOnly={readOnly} autoComplete="name" onChange={edit("name", setName)} error={errors.name} />
      <div className="aj-field"><span>{txt("Correo")}</span><p>{user.email}</p></div>
      {!readOnly && (changing ? (
        <>
          <Field label={txt("Contraseña actual")} type="password" autoComplete="current-password" value={current} onChange={edit("currentPassword", setCurrent)} error={errors.currentPassword} />
          <Field label={txt("Contraseña nueva")} type="password" autoComplete="new-password" value={next} onChange={edit("newPassword", setNext)} error={errors.newPassword} />
          <Field label={txt("Repite la contraseña nueva")} type="password" autoComplete="new-password" value={confirm} onChange={edit("confirmPassword", setConfirm)} error={errors.confirmPassword} />
        </>
      ) : (
        <button type="button" className="aj-link" onClick={() => setChanging(true)}>{txt("Cambiar contraseña")}</button>
      ))}
      {message && <p className="aj-message" data-ok={message.ok} role="status">{message.text}</p>}
      {!readOnly && <button type="submit" className="aj-primary" disabled={!dirty || busy}>{busy ? txt("Guardando…") : txt("Guardar")}</button>}
    </form>
  );
}

function GitHubPage({ status, failed, onRefresh }: { status: GitHubStatus | null; failed: boolean; onRefresh: () => Promise<void> }) {
  const [busy, setBusy] = useState<"connect" | "check" | "disconnect" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = (kind: NonNullable<typeof busy>, work: () => Promise<void>) => async () => {
    setBusy(kind);
    setError(null);
    try {
      await work();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : txt("No se pudo completar."));
    } finally {
      setBusy(null);
    }
  };
  const connect = run("connect", async () => {
    const { url } = await connectGitHub();
    if (url) window.location.assign(url); else await onRefresh();
  });
  const check = run("check", onRefresh);
  const disconnect = run("disconnect", async () => { await disconnectGitHub(); await onRefresh(); });

  return (
    <div className="aj-body">
      <p className="aj-text">
        {status?.connected
          ? txt("Conectado como {cuenta}. Todo tu equipo puede leer tus repositorios, crear ramas, guardar cambios en ellas y proponerte que los aceptes.", { cuenta: status.account ?? txt("cuenta desconocida") })
          : status?.pending
            ? txt("Falta terminar la autorización en GitHub.")
            : txt("Conecta GitHub para que tu equipo pueda leer tus repositorios y trabajar en ramas desde el chat.")}
      </p>
      {status && !status.configured && <p className="aj-message" data-ok="false" role="status">{txt("Falta la llave de Composio en el servidor.")}</p>}
      {failed && !status && <p className="aj-message" data-ok="false" role="status">{txt("No se pudo comprobar la conexión.")}{" "}<button type="button" className="aj-link" disabled={busy !== null} onClick={() => void check()}>{txt("Reintentar")}</button></p>}
      {error && <p className="aj-message" data-ok="false" role="alert">{error}</p>}
      {status?.configured && !status.connected && (
        <button type="button" className="aj-primary" disabled={busy !== null} onClick={() => void connect()}>
          {busy === "connect" ? txt("Abriendo GitHub…") : txt("Conectar GitHub")}
        </button>
      )}
      {status?.pending && (
        <button type="button" className="aj-secondary" disabled={busy !== null} onClick={() => void check()}>
          {busy === "check" ? txt("Comprobando…") : txt("Ya lo he autorizado")}
        </button>
      )}
      {status?.configured && (status.connected || status.pending) && (
        <button type="button" className="aj-link aj-link--out" disabled={busy !== null} onClick={() => void disconnect()}>
          {busy === "disconnect" ? txt("Desconectando…") : status.connected ? txt("Desconectar GitHub") : txt("Cancelar")}
        </button>
      )}
    </div>
  );
}

function GooglePage({ status, failed, onRefresh }: { status: GoogleStatus | null; failed: boolean; onRefresh: () => Promise<void> }) {
  const [busy, setBusy] = useState<"read" | "write" | "disconnect" | "retry" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = (kind: NonNullable<typeof busy>, work: () => Promise<void>) => async () => {
    setBusy(kind);
    setError(null);
    try {
      await work();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : txt("No se pudo completar."));
    } finally {
      setBusy(null);
    }
  };
  const connect = (capability: "read" | "write") => run(capability, async () => {
    const result = await connectGoogle(capability);
    if (result.url) window.location.assign(result.url);
    else await onRefresh();
  });
  const missing = Boolean(status && !status.sample && !status.configured);

  return (
    <div className="aj-body">
      <p className="aj-text">
        {status?.connected
          ? txt("Conectado como {cuenta}. {permiso}", { cuenta: status.account ?? txt("cuenta desconocida"), permiso: status.write ? txt("LAIA puede leer y preparar correos y eventos.") : txt("LAIA solo puede leer.") })
          : status?.sample
            ? txt("Sin conectar. En este modo, el correo y el calendario son de ejemplo.")
            : txt("Conecta Gmail, Calendar y Drive para que LAIA pueda leer tu correo y preparar respuestas y eventos.")}
      </p>
      {missing && <p className="aj-message" data-ok="false" role="status">{txt("Google todavía no está configurado en el servidor: faltan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET o TOKEN_ENCRYPTION_KEY.")}</p>}
      {failed && !status && <p className="aj-message" data-ok="false" role="status">{txt("No se pudo comprobar la conexión.")}{" "}<button type="button" className="aj-link" disabled={busy !== null} onClick={() => void run("retry", onRefresh)()}>{txt("Reintentar")}</button></p>}
      {error && <p className="aj-message" data-ok="false" role="alert">{error}</p>}
      {!(status?.connected && status.write) && (
        <button type="button" className="aj-primary" disabled={busy !== null} onClick={() => void connect("write")()}>
          {busy === "write" ? txt("Abriendo Google…") : status?.connected ? txt("Permitir preparar correos y eventos") : txt("Conectar para leer y preparar")}
        </button>
      )}
      {!status?.connected && (
        <button type="button" className="aj-secondary" disabled={busy !== null} onClick={() => void connect("read")()}>
          {busy === "read" ? txt("Abriendo Google…") : txt("Conectar solo para leer")}
        </button>
      )}
      {status?.connected && status.write && (
        <button type="button" className="aj-secondary" disabled={busy !== null} onClick={() => void connect("read")()}>
          {busy === "read" ? txt("Abriendo Google…") : txt("Volver a conectar solo para leer")}
        </button>
      )}
      {status?.connected && (
        <button type="button" className="aj-link aj-link--out" disabled={busy !== null} onClick={() => void run("disconnect", async () => { await disconnectGoogle(); await onRefresh(); })()}>
          {busy === "disconnect" ? txt("Desconectando…") : txt("Desconectar Google")}
        </button>
      )}
    </div>
  );
}
