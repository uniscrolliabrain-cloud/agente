import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { updateMe, type AuthUser } from "../api/auth";
import { ApiError } from "../api/client";
import { connectGoogle, disconnectGoogle, googleStatus, type GoogleStatus } from "../api/google";
import { ACCENTS, applyAccent, readAccent, type AccentId } from "../lib/accent";

interface Props {
  user: AuthUser;
  onClose: () => void;
  onSaved: (u: AuthUser) => void;
  /** APARIENCIA_V1: solo el clon demo ofrece el color de la aplicación. */
  appearance?: boolean;
  /** Real identity must never be overwritten by a synthetic profile response. */
  identityReadOnly?: boolean;
}

export default function ProfileModal({ user, onClose, onSaved, appearance = false, identityReadOnly = false }: Props) {
  const [accent, setAccent] = useState<AccentId>(() => readAccent());
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [google, setGoogle] = useState<GoogleStatus | null>(null);
  const [googleBusy, setGoogleBusy] = useState<"read" | "write" | "disconnect" | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void googleStatus()
      .then((status) => { if (!cancelled) setGoogle(status); })
      .catch(() => { if (!cancelled) setGoogle(null); });
    return () => { cancelled = true; };
  }, []);

  const connectGoogleAccount = async (capability: "read" | "write") => {
    setGoogleBusy(capability);
    setGoogleError(null);
    try {
      const result = await connectGoogle(capability);
      if (result.url) window.location.assign(result.url);
      else setGoogle(await googleStatus());
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : "No se pudo conectar con Google");
    } finally {
      setGoogleBusy(null);
    }
  };

  const disconnectGoogleAccount = async () => {
    setGoogleBusy("disconnect");
    setGoogleError(null);
    try {
      await disconnectGoogle();
      setGoogle(await googleStatus());
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : "No se pudo desconectar Google");
    } finally {
      setGoogleBusy(null);
    }
  };

  const clearField = (f: string) => {
    if (!fieldErrors[f]) return;
    const n = { ...fieldErrors }; delete n[f]; setFieldErrors(n);
  };

  const pickAccent = (id: AccentId) => {
    setAccent(id);
    applyAccent(id);
  };

  const submit = async () => {
    if (identityReadOnly) { onClose(); return; }
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "El nombre es obligatorio";
    if (newPassword) {
      if (!currentPassword) errs.currentPassword = "Introduce tu contrasena actual";
      if (newPassword.length < 8) errs.newPassword = "Minimo 8 caracteres";
      if (newPassword !== confirmPassword) errs.confirmPassword = "No coinciden";
    }
    if (Object.keys(errs).length) { setFieldErrors(errs); setGeneralError(null); return; }
    setBusy(true); setFieldErrors({}); setGeneralError(null); setSaved(false);
    try {
      const updated = await updateMe({
        ...(name.trim() !== user.name ? { name: name.trim() } : {}),
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      setSaved(true); setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      onSaved(updated);
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
        setGeneralError(Object.keys(err.fields).length > 1 ? err.message : null);
      } else setGeneralError(err instanceof Error ? err.message : "Error al guardar");
    } finally { setBusy(false); }
  };

  const base: React.CSSProperties = { width: "100%", padding: "9px 11px", border: "1px solid var(--v2-border)", borderRadius: 8, background: "var(--v2-bg-card)", color: "var(--v2-text)", fontSize: 12.5, outline: "none", fontFamily: "inherit" };
  const fstyle = (f: string): React.CSSProperties => ({ ...base, borderColor: fieldErrors[f] ? "#fca5a5" : "var(--v2-border)", boxShadow: fieldErrors[f] ? "0 0 0 3px #fca5a51a" : "none" });
  const FE = ({ field }: { field: string }) => fieldErrors[field] ? (<div className="field-error"><AlertCircle size={12} /><span>{fieldErrors[field]}</span></div>) : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal small" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div><div className="modal-title">Mi perfil</div><div className="modal-sub">{user.email}</div></div>
          <button className="ghost-icon-button" onClick={onClose}><X size={17} /></button>
        </div>
        <div className="modal-body">
          {generalError && (<div className="modal-error"><AlertCircle size={16} /><span>{generalError}</span></div>)}
          {saved && !generalError && (<div className="modal-success">Cambios guardados</div>)}
          {identityReadOnly && <p className="muted" style={{ fontSize: 12 }}>Identidad real verificada por el servidor. Edición de cuenta no conectada en esta interfaz; la apariencia sigue disponible.</p>}
          <label className="modal-label">Nombre</label>
          <input type="text" readOnly={identityReadOnly} value={name} onChange={(e) => { setName(e.target.value); clearField("name"); }} style={fstyle("name")} />
          <FE field="name" />
          {appearance && (
            <>
              <div className="accent-title">Apariencia</div>
              <p className="accent-hint">Color de la banda, los botones y los acentos en toda la aplicación.</p>
              <div className="accent-grid" role="radiogroup" aria-label="Color de la aplicación">
                {ACCENTS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={accent === option.id}
                    className={`accent-option${accent === option.id ? " is-active" : ""}`}
                    onClick={() => pickAccent(option.id)}
                    title={option.hint}
                  >
                    <span
                      className="accent-dot"
                      style={{ background: `linear-gradient(135deg, ${option.swatch[0]}, ${option.swatch[1]})` }}
                      aria-hidden="true"
                    />
                    <span className="accent-name">{option.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <div style={{ marginTop: 20, marginBottom: 8, fontSize: 11, fontWeight: 600, color: "var(--v2-text-2)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Conexiones</div>
          {googleError && (<div className="modal-error"><AlertCircle size={16} /><span>{googleError}</span></div>)}
          <div className="modal-label">Google Workspace (Gmail, Calendar, Drive)</div>
          <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>
            {google?.connected
              ? `Conectado como ${google.account ?? "cuenta desconocida"}.`
              : google?.sample
                ? "Sin conexion. En modo sample el correo y el calendario son datos simulados."
                : "Sin conexion. Sin ella el agente no puede leer Gmail ni preparar correos ni eventos."}
          </div>
          {google && !google.sample && !google.configured && (
            <div className="modal-error">
              <AlertCircle size={16} />
              <span>Faltan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET y TOKEN_ENCRYPTION_KEY en el servidor.</span>
            </div>
          )}
          <div className="control-row">
            <button className="v2-pill" disabled={googleBusy !== null} onClick={() => void connectGoogleAccount("read")}>
              {googleBusy === "read" ? "Abriendo Google..." : "Conectar (lectura)"}
            </button>
            <button className="v2-pill" disabled={googleBusy !== null} onClick={() => void connectGoogleAccount("write")}>
              {googleBusy === "write" ? "Abriendo Google..." : "Conectar (escritura)"}
            </button>
            {google?.connected && (
              <button className="v2-pill" disabled={googleBusy !== null} onClick={() => void disconnectGoogleAccount()}>
                {googleBusy === "disconnect" ? "Desconectando..." : "Desconectar"}
              </button>
            )}
          </div>
          <div style={{ marginTop: 20, marginBottom: 8, fontSize: 11, fontWeight: 600, color: "var(--v2-text-2)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Cambiar contrasena (opcional)</div>
          <label className="modal-label">Contrasena actual</label>
          <input type="password" disabled={identityReadOnly} value={currentPassword} onChange={(e) => { setCurrentPassword(e.target.value); clearField("currentPassword"); }} style={fstyle("currentPassword")} />
          <FE field="currentPassword" />
          <label className="modal-label" style={{ marginTop: 14 }}>Nueva contrasena</label>
          <input type="password" disabled={identityReadOnly} value={newPassword} onChange={(e) => { setNewPassword(e.target.value); clearField("newPassword"); clearField("confirmPassword"); }} placeholder="Minimo 8 caracteres" style={fstyle("newPassword")} />
          <FE field="newPassword" />
          <label className="modal-label" style={{ marginTop: 14 }}>Confirmar</label>
          <input type="password" disabled={identityReadOnly} value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); clearField("confirmPassword"); }} style={fstyle("confirmPassword")} />
          <FE field="confirmPassword" />
          <div className="control-row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
            <button className="v2-pill" onClick={onClose} disabled={busy}>Cerrar</button>
            <button className="v2-need-action-btn" onClick={submit} disabled={busy} style={{ minWidth: 120 }}>{identityReadOnly ? "Listo" : busy ? "Guardando..." : "Guardar"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}