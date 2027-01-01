// ESTUDIO_V1 - qué proyecto se ve, qué hace la IA y qué hay en la cola.
import { txt } from "../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EstadoNano, HerramientaId, Proyecto, VistaEstudio } from "../../../../../../packages/domain/src/estudio/tipos";
import { ApiError } from "../../../api/client";
import * as api from "./api";

const CLAVE = "agntia-code.estudio.v1";
interface Guardado { ratio: number; proyecto: string | null; abierto: boolean }
function lee(): Guardado {
  try { const v = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Partial<Guardado> | null; if (v) return { ratio: typeof v.ratio === "number" && v.ratio > 0.1 && v.ratio < 0.95 ? v.ratio : 0.74, proyecto: typeof v.proyecto === "string" && /^[a-f0-9]{32}$/.test(v.proyecto) ? v.proyecto : null, abierto: v.abierto === true }; } catch { /* sin memoria */ }
  return { ratio: 0.74, proyecto: null, abierto: false };
}
/** Deja el Estudio abierto, con ese proyecto o en su menú, para cuando se entre en Agntia Code. */
export function dejaAbierto(proyecto: string | null) { try { localStorage.setItem(CLAVE, JSON.stringify({ ...lee(), proyecto, abierto: true })); } catch { /* se abre desde dentro */ } }
export function useEstudio(enabled: boolean, tapado: boolean) {
  const [vista, setVista] = useState<VistaEstudio | null>(null), [proyecto, setProyecto] = useState<Proyecto | null>(null), [g, setG] = useState(lee), [error, setError] = useState(""), [encargo, setEncargo] = useState<string | null>(null), [ocupado, setOcupado] = useState(0), [nano, setNano] = useState<EstadoNano | undefined>();
  const guarda = useCallback((c: Partial<Guardado>) => setG((v) => { const n = { ...v, ...c }; try { localStorage.setItem(CLAVE, JSON.stringify(n)); } catch { /* solo esta vez */ } return n; }), []);
  const ahora = useRef({ g, proyecto, tapado }); ahora.current = { g, proyecto, tapado };
  const foco = useRef<number | null>(null), fila = useRef<Promise<unknown>>(Promise.resolve()), pendientes = useRef(0);
  const abierto = enabled && vista !== null && g.abierto;
  const falla = useCallback((e: unknown) => setError(api.porQue(e)), []);
  const mira = useCallback(async () => {
    const v = await api.vista(); if (!v.enabled) { setVista(null); return false; }
    setVista((a) => JSON.stringify(a) === JSON.stringify(v) ? a : v);
    const f = v.foco?.n ?? 0; if (foco.current !== null && f > foco.current && v.foco) guarda({ proyecto: v.foco.proyecto, abierto: true }); foco.current = f;
    const { g: s, proyecto: p } = ahora.current;
    if (s.proyecto && !pendientes.current) {
      const r = v.proyectos.find((x) => x.id === s.proyecto);
      if (!r) { setProyecto(null); guarda({ proyecto: null }); } else if (p?.id !== r.id || p.version !== r.version || p.nombre !== r.nombre) { const n = await api.abre(r.id); if (ahora.current.g.proyecto === n.id && !pendientes.current) setProyecto(n); }
    }
    return true;
  }, [guarda]);
  const viva = vista?.trabajos.some((t) => t.estado === "marcha" || t.estado === "espera") ?? false;
  useEffect(() => {
    if (!enabled) return; let fin = false, reloj: number | undefined;
    const late = async () => {
      let hay = false;
      if (document.visibilityState === "visible") { try { hay = await mira(); if (hay) setNano((await api.latido()).nano); } catch { /* se prueba en el siguiente */ hay = true; } }
      if (!fin) reloj = window.setTimeout(late, !hay ? 60_000 : abierto ? (viva ? 1000 : 1800) : 5000);
    };
    void late(); return () => { fin = true; window.clearTimeout(reloj); };
  }, [enabled, abierto, viva, mira]);
  useEffect(() => { if (proyecto && proyecto.id !== g.proyecto) setProyecto(null); }, [g.proyecto, proyecto]);
  /** Los toques van en fila: el segundo parte de lo que dejó el primero. */
  const enFila = useCallback(<T,>(hace: () => Promise<T>): Promise<T | null> => {
    pendientes.current++; setOcupado(pendientes.current);
    const v = fila.current.then(hace).then((x) => x, (e: unknown) => { falla(e); if (e instanceof ApiError && e.status === 422) return null; return null; }).finally(() => { pendientes.current--; setOcupado(pendientes.current); });
    fila.current = v; return v;
  }, [falla]);
  const mando = useCallback((comando: string, args: Record<string, unknown> = {}) => enFila(async () => {
    const id = ahora.current.g.proyecto; if (!id) return null; setError("");
    const r = await api.manda(id, comando, args); if (ahora.current.g.proyecto === id) setProyecto(r.proyecto); if (r.trabajo) { setEncargo(r.trabajo.id); void mira().catch(() => undefined); } return r;
  }), [enFila, mira]);
  const abreHerramienta = useCallback((h: HerramientaId, nuevo = false) => {
    const ya = nuevo ? undefined : vista?.proyectos.find((p) => p.herramienta === h); if (ya) { guarda({ proyecto: ya.id }); void mira().catch(falla); return; }
    const n = (vista?.proyectos.filter((p) => p.herramienta === h).length ?? 0) + 1, base = { navegador: txt("Navegador"), motion: txt("Motion"), escena: txt("Escena"), personaje: txt("Personaje"), imagen: txt("Imagen"), musica: txt("Canción"), web: txt("Web"), guion: txt("Guion"), pizarra: txt("Pizarra"), sonido: txt("Mezcla"), marca: txt("Mi marca"), nodos: txt("Receta") }[h];
    void enFila(async () => { const p = await api.crea(h, `${base} ${n}`); setProyecto(p); guarda({ proyecto: p.id }); });
  }, [vista, enFila, falla, guarda, mira]);
  // El aviso sigue al trabajo: en espera, en marcha, hecho o qué ha fallado. Hecho, se quita solo.
  const trabajo = vista?.trabajos.find((t) => t.id === encargo), acabado = trabajo?.estado === "hecho";
  useEffect(() => { if (!acabado) return; const t = window.setTimeout(() => setEncargo(null), 7000); return () => window.clearTimeout(t); }, [acabado, encargo]);
  const aviso = trabajo ? trabajo.estado === "fallido" ? `${trabajo.titulo}: ${trabajo.error ?? txt("ha fallado")}` : `${trabajo.titulo}: ${{ espera: txt("en espera"), marcha: txt("en marcha"), hecho: trabajo.medio ? txt("hecho. Está en la mediateca") : txt("hecho") }[trabajo.estado]}` : "";
  return { nano,
    hay: enabled && vista !== null, abierto, vista, proyecto: proyecto?.id === g.proyecto ? proyecto : null, id: g.proyecto, ratio: g.ratio, error, aviso, ocupado: ocupado > 0,
    tapado, mando, abreHerramienta, mira, falla,
    muestra: () => guarda({ abierto: true }), esconde: () => guarda({ abierto: false }), estira: (ratio: number) => guarda({ ratio: Math.min(0.92, Math.max(0.12, ratio)) }),
    elige: (id: string | null) => { setError(""); setEncargo(null); guarda({ proyecto: id }); if (id) void api.abre(id).then((p) => { if (ahora.current.g.proyecto === p.id) setProyecto(p); }, falla); },
    deshacer: (rehacer = false) => enFila(async () => { const id = ahora.current.g.proyecto; if (id) setProyecto(await api.deshace(id, rehacer)); }),
    renombra: (nombre: string) => enFila(async () => { const id = ahora.current.g.proyecto; if (id) setProyecto(await api.renombra(id, nombre)); await mira(); }),
    borra: () => enFila(async () => { const id = ahora.current.g.proyecto; if (id) { await api.borraProyecto(id); guarda({ proyecto: null }); setProyecto(null); await mira(); } }),
    sube: (b: Blob, nombre: string, licencia: string, origen?: string) => enFila(async () => { const m = await api.sube(b, nombre, licencia, origen); await mira(); return m; }),
    limpia: () => { setError(""); setEncargo(null); },
  };
}
export type EstudioVivo = ReturnType<typeof useEstudio>;
