import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { SheetHead, useTheme } from "./kit";
import Inicio from "./Inicio";

export default function Verificacion() {
  const [cod, setCod] = useState("482"); const [ok, setOk] = useState(false); const [abierto, setAbierto] = useState(true); const [reenv, setReenv] = useState(false); const ref = useRef<HTMLInputElement>(null);
  const tema = useTheme();
  if (!abierto) return <><Inicio /><button className="v2x-btn gold" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 100, zIndex: 30 }} onClick={() => setAbierto(true)}>Volver a verificar</button></>;
  return <>
    <Inicio />
    <div className={`${tema} v2x-modal-shade`} onClick={e => e.target === e.currentTarget && setAbierto(false)}><div className="v2x-modal" onClick={e => { if ((e.target as HTMLElement).closest('[aria-label="Cerrar"]')) setAbierto(false); }}>
      <SheetHead title="Verificación" back={false} />
      {ok ? <div className="v2x-in" style={{ padding: "18px 0 8px" }}>
        <span className="v2x-ico gold" style={{ margin: "0 auto 14px", width: 64, height: 64 }}><CheckCircle2 size={30} /></span>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Pago autorizado</h2>
        <p style={{ color: "var(--muted)", marginTop: 8 }}>1.905,75 € · anticipo del presupuesto P-2026-087. Queda registrado en tu historial.</p>
        <button className="v2x-btn gold full" style={{ marginTop: 18 }} onClick={() => setAbierto(false)}>Listo</button>
      </div> : <>
        <span className="v2x-ico gold" style={{ margin: "0 auto 14px", width: 60, height: 60 }}><ShieldCheck size={28} /></span>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Confirma que eres tú</h2>
        <p style={{ color: "var(--muted)", marginTop: 8 }}>Te he enviado un código de 6 cifras a tu correo para autorizar el pago.</p>
        <label className="v2x-otp" onClick={() => ref.current?.focus()}>
          <input ref={ref} inputMode="numeric" autoComplete="one-time-code" aria-label="Código de 6 cifras" value={cod} maxLength={6} onChange={e => setCod(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          {Array.from({ length: 6 }, (_, i) => <span key={i} className={i === cod.length ? "cur" : cod[i] ? "full" : ""}>{cod[i] ?? ""}</span>)}
        </label>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>¿No te llega? <b role="button" style={{ color: "var(--violet)", cursor: "pointer" }} onClick={() => setReenv(true)}>{reenv ? "Código reenviado ✓" : "Reenviar en 0:42"}</b></p>
        <button className="v2x-btn gold full" style={{ marginTop: 18, opacity: cod.length === 6 ? 1 : .45 }} disabled={cod.length !== 6} onClick={() => setOk(true)}>Verificar</button>
      </>}
    </div></div>
  </>;
}
