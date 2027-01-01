// VIDA_V1 - la vida del jugador en la pantalla: la lee, hace pasar el tiempo mientras se juega y manda lo que se hace, de una en una.
import { txt, txtForma } from "../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AccionVida } from "../../../../../../packages/domain/src/vida";
import { type Habitante, type MiVida, type Respuesta, vidaPara } from "./vida-api";

const LATIDO = 20_000;
export function useVida(jugando: boolean, avisa: (texto: string) => void) {
  const [api] = useState(vidaPara), [vida, setVida] = useState<MiVida | null>(null), [limpieza, setLimpieza] = useState(70), [habitantes, setHabitantes] = useState<Habitante[]>([]), [falla, setFalla] = useState(false);
  const vivo = useRef(true), cola = useRef<Promise<unknown>>(Promise.resolve()), desfase = useRef(0), dentro = useRef(jugando); dentro.current = jugando;
  const pon = useCallback((r: Respuesta) => { if (!vivo.current) return; desfase.current = r.ahora - Date.now(); setVida(r.vida); setLimpieza(r.limpieza); setFalla(false); }, []);
  useEffect(() => { vivo.current = true; api.lee().then(pon, () => { if (vivo.current) setFalla(true); }); api.habitantes().then((l) => { if (vivo.current) setHabitantes(l); }, () => undefined); return () => { vivo.current = false; }; }, [api, pon]);
  /** Hace algo. Si no se puede, dice por qué y devuelve `null`. Las peticiones van en fila: no se pisan. */
  const hace = useCallback((accion: AccionVida): Promise<Respuesta | null> => {
    const turno = cola.current.then(async () => { try { const r = await api.hace(accion); pon(r); return r; } catch (e) { if (accion.tipo !== "late" && vivo.current) avisa(e instanceof Error && e.message ? txtForma(e.message) : txt("No se ha podido hacer")); return null; } });
    cola.current = turno; return turno;
  }, [api, avisa, pon]);
  useEffect(() => { const t = window.setInterval(() => { if (dentro.current && document.visibilityState === "visible") void hace({ tipo: "late" }); }, LATIDO); return () => window.clearInterval(t); }, [hace]);
  const recarga = useCallback(() => { api.lee().then(pon, () => setFalla(true)); }, [api, pon]);
  return { vida, limpieza, habitantes, falla, hace, recarga, cuentas: api.cuentas, /** La hora del servidor. */ ahora: () => Date.now() + desfase.current };
}
export type VidaDelJuego = ReturnType<typeof useVida>;
