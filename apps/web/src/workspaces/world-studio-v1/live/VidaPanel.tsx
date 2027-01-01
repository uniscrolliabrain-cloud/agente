// VIDA_V1 - el panel de la vida del jugador: cómo está, qué puede hacer donde está, su mochila, su sueño, su barrio y sus cuentas.
import { txt, txtDato, txtForma } from "../../../i18n";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { type AccionVida, actividadesEn, bienestar, BILLETE, cosasEn, FORMAS, HUERTOS, llevas, NECESIDADES, precioEn, precioVenta, RESIDUOS, type Vida } from "../../../../../../packages/domain/src/vida";
import { ACTIVIDADES, CLUBS, consejos, COSAS, DIAS_SEMANA, impide, NOMBRE_NECESIDAD, PARADAS, SITIOS_VIDA, SUENOS, VECINOS_CIUDAD } from "./vida-textos";
import type { Linea } from "./vida-api";
import type { VidaDelJuego } from "./useVida";

export type PestanaVida = "yo" | "aqui" | "mochila" | "sueno" | "barrio" | "cuentas";
const PESTANAS: readonly (readonly [PestanaVida, string])[] = [["yo", txt("Cómo estoy")], ["aqui", txt("Aquí")], ["mochila", txt("Mochila")], ["sueno", txt("Mi sueño")], ["barrio", txt("Barrio")], ["cuentas", txt("Cuentas")]];
const NOMBRE_RESIDUO = { organico: txt("orgánico"), envase: "envases", papel: "papel" } as const;
export const cifra = (n: number) => n.toLocaleString("es-ES");
interface Props { juego: VidaDelJuego; pestana: PestanaVida; onPestana: (p: PestanaVida) => void; sitio: string | null; parada: string | null; hace: (a: AccionVida) => void; empieza: (que: string, sitio: string) => void; viaja: (a: string) => void; onVe?: (sitio: string) => void; cerrar: () => void }
const Barra = ({ nombre, valor, avisa = true }: { nombre: string; valor: number; avisa?: boolean }) => <div className="gv-barra" data-baja={(avisa && valor < 35) || undefined}><span>{nombre}</span><i role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(valor)}><b style={{ width: `${Math.max(3, valor)}%` }} /></i><small>{Math.round(valor)}</small></div>;

