// CALLS_V1 - Ajustes > Voces y caras: con qué voz y con qué cara llama cada profesional.
import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { Volume2 } from "lucide-react";
import { CopyTimes } from "./CallTimes";
import { lastTimes, setShowTimes, showTimes } from "../lib/call-timing";
import { callHistory, callOptions, callsStatus, sampleVoice, saveCallAgent, type CallAgent, type CallOptions, type CallsStatus, type VoiceProvider } from "../api/calls";

export default function CallFacesPage() {
  const [status, setStatus] = useState<CallsStatus | null>(null);
  const [options, setOptions] = useState<CallOptions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [times, setTimes] = useState(showTimes);
  // TIEMPOS_HISTORICO_V1 - lo que se copia lleva la última llamada y el resumen de las anteriores.
  const [history, setHistory] = useState("");
  useEffect(() => { let off = false; callHistory().then((text) => { if (!off) setHistory(text); }, () => {}); return () => { off = true; }; }, []);
  const last = [history, lastTimes()].filter(Boolean).join("\n\n");
  const [attempt, setAttempt] = useState(0);
  const sample = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let off = false;
    setError(null);
    void (async () => {
      try {
        const now = await callsStatus();
        if (off) return;
        setStatus(now);
        if (!now.voice && !now.video) return;
        const found = await callOptions();
        if (!off) setOptions(found);
      } catch (cause) { if (!off) setError(cause instanceof Error ? cause.message : txt("No se pudo cargar.")); }
    })();
    return () => { off = true; sample.current?.pause(); };
  }, [attempt]);

  const save = async (agent: CallAgent, look: Parameters<typeof saveCallAgent>[1]) => {
    setSaving(agent.key);
    setError(null);
    try {
      const saved = await saveCallAgent(agent.key, look);
      setStatus((before) => before && { ...before, agents: before.agents.map((item) => item.key === saved.key ? saved : item), ...(before.tools ? { tools: before.tools.map((item) => item.key === saved.key ? saved : item) } : {}) });
    } catch (cause) { setError(cause instanceof Error ? cause.message : txt("No se pudo guardar.")); }
    finally { setSaving(null); }
  };
  const [sounding, setSounding] = useState(false);
  /** No hay muestra grabada: se dice una frase en el momento. */
  const listenOwn = async (id: string, provider: VoiceProvider) => {
    setSounding(true); setError(null);
    try { const url = URL.createObjectURL(await sampleVoice(id, provider)); listen(url); sample.current!.onended = () => URL.revokeObjectURL(url); }
    catch (cause) { setError(cause instanceof Error ? cause.message : txt("No se pudo oír la muestra.")); }
    finally { setSounding(false); }
  };
  const listen = (url: string) => { sample.current?.pause(); sample.current = new Audio(url); void sample.current.play().catch(() => setError(txt("No se pudo oír la muestra."))); };

  const missing = status ? [!status.voice && txt("la voz y el dictado de este servidor"), !status.video && txt("la llave de Anam o Simli")].filter(Boolean).join(txt(" y ")) : "";
  const notices = [missing && txt("Falta {falta} en el servidor.", { falta: missing }), options?.voices.error, options?.faces.error, error].filter(Boolean) as string[];
  // Lo ya elegido se ve aunque la lista no haya llegado.
  const choices = <T extends { id: string; name: string }>(items: T[] | undefined, chosen: { id: string; name: string } | null) =>
    chosen && !items?.some((item) => item.id === chosen.id) ? [chosen, ...(items ?? [])] : items ?? [];

  return (
    <div className="aj-body">
      <p className="aj-text">{txt("Elige la voz y la cara de cada uno para las llamadas del chat.")}</p>
      {notices.map((notice) => <p className="aj-message" data-ok="false" role="status" key={notice}>{notice}</p>)}
      {error && !status && <button type="button" className="aj-secondary" onClick={() => setAttempt(attempt + 1)}>{txt("Reintentar")}</button>}
      {!status && !error && <p className="aj-text">{txt("Cargando…")}</p>}
      {status && [...status.agents, ...(status.tools ?? [])].map((agent) => {
        const preview = options?.voices.items.find((voice) => voice.id === agent.voice?.id)?.preview;
        const picture = options?.faces.items.find((face) => face.id === agent.face?.id)?.image ?? agent.portrait;
        return (
          <section className="aj-group aj-face" key={agent.key} aria-label={agent.name} aria-busy={saving === agent.key}>
            <header>
              <span className="aj-face-picture" aria-hidden="true">{picture ? <img src={picture} alt="" loading="lazy" /> : agent.name.slice(0, 1).toUpperCase()}</span>
              <div><b>{agent.name}</b><small>{agent.role}</small></div>
              {agent.voice?.provider ? <button type="button" className="aj-icon" disabled={sounding} aria-busy={sounding} aria-label={txt("Oír la voz de {nombre}", { nombre: agent.name })} onClick={() => void listenOwn(agent.voice!.id, agent.voice!.provider!)}><Volume2 size={20} aria-hidden="true" /></button> : preview && <button type="button" className="aj-icon" aria-label={txt("Oír la voz de {nombre}", { nombre: agent.name })} onClick={() => listen(preview)}><Volume2 size={20} aria-hidden="true" /></button>}
            </header>
            <label><span>{txt("Voz")}</span>
              <select value={agent.voice?.id ?? ""} disabled={saving !== null || !options?.voices.items.length} onChange={(event) => {
                const voice = options?.voices.items.find((item) => item.id === event.target.value);
                void save(agent, { voice: voice ? { id: voice.id, name: voice.name.slice(0, 120), ...(voice.provider ? { provider: voice.provider } : {}) } : null });
              }}>
                <option value="">{txt("Sin elegir")}</option>
                {([[txt("Gratis, de este servidor"), false], [txt("De modelos, de pago"), true]] as const).map(([label, paid]) => {
                  const items = choices(options?.voices.items, agent.voice).filter((voice) => ("provider" in voice && voice.provider === "model") === paid);
                  return items.length > 0 && <optgroup key={label} label={label}>{items.map((voice) => <option key={voice.id} value={voice.id}>{voice.name}</option>)}</optgroup>;
                })}
              </select>
            </label>
            {!status.tools?.includes(agent) && <label><span>{txt("Cara")}</span>
              <select value={agent.face?.id ?? ""} disabled={saving !== null || !options?.faces.items.length} onChange={(event) => {
                const face = options?.faces.items.find((item) => item.id === event.target.value);
                void save(agent, { face: face ? { id: face.id, name: face.name.slice(0, 120), ...(face.provider ? { provider: face.provider } : {}) } : null });
              }}>
                <option value="">{txt("Sin elegir")}</option>
                {choices(options?.faces.items, agent.face).map((face) => <option key={face.id} value={face.id}>{face.name}</option>)}
              </select>
            </label>}
          </section>
        );
      })}
      <section className="aj-group aj-face" aria-label={txt("Tiempos de las llamadas")}>
        <label className="aj-times"><input type="checkbox" role="switch" checked={times} onChange={(event) => { setShowTimes(event.target.checked); setTimes(event.target.checked); }} />
          <b>{txt("Ver cuánto tarda cada respuesta")}<small>{txt("Sale en la llamada. No guarda lo que dices.")}</small></b></label>
        {last && <CopyTimes className="aj-times-copy" text={last} />}
      </section>
    </div>
  );
}
