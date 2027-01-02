// Conectar Blender en una máquina con GPU (Kaggle o alquilada) para que Agntia Code lo maneje.
//
// GPU_BLENDER_V1 - la app da una orden para copiar. Se pega en la máquina y ella llama; aquí se ve si ya está.
import { txt } from "../../../i18n";
import { useEffect, useState } from "react";
import { miraGpu, ordenGpu, sueltaGpu, type EstadoGpu } from "../../../api/gpu";
import { said } from "../../piel-v1/Pedir";
import { Hoja } from "../../piel-v1/Piel";

const DICE: Record<EstadoGpu["estado"], string> = { nada: txt("Sin conectar", undefined, "máquina"), preparando: txt("Preparándose", undefined, "máquina"), lista: txt("Conectada", undefined, "máquina"), cerrando: txt("Guardando y cerrando", undefined, "máquina") };
/** Cómo está la máquina. Null: esta persona no la tiene. */
export function useGpu() {
  const [g, setG] = useState<EstadoGpu | null>(null), [cerca, setCerca] = useState(false);
  useEffect(() => { const c = new AbortController(), mira = () => void miraGpu(c.signal).then(setG, () => undefined); mira(); const t = setInterval(mira, cerca ? 4000 : 30_000); return () => { c.abort(); clearInterval(t); }; }, [cerca]);
  return { g, setG, setCerca };
}
export function FilaGpu({ g, abre }: { g: EstadoGpu; abre: () => void }) {
  return <li><span>{txt("Blender con GPU")}</span><button type="button" className="cu-tag r3-gpu" data-warn={g.estado === "lista" ? undefined : true} onClick={abre}>{g.estado === "nada" ? txt("Conectar") : DICE[g.estado]}</button></li>;
}
export function HojaGpu({ g, setG, onClose }: { g: EstadoGpu; setG: (g: EstadoGpu) => void; onClose: () => void }) {
  const [orden, setOrden] = useState(""), [donde, setDonde] = useState<"cuaderno" | "terminal">("cuaderno"), [copiada, setCopiada] = useState(false), [va, setVa] = useState(false), [mal, setMal] = useState("");
  const haz = (f: () => Promise<unknown>) => { setVa(true); setMal(""); f().catch((e: unknown) => setMal(said(e))).finally(() => setVa(false)); }, texto = (donde === "cuaderno" ? "!" : "") + orden;
  const copia = () => void Promise.resolve().then(() => navigator.clipboard.writeText(texto)).then(() => setCopiada(true), () => setMal(txt("No he podido copiarla. Mantén el dedo encima y cópiala tú.")));
  return <Hoja title={txt("Blender con GPU")} onClose={onClose}><div className="r3-form">
    {g.estado === "nada" ? <>
      <p className="pz-quiet">{txt("Conecta una máquina con GPU y Agntia Code manejará Blender en ella. Lo que haga se guarda en tu Drive.")}</p>
      <div className="r3-otras"><div role="group" aria-label={txt("Qué máquina es")} className="r3-maquina">{(["cuaderno", "terminal"] as const).map((d) => <button key={d} type="button" className="pz-second" aria-pressed={donde === d} onClick={() => { setDonde(d); setCopiada(false); }}>{d === "cuaderno" ? "Kaggle" : txt("GPU alquilada")}</button>)}</div></div>
      <ol className="r3-pasos">{donde === "cuaderno" ? <><li>{txt("En Kaggle, crea un cuaderno nuevo.")}</li><li>{txt("En sus ajustes, pon el acelerador en GPU y enciende internet.")}</li><li>{txt("Pega la orden en una celda y ejecútala.")}</li></> : <><li>{txt("Alquila una máquina Linux con GPU y abre su terminal.")}</li><li>{txt("Pega la orden y pulsa Intro.")}</li><li>{txt("Al acabar, apágala en su web: mientras esté encendida, cobra.")}</li></>}</ol>
      {orden && <><code className="r3-orden">{texto}</code><p className="pz-quiet">{txt("Vale 20 minutos y una sola vez. No se la pases a nadie.")}</p></>}
      <button type="button" className="pz-main" disabled={va} onClick={() => orden ? copia() : haz(async () => setOrden((await ordenGpu()).orden))}>{va ? txt("Un momento…") : !orden ? txt("Sacar la orden") : copiada ? txt("Copiada", undefined, "orden") : txt("Copiar la orden")}</button>
      {orden && <p className="pz-quiet" role="status">{txt("Esperando a que llame la máquina…")}</p>}
    </> : <>
      <p role="status"><b>{DICE[g.estado]}</b>{g.nombre ? ` · ${g.nombre}` : ""}{g.gpu ? ` · ${g.gpu}` : ""}</p>
      <p className="pz-quiet">{g.estado === "preparando" ? txt("Está instalando Blender. Tarda unos minutos y te llega un aviso.") : g.estado === "cerrando" ? txt("Está guardando lo último en tu Drive.") : txt("Abre Agntia Code y pídele lo que quieras hacer en Blender.")}</p>
      {g.estado === "lista" && !g.gpu && <p className="pz-quiet">{txt("Esta máquina no tiene GPU: funcionará, pero despacio.")}</p>}
      {g.estado !== "cerrando" && <button type="button" className="pz-second" disabled={va} onClick={() => haz(async () => { setG(await sueltaGpu()); setOrden(""); setCopiada(false); })}>{txt("Guardar y desconectar")}</button>}
      <p className="pz-quiet">{txt("Desconectar no apaga la máquina. Si es alquilada, apágala también en su web.")}</p>
    </>}
    {mal && <p className="pz-error" role="alert">{mal}</p>}
  </div></Hoja>;
}