export default function VidaPanel({ juego, pestana, onPestana, sitio, parada, hace, empieza, viaja, onVe, cerrar }: Props) {
  const { vida, limpieza, habitantes, falla, ahora } = juego, [cuentas, setCuentas] = useState<Linea[] | null>(null), [meta, setMeta] = useState(""), [, late] = useState(0), v = vida as Vida | null;
  useEffect(() => { if (pestana !== "cuentas") return; let vivo = true; juego.cuentas().then((l) => { if (vivo) setCuentas(l); }, () => { if (vivo) setCuentas([]); }); return () => { vivo = false; }; }, [pestana, vida?.version, juego.cuentas]);
  useEffect(() => { const t = window.setInterval(() => late((n) => n + 1), 5000); return () => window.clearInterval(t); }, []);
  useEffect(() => { setMeta(vida?.sueno?.meta ?? ""); }, [vida?.sueno?.id, vida?.sueno?.meta]);
  const fila = (id: string, texto: string, nota: string, boton: string, hacer: () => void, no?: string | null) => <div className="gv-fila" key={id}><span><b>{texto}</b><small>{no ?? nota}</small></span><button type="button" disabled={Boolean(no)} onClick={hacer}>{boton}</button></div>;
  const ve = (s: string) => (onVe && s !== sitio ? <button type="button" onClick={() => onVe(s)}>{txt("Ir")}</button> : null);
  const cuerpo = () => {
    if (!v) return <p className="gm-hint">{falla ? (txt("No he podido abrir tu vida del juego.") + " ") : txt("Un momento…")}{falla && <button type="button" onClick={juego.recarga}>{txt("Reintentar")}</button>}</p>;
    if (pestana === "yo") {
      const l = consejos(v), b = bienestar(v); return <>
        <p className="gv-pulso"><b>{b >= 70 ? txt("Estás muy bien") : b >= 45 ? txt("Vas tirando") : txt("Toca cuidarse")}</b> · {v.puntos}{" "}{txt("puntos de salud")}</p>
        {l.slice(0, 2).map((c) => <div className="gv-consejo" key={c.de}><b>{c.aviso}</b><span>{c.porque}</span><em>{c.haz}</em></div>)}
        <h3>{txt("Lo que necesitas")}</h3>{NECESIDADES.map((n) => <Barra key={n} nombre={NOMBRE_NECESIDAD[n]} valor={v.necesidades[n]} />)}
        <h3>{txt("En forma")}</h3>{FORMAS.map((f) => <Barra key={f} nombre={f[0]!.toUpperCase() + f.slice(1)} valor={v.forma[f]} avisa={false} />)}
      </>;
    }
    if (pestana === "aqui") return <>
      {!sitio && !parada && <p className="gm-hint">{txt("Aquí no hay nada que hacer. Acércate a una fuente, al comedor, a las pistas, al huerto o ve a la ciudad.")}</p>}
      {sitio && <><h3>{SITIOS_VIDA[sitio]}</h3>
        {actividadesEn(sitio).map(([id, a]) => fila(id, a.nombre, [a.paga ? txt("Ganas {paga}", { paga: a.paga }) : "", a.corazon ? txt("+{corazon} de corazón", { corazon: a.corazon }) : "", a.clase === "deporte" ? txt("Te pone en forma") : "", a.gasta ? txt("Gasta {join}", { join: Object.keys(a.gasta).map((c) => COSAS[c]!.nombre.toLowerCase()).join(" y ") }) : "", `${a.segundos} s`].filter(Boolean).join(" · "), a.paga ? txt("Trabajar") : txt("Hacer"), () => empieza(id, sitio), impide(v, id)))}
        {(HUERTOS as readonly string[]).includes(sitio) && <>{fila("plantar", "Plantar", v.cosas.compost ? txt("Con tu compost crecerá el doble de rápido") : txt("Tarda 4 minutos"), "Plantar", () => hace({ tipo: "plantar", sitio }), v.cosas.semillas ? null : txt("Te faltan semillas: las hay en el mercado"))}{v.huerta.length > 0 && fila("cosechar", txt("Tu trozo de huerto: {length}", { length: v.huerta.length }), txt("{length} listas para recoger", { length: v.huerta.filter((q) => q.lista <= ahora()).length }), "Recoger", () => hace({ tipo: "cosechar", sitio }), v.huerta.some((q) => q.lista <= ahora()) ? null : txt("Falta {valor} min", { valor: Math.max(1, Math.ceil((Math.min(...v.huerta.map((q) => q.lista)) - ahora()) / 60_000)) }))}</>}
        {["punto-limpio", "huerto-barrio", "huerto"].includes(sitio) && fila("reciclar", txt("Separar y reciclar"), txt("Lo orgánico se vuelve compost"), "Reciclar", () => hace({ tipo: "reciclar", sitio }), RESIDUOS.some((r) => v.residuos[r]) ? null : txt("No llevas nada que reciclar"))}
        {cosasEn(sitio).length > 0 && <><h3>{txt("Se vende")}</h3>{cosasEn(sitio).map((c) => fila(`c-${c}`, COSAS[c]!.nombre, COSAS[c]!.dice ?? (sitio === "segunda-vuelta" ? txt("De segunda mano, como nuevo") : ""), `${precioEn(c, sitio)}`, () => hace({ tipo: "comprar", cosa: c, sitio }), precioEn(c, sitio) > v.dinero ? txt("No te llega") : null))}</>}
        {sitio === "segunda-vuelta" && Object.keys(v.cosas).filter((c) => COSAS[c]?.clase === "tener" && COSAS[c]!.precio >= 20 && c !== "puesto").map((c) => fila(`v-${c}`, txt("Vender: {tolowercase}", { tolowercase: COSAS[c]!.nombre.toLowerCase() }), txt("Alguien le dará otra vida"), `+${precioVenta(c)}`, () => hace({ tipo: "vender", cosa: c, sitio })))}</>}
      {parada && <><h3>{txt("Autobús")}</h3><p className="gm-hint">{txt("Un viaje cuesta")}{" "}{BILLETE}{" "}{txt("créditos y tarda unos segundos.")}</p><div className="gm-row">{Object.entries(PARADAS).filter(([id]) => id !== parada).map(([id, n]) => <button key={id} type="button" onClick={() => viaja(id)}>{n}</button>)}</div></>}
    </>;
    if (pestana === "mochila") {
      const l = Object.entries(v.cosas), basura = RESIDUOS.filter((r) => v.residuos[r]); return <>
        {!l.length && <p className="gm-hint">{txt("Tu mochila está vacía.")}</p>}{l.map(([c, n]) => { const q = COSAS[c]!; return q.sube ? fila(c, `${q.nombre}${n > 1 ? ` × ${n}` : ""}`, Object.entries(q.sube).filter(([, k]) => k > 0).map(([k, x]) => `${NOMBRE_NECESIDAD[k as keyof typeof NOMBRE_NECESIDAD]} +${x}`).join(" · "), q.clase === "beber" ? txt("Beber") : txt("Comer"), () => hace({ tipo: "usar", cosa: c })) : <div className="gv-fila" key={c}><span><b>{q.nombre}{n > 1 ? ` × ${n}` : ""}</b><small>{q.dice ?? txt("En tu mochila")}</small></span></div>; })}
        {basura.length > 0 && <><h3>{txt("Restos que llevas")}</h3><p className="gm-hint">{basura.map((r) => `${v.residuos[r]} de ${NOMBRE_RESIDUO[r]}`).join(" · ")}{txt(". En el punto limpio de la ciudad se reciclan.")}</p><div className="gm-row">{ve("punto-limpio")}<button type="button" onClick={() => hace({ tipo: "tirar" })}>{txt("Tirarlo al suelo")}</button></div></>}
      </>;
    }
    if (pestana === "sueno") {
      const s = v.sueno && SUENOS[v.sueno.id]; return <>
        {v.suenosCumplidos.length > 0 && <p className="gv-pulso">{txt("Cumplidos:")}{" "}{v.suenosCumplidos.map((x) => SUENOS[x]?.nombre).join(", ")}</p>}
        {s && v.sueno ? <><h3>{s.nombre}</h3><p className="gm-hint">{s.frase}.</p><ol className="gv-pasos">{s.pasos.map((q, i) => { const [a, b] = llevas(v, q.pide); return <li key={q.texto} data-hecho={i < v.sueno!.paso || undefined} data-ahora={i === v.sueno!.paso || undefined}><b>{q.texto}</b>{i === v.sueno!.paso && <small>{b > 1 ? txt("Llevas {cifra} de {cifrab}", { cifra: cifra(a), cifrab: cifra(b) }) : txt("Es lo que toca ahora")}{q.premio ? ` · premio ${q.premio}` : ""}</small>}{i < v.sueno!.paso && <small>{q.aprende}</small>}</li>; })}</ol>
          <label className="gv-meta">{txt("Con tus palabras: qué quieres que consiga")}<input value={meta} maxLength={160} placeholder={txt("Tocar en el auditorio lleno")} onChange={(e) => setMeta(e.target.value)} onBlur={() => { if (meta.trim() !== v.sueno?.meta) hace({ tipo: "sueno", que: v.sueno!.id, meta: meta.trim() }); }} /></label></>
          : <p className="gm-hint">{txt("¿Qué quieres que consiga tu personaje? Elige un sueño: se parte en pasos y cada uno enseña algo.")}</p>}
        <h3>{s ? txt("Cambiar de sueño") : txt("Elige")}</h3>{Object.entries(SUENOS).filter(([id]) => id !== v.sueno?.id && !v.suenosCumplidos.includes(id)).map(([id, q]) => fila(id, q.nombre, q.frase, "Este", () => hace({ tipo: "sueno", que: id, meta: "" })))}
      </>;
    }
    if (pestana === "barrio") return <>
      <Barra nombre={txt("Ciudad cuidada")} valor={limpieza} /><p className="gm-hint">{txt("Reciclar, arreglar y recoger la mejoran para todos. Tirar cosas, al revés.")}</p>
      <h3>{txt("Vecinos")}</h3>{Object.entries(VECINOS_CIUDAD).map(([id, q]) => { const n = v.ayuda[id]?.paso ?? 0, bien = n >= q.pasos.length; return <div className="gv-fila" key={id}><span><b>{q.nombre} · {bien ? q.papelFinal : q.papel}</b><small>{bien ? q.final : n ? txt("Vas {n} de {length} pasos con {nombre}", { n, length: q.pasos.length, nombre: q.nombre }) : q.historia}</small></span></div>; })}
      <h3>{txt("Clubs y asociaciones")}</h3>{Object.entries(CLUBS).map(([id, c]) => { const dentro = v.clubs.includes(id); return fila(id, c.nombre, `${c.que}. Los ${DIAS_SEMANA[c.dia]!.replace(/([^s])$/, "$1s")} en ${SITIOS_VIDA[c.en]}`, dentro ? txt("Salir") : txt("Apuntarme"), () => hace({ tipo: "club", que: id, entra: !dentro })); })}
      {habitantes.length > 0 && <><h3>{txt("El bolsillo de los habitantes")}</h3>{habitantes.map((h) => <div className="gv-fila" key={h.quien}><span><b>{h.nombre} · {cifra(h.dinero)}</b><small>{h.ultimos[0] ? txtForma(h.ultimos.find((u) => u.cuanto < 0 && u.porque !== "Casa y comida")?.porque ?? h.ultimos[0].porque) : txtDato(h.oficio)}{h.conseguido.length ? ` · ha conseguido ${h.conseguido.at(-1)}` : ""}</small></span></div>)}</>}
    </>;
    return <><p className="gv-pulso"><b>{cifra(v.dinero)}{" "}{txt("créditos")}</b> · {v.corazon}{" "}{txt("de corazón")}</p><p className="gm-hint">{txt("Son créditos del juego: no se compran ni se cambian por dinero de verdad.")}</p>{cuentas === null ? <p className="gm-hint">{txt("Un momento…")}</p> : !cuentas.length ? <p className="gm-hint">{txt("Aún no has gastado ni ganado nada.")}</p> : cuentas.map((c) => <div className="gv-cuenta" key={c.id} data-mas={c.cuanto > 0 || undefined}><span>{txtForma(c.porque)}</span><b>{c.cuanto > 0 ? "+" : ""}{cifra(c.cuanto)}</b><small>{cifra(c.saldo)}</small></div>)}</>;
  };
  return (
    <section className="gm-panel gv-panel" aria-label={txt("Mi vida")}>
      <header><h2>{txt("Mi vida")}</h2><button type="button" onClick={cerrar} aria-label={txt("Cerrar")}><X size={20} /></button></header>
      <div className="gm-row gv-pestanas" role="tablist" aria-label={txt("Partes de tu vida")}>{PESTANAS.map(([id, n]) => <button key={id} type="button" role="tab" aria-selected={pestana === id} className={pestana === id ? "gm-main" : "gm-soft"} onClick={() => onPestana(id)}>{n}</button>)}</div>
      {cuerpo()}
    </section>
  );
}

