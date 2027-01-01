// Solo quien dirige: el correo de la semana. Poner el correo, el código que llega, y cambiar cómo se escribe.
//
// INFORME_JUEGO_V1 - cuenta lo que han hecho, nunca lo que cuentan. Está dentro de «Los chats de todos».
import { useEffect, useState, type FormEvent } from "react";
import { cambiaInforme, confirmaInforme, leeInforme, pideCodigo, pruebaInforme, type Informe } from "../api/juego";

const dicho = (e: unknown) => e instanceof Error ? e.message : "No ha salido. Prueba otra vez.";
export default function InformeSemana() {
  const [v, setV] = useState<Informe | null>(null), [correo, setCorreo] = useState(""), [codigo, setCodigo] = useState(""), [como, setComo] = useState(""), [nota, setNota] = useState(""), [yendo, setYendo] = useState(false), [muestra, setMuestra] = useState<string[] | null>(null);
  useEffect(() => { let vivo = true; leeInforme().then((x) => { if (vivo) { setV(x); setComo(x.como); setCorreo(x.correo ?? ""); } }, (e) => { if (vivo) setNota(dicho(e)); }); return () => { vivo = false; }; }, []);
  const haz = async (que: () => Promise<Informe>, bien: string) => { setYendo(true); setNota(""); try { const x = await que(); setV(x); setComo(x.como); setNota(bien); } catch (e) { setNota(dicho(e)); } finally { setYendo(false); } };
  const manda = (hace: () => void) => (e: FormEvent) => { e.preventDefault(); if (!yendo) hace(); };
  const prueba = async () => { setYendo(true); setNota(""); try { setMuestra((await pruebaInforme()).parrafos); } catch (e) { setNota(dicho(e)); } finally { setYendo(false); } };
  return (
    <section className="jg-informe"><h2>El correo de la semana</h2>
      <p className="jg-suave">Los domingos por la tarde, algo corto y divertido con lo que han hecho: cursos, lecciones y clases. No lleva nada del diario ni de los chats. Si no hay nada nuevo, no llega.</p>
      {v && !v.puede && <p>El servidor todavía no puede enviar correos.</p>}
      {v?.puede && !v.activo && <form onSubmit={manda(() => void haz(() => pideCodigo(correo.trim()), "Te he mandado un código."))}><label>Tu correo<input type="email" required maxLength={200} autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} /></label><button type="submit" className="jg-accion" disabled={yendo}>{v.espera ? "Mandar otro código" : "Quiero recibirlo"}</button></form>}
      {v?.puede && v.espera && !v.activo && <form onSubmit={manda(() => void haz(() => confirmaInforme(codigo.trim()), "Encendido. El primero llega el domingo."))}><label>El código que ha llegado a {v.espera}<input inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={codigo} onChange={(e) => setCodigo(e.target.value)} /></label><button type="submit" className="jg-accion" disabled={yendo}>Encender</button></form>}
      {v?.activo && <p>Llega a <b>{v.correo}</b>. <button type="button" className="jg-deshacer" disabled={yendo} onClick={() => void haz(() => cambiaInforme({ activo: false }), "Apagado.")}>No quiero recibirlo</button></p>}
      {v && <details><summary>Cómo se escribe</summary>
        <label>Lo que se le pide a la IA<textarea rows={9} maxLength={4000} value={como} onChange={(e) => setComo(e.target.value)} /></label><p className="jg-suave jg-reglas">{v.reglas}</p>
        <div className="jg-tipos"><button type="button" disabled={yendo || como === v.como} onClick={() => void haz(() => cambiaInforme({ como }), "Guardado.")}>Guardar</button><button type="button" disabled={yendo} onClick={() => void haz(() => cambiaInforme({ como: "" }), "Como al principio.")}>Volver al del principio</button><button type="button" disabled={yendo || como !== v.como} onClick={() => void prueba()}>Ver cómo quedaría hoy</button></div>
        {muestra && <div className="jg-muestra">{muestra.length ? muestra.map((p, i) => <p key={i}>{p}</p>) : <p>Todavía no hay nada nuevo que contar.</p>}</div>}</details>}
      {nota && <p role="status">{nota}</p>}
    </section>);
}
