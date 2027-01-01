// Hablar con un agente desde el juego usando su chat de siempre: abre su conversación, manda lo dicho y devuelve lo que contesta.
//
// EQUIPO_EN_JUEGO_V1 - no es otro chat: usa el que ya está abierto en la app, así que todo queda en el mismo historial.
import { txt } from "../i18n";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import type { AgenteEnJuego, RespuestaAgente } from "../lib/app-bridge";
import type { ChatMessage } from "../types/api";

interface ChatAbierto {
  agent: ChatAgent | null; ready: boolean; busy: boolean; sendDisabled: boolean; historyBlocked: boolean; error: string | null;
  messages: readonly ChatMessage[]; send(text: string): boolean; reopen?: () => void;
}
export interface Turno { agente: ChatAgent; texto: string; enviado: boolean; /** Ya se le ha visto contestando. */ visto: boolean; reabierto: boolean; pasaA?: { agente: ChatAgent; pide: string } }
export type Paso = "espera" | "manda" | "reabre" | { ok: string } | { fallo: string };
/** Qué toca hacer con el turno según cómo está el chat. Sin efectos: se puede probar. */
export function pasoDe(t: Turno, c: Omit<ChatAbierto, "send" | "reopen">): Paso {
  if (!t.enviado) {
    if (c.agent !== t.agente || !c.ready || c.busy) return "espera";
    if (c.historyBlocked) return t.reabierto ? { fallo: txt("No he podido abrir su conversación. Prueba otra vez.", undefined, "juego") } : "reabre";
    return c.sendDisabled ? "espera" : "manda";
  }
  if (c.agent !== t.agente) return { fallo: txt("Se ha abierto otra conversación. Lo que conteste estará en su chat.", undefined, "juego") };
  if (c.busy || !t.visto) return "espera";
  const ultimo = c.messages.at(-1);
  return ultimo?.role === "assistant" && !ultimo.partial && ultimo.content.trim() ? { ok: ultimo.content } : { fallo: c.error ?? txt("No ha podido contestar. Prueba otra vez.", undefined, "juego") };
}

const ABRIR_MS = 25_000;
export function useAgenteJuego({ chat, abre, disponibles }: { chat: ChatAbierto; abre(agente: ChatAgent): Promise<unknown>; disponibles: readonly ChatAgent[] }) {
  const turno = useRef<(Turno & { ok(r: RespuestaAgente): void; ko(e: Error): void; reloj: number }) | null>(null), ahora = useRef(chat), [, mira] = useState(0);
  ahora.current = chat; const abreRef = useRef(abre); abreRef.current = abre;
  const acaba = (r: { ok: string } | { fallo: string }) => {
    const t = turno.current; if (!t) return; turno.current = null; window.clearTimeout(t.reloj);
    if ("ok" in r) t.ok({ texto: r.ok, ...(t.pasaA ? { pasaA: t.pasaA } : {}) }); else t.ko(new Error(r.fallo));
  };
  const manda = useCallback((agente: ChatAgent, texto: string) => new Promise<RespuestaAgente>((ok, ko) => {
    if (turno.current || ahora.current.busy) { ko(new Error(txt("Aún se está contestando a lo anterior. Espera un momento.", undefined, "juego"))); return; }
    const mio = turno.current = { agente, texto, enviado: false, visto: false, reabierto: false, ok, ko, reloj: window.setTimeout(() => { if (turno.current === mio && !mio.enviado) acaba({ fallo: txt("Su conversación tarda en abrirse. Prueba otra vez.", undefined, "juego") }); }, ABRIR_MS) };
    const abierta = ahora.current.agent === agente && ahora.current.ready ? Promise.resolve(true) : abreRef.current(agente);
    void abierta.then((hay) => { if (turno.current !== mio) return; if (hay) mira((n) => n + 1); else acaba({ fallo: txt("No he podido abrir su conversación.", undefined, "juego") }); }, () => { if (turno.current === mio) acaba({ fallo: txt("No he podido abrir su conversación.", undefined, "juego") }); });
  }), []);
  useEffect(() => {
    const t = turno.current; if (!t) return; if (t.enviado && chat.busy) t.visto = true;
    const p = pasoDe(t, chat);
    if (p === "espera") return;
    if (p === "reabre") { t.reabierto = true; if (chat.reopen) chat.reopen(); else acaba({ fallo: txt("No he podido abrir su conversación. Prueba otra vez.", undefined, "juego") }); return; }
    if (p === "manda") { if (chat.send(t.texto)) { t.enviado = true; mira((n) => n + 1); } return; }
    acaba(p);
  });
  const equipo = useMemo((): AgenteEnJuego => ({ puede: (a) => a === "laia" || disponibles.includes(a), manda }), [disponibles, manda]);
  return {
    equipo,
    /** El agente te pasa con otro mientras juegas: no se sale del juego, lo recoge el juego. Dice si lo ha recogido. */
    pasa: useCallback((agente: ChatAgent, pide: string): boolean => { const t = turno.current; if (!t?.enviado) return false; t.pasaA = { agente, pide }; return true; }, []),
  };
}
