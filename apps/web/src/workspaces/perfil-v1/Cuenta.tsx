// CUENTA_V1 - tu dirección y contraseña de Agntia y, si diriges la empresa, las de tu equipo.
import { useCallback, useEffect, useState } from "react";
import { Copy, Share2, UserPlus } from "lucide-react";
import { addMember, changePassword, chooseAddress, closeOtherSessions, memberLink, members, myAccount, setMember, type Account, type Member } from "../../api/espacio";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";

const firstWord = (name: string) => (name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z0-9]+/) ?? [""])[0];
/** FAMILIA_V1 - quién es en la familia y si está al cargo. */
const PARIENTES = [{ rotulo: "Mamá", dirige: true }, { rotulo: "Papá", dirige: true }, { rotulo: "Hija", dirige: false }, { rotulo: "Hijo", dirige: false }];
/** Se puede escribir la dirección entera o solo lo de antes de la arroba. */
const local = (d: string, dominio: string) => { const t = d.trim().toLowerCase(), fin = `@${dominio}`; return t.endsWith(fin) ? t.slice(0, -fin.length) : t; };
/** La que escribió en la entrada al decir que era su primera vez. */
const pedida = () => { const d = sessionStorage.getItem("agntia_direccion") ?? ""; sessionStorage.removeItem("agntia_direccion"); return d.split("@")[0]!.replace(/[^a-z0-9._-]/g, ""); };
export default function Cuenta() {
  const [me, setMe] = useState<Account | null>(null), [team, setTeam] = useState<Member[]>([]), [bad, setBad] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [address, setAddress] = useState(""), [now, setNow] = useState(""), [next, setNext] = useState(""), [change, setChange] = useState(false);
  const [sheet, setSheet] = useState<{ do: "nueva" } | { do: "persona"; who: Member } | { do: "enlace"; direccion: string; enlace: string } | null>(null), [person, setPerson] = useState({ nombre: "", direccion: "", tocada: false }), [pariente, setPariente] = useState<(typeof PARIENTES)[number] | null>(null);
  const load = useCallback(async (signal?: AbortSignal) => { const a = await myAccount(signal); setMe(a); if (!a.direccion) setAddress((old) => old || pedida() || firstWord(a.nombre)); if (a.dirige) setTeam((await members(signal)).items); }, []);
  useEffect(() => { const c = new AbortController(); load(c.signal).catch((e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [load]);
  const run = async (job: () => Promise<string | void>) => { setBusy(true); setBad(""); setNote(""); try { const done = await job(); await load(); if (done) setNote(done); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  if (!me) return <p className="pz-quiet">{bad || "Abriendo…"}</p>;
  return (
    <>
      {bad && !sheet && <p className="pz-error" role="alert" style={{ marginBottom: 16 }}>{bad}</p>}{note && <p className="pz-error" role="status" style={{ marginBottom: 16 }}>{note}</p>}
      <section className="es-card" aria-label="Tu cuenta">
        <h2>{me.direccion ?? "Tu cuenta Agntia"}</h2>
        {!me.direccion ? me.dirige ? <><p className="pz-quiet">Elige tu dirección. Con ella y una contraseña entras en la web sin Google ni GitHub.</p><div className="es-at"><input value={address} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label="Tu dirección" onChange={(e) => setAddress(e.target.value.toLowerCase())} /><span>@{me.dominio}</span></div><button type="button" className="pz-main" disabled={busy || !address.trim()} onClick={() => void run(async () => { await chooseAddress(address.trim()); return "Dirección creada. Ahora elige tu contraseña."; })}>Crear mi cuenta</button></> : <p className="pz-quiet">Pide a quien dirige la empresa que te cree una dirección.</p>
          : me.lista && !change ? <><p>Tu cuenta está lista. Entra en la web con <b>Continuar con Agntia</b>, esta dirección y tu contraseña.</p><button type="button" className="pz-second" onClick={() => setChange(true)}>Cambiar la contraseña</button></>
          : <form style={{ display: "contents" }} onSubmit={(e) => { e.preventDefault(); void run(async () => { const had = me.lista; await changePassword(next, me.lista && now ? now : undefined); setNow(""); setNext(""); setChange(false); return had ? "Contraseña cambiada. Se han cerrado las demás sesiones." : "Listo. Ya puedes entrar con tu cuenta Agntia."; }); }}>
            <input type="text" name="username" autoComplete="username" value={me.direccion} readOnly hidden />
            {me.lista && <label className="pz-field"><span>{me.reciente ? "Tu contraseña de ahora (si no la recuerdas, déjala vacía)" : "Tu contraseña de ahora"}</span><input type="password" autoComplete="current-password" value={now} onChange={(e) => setNow(e.target.value)} /></label>}
            <label className="pz-field"><span>{me.lista ? "Contraseña nueva" : "Elige tu contraseña"} (10 letras o más)</span><input type="password" autoComplete="new-password" minLength={10} value={next} onChange={(e) => setNext(e.target.value)} /></label>
            {me.lista && !me.reciente && <p className="pz-quiet">¿No la recuerdas? Sal, entra con Google o GitHub y vuelve aquí: podrás poner una nueva sin ella.</p>}
            {!me.lista && !me.reciente && <p className="pz-quiet">Por seguridad, sal y vuelve a entrar antes de elegirla.</p>}
            <button type="submit" className="pz-main" disabled={busy || next.length < 10 || (me.lista && !now && !me.reciente)}>Guardar</button>{me.lista && <button type="button" className="pz-second" onClick={() => { setChange(false); setNow(""); setNext(""); }}>Dejarla como está</button>}
          </form>}
        {me.sesiones > 1 && <><p className="pz-quiet">Tienes {me.sesiones} sesiones abiertas.</p><button type="button" className="pz-second" disabled={busy} onClick={() => void run(async () => { await closeOtherSessions(); return "Cerradas. Solo queda esta."; })}>Cerrar las demás</button></>}
      </section>
      {me.dirige && <section className="es-card" aria-label="Las personas de tu empresa">
        <h2>{me.familia ? "Tu familia" : "Tu equipo"}</h2><p className="pz-quiet">{me.familia ? "Cada persona entra con su dirección y su contraseña. Madres y padres veis lo de los hijos, pero no lo del otro." : "Cada persona tiene su dirección, su correo y su Drive de 5 GB. Tú no ves lo que guarda."}</p>
        <div className="pz-list">{team.filter((m) => !m.yo).map((m) => <button key={m.direccion} type="button" onClick={() => { setBad(""); setSheet({ do: "persona", who: m }); }}><span><b>{m.nombre}</b><small>{m.rotulo ? `${m.rotulo} · ` : ""}{m.direccion} · {!m.activa ? "sin acceso" : m.lista ? "dentro" : m.pendiente ? "enlace enviado" : "enlace caducado"}</small></span></button>)}</div>
        <button type="button" className="pz-main" onClick={() => { setBad(""); setPerson({ nombre: "", direccion: "", tocada: false }); setPariente(null); setSheet({ do: "nueva" }); }}><UserPlus size={19} /> Añadir a alguien</button>
      </section>}
      {sheet?.do === "nueva" && <Hoja title="Añadir a alguien" onClose={() => setSheet(null)}><form style={{ display: "contents" }} onSubmit={(e) => { e.preventDefault(); void run(async () => { const r = await addMember(person.nombre.trim(), local(person.direccion, me.dominio), me.familia && pariente ? pariente : undefined); setSheet({ do: "enlace", ...r }); }); }}>
        <label className="pz-field"><span>Nombre</span><input autoFocus value={person.nombre} maxLength={80} onChange={(e) => setPerson({ ...person, nombre: e.target.value, ...(person.tocada ? {} : { direccion: firstWord(e.target.value) ?? "" }) })} /></label>
        <label className="pz-field"><span>Su dirección, delante de @{me.dominio}</span><input value={person.direccion} autoCapitalize="none" spellCheck={false} onChange={(e) => setPerson({ ...person, direccion: e.target.value.toLowerCase(), tocada: true })} /></label>
        {me.familia && <><div className="pz-wrap" role="group" aria-label="Quién es">{PARIENTES.map((p) => <button key={p.rotulo} type="button" className="pz-second" aria-pressed={pariente?.rotulo === p.rotulo} onClick={() => setPariente(p)}>{p.rotulo}</button>)}</div><p className="pz-quiet">{!pariente ? "Elige quién es." : pariente.dirige ? "Estará al cargo contigo: verá los chats y archivos de los hijos, recibirá los avisos y podrá añadir personas. Lo de cada uno sigue siendo privado." : "Quien está al cargo podrá leer sus chats y sus archivos. Díselo."}</p></>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}<button type="submit" className="pz-main" disabled={busy || !person.nombre.trim() || !person.direccion.trim() || (me.familia && !pariente)}>Crear</button></form></Hoja>}
      {sheet?.do === "persona" && <Hoja title={sheet.who.nombre} onClose={() => setSheet(null)}><p className="pz-quiet">{sheet.who.direccion}</p>{bad && <p className="pz-error" role="alert">{bad}</p>}
        {me.familia && sheet.who.dirige && sheet.who.lista ? <p className="pz-quiet">Su contraseña y su acceso son solo suyos.</p> : <>{sheet.who.activa && <button type="button" className="pz-main" disabled={busy} onClick={() => void run(async () => setSheet({ do: "enlace", ...await memberLink(sheet.who.direccion) }))}>{sheet.who.lista ? "Ha olvidado su contraseña" : "Crear otro enlace"}</button>}
        {!sheet.who.dirige && <button type="button" className="pz-second" {...(sheet.who.activa ? { "data-danger": true } : {})} disabled={busy} onClick={() => void run(async () => { const to = !sheet.who.activa; await setMember(sheet.who.direccion, to); setSheet(null); return to ? `${sheet.who.nombre} puede volver a entrar.` : `${sheet.who.nombre} ya no puede entrar. Sus archivos se guardan.`; })}>{sheet.who.activa ? "Quitar el acceso" : "Devolver el acceso"}</button>}</>}</Hoja>}
      {sheet?.do === "enlace" && <Hoja title="Enlace para entrar" onClose={() => setSheet(null)}><p className="pz-quiet">Envíaselo solo a esa persona. Con él elige su contraseña. Sirve una vez y caduca en 3 días.</p><p style={{ overflowWrap: "anywhere", fontSize: 14 }}>{sheet.enlace}</p>
        <div className="pz-wrap">{"share" in navigator && <button type="button" className="pz-main" onClick={() => void navigator.share({ text: `Tu cuenta ${sheet.direccion} está lista. Entra aquí para elegir tu contraseña: ${sheet.enlace}` }).catch(() => undefined)}><Share2 size={18} /> Enviar</button>}<button type="button" className="pz-second" onClick={() => void navigator.clipboard.writeText(sheet.enlace).then(() => { setNote("Enlace copiado."); setSheet(null); })}><Copy size={17} /> Copiar</button></div></Hoja>}
    </>
  );
}