/** Lo que estás haciendo ahora. En lo que pide pulso hay que tocar cuando la marca pasa por el centro: tres intentos. */
export function Haciendo({ que, segundos, onAcaba, onDeja }: { que: string; segundos: number; onAcaba: (pulso: number) => void; onDeja: () => void }) {
  const a = ACTIVIDADES[que], [t, setT] = useState(0), [golpes, setGolpes] = useState<number[]>([]), marca = Math.abs(((t * 0.9) % 2) - 1), toques = 3;
  useEffect(() => { const t0 = performance.now(); let raf = 0; const paso = () => { setT((performance.now() - t0) / 1000); raf = requestAnimationFrame(paso); }; raf = requestAnimationFrame(paso); return () => cancelAnimationFrame(raf); }, []);
  const fin = t >= segundos + 0.3; useEffect(() => { if (fin) onAcaba(golpes.length ? golpes.reduce((s, g) => s + g, 0) / toques : a?.pulso ? 0.2 : 0.5); }, [fin]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!a) return null; const ultimo = golpes.at(-1);
  return (
    <div className="gv-haciendo" role="group" aria-label={a.nombre}>
      <b>{a.nombre}</b><i className="gv-tiempo"><u style={{ width: `${Math.min(100, (t / segundos) * 100)}%` }} /></i>
      {a.pulso && <><div className="gv-pista" aria-hidden="true"><em /><s style={{ left: `${marca * 100}%` }} /></div><p role="status">{ultimo === undefined ? txt("Toca cuando pase por el centro") : ultimo > 0.8 ? txt("¡Perfecto!") : ultimo > 0.45 ? txt("Bien") : txt("Casi")}</p></>}
      <div className="gm-row">{a.pulso && <button type="button" className="gm-main" disabled={golpes.length >= toques} onClick={() => setGolpes((g) => (g.length >= toques ? g : [...g, Math.max(0, 1 - Math.abs(marca - 0.5) * 3)]))}>{golpes.length >= toques ? txt("¡Ya está!") : txt("Ahora ({length})", { length: toques - golpes.length })}</button>}<button type="button" onClick={onDeja}>{txt("Dejarlo")}</button></div>
    </div>
  );
}
