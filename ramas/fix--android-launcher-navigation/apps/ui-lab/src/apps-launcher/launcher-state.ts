// Estado del launcher V3.
//
// El launcher es una simulación de UX: no hay backend, ni autenticación, ni
// peticiones externas. Favoritos y recientes se guardan en localStorage para que
// la demo conserve cierta memoria entre recargas, nunca como datos de negocio.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { APP_BY_ID, DOCK_DEFAULT, FAVORITES_DEFAULT, RECENTS_DEFAULT } from "./launcher-catalog";

export type LauncherScreen = "rest" | "home" | "drawer" | "app" | "recents";
export type InputModality = "pointer" | "touch" | "keyboard";

type Persisted = { favorites: string[]; recents: string[] };

const STORE_KEY = "agntia_launcher_v3";

function readStore(): Persisted {
  const fallback: Persisted = { favorites: FAVORITES_DEFAULT, recents: RECENTS_DEFAULT };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      favorites: Array.isArray(parsed.favorites) ? [...new Set(parsed.favorites.filter(id => APP_BY_ID.has(id)))] : fallback.favorites,
      recents: Array.isArray(parsed.recents) ? parsed.recents : fallback.recents,
    };
  } catch {
    return fallback;
  }
}

function writeStore(value: Persisted): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(value));
  } catch {
    // Almacenamiento no disponible (modo privado, iframe restringido): la demo sigue en memoria.
  }
}

/** Detecta cómo interactúa el dispositivo de verdad, no solo su ancho. */
export function useInputModality(): InputModality {
  const [modality, setModality] = useState<InputModality>(() => {
    if (typeof window === "undefined") return "pointer";
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "pointer" : "touch";
  });
  const lastRef = useRef<InputModality>(modality);

  useEffect(() => {
    const set = (next: InputModality) => {
      if (lastRef.current === next) return;
      lastRef.current = next;
      setModality(next);
    };
    const onPointer = (event: PointerEvent) => set(event.pointerType === "touch" ? "touch" : "pointer");
    const onKey = () => set("keyboard");
    const onTouch = () => set("touch");
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return modality;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export type OriginRect = { x: number; y: number; width: number; height: number };

export function useLauncher() {
  const initial = useMemo(readStore, []);
  const [screen, setScreen] = useState<LauncherScreen>("rest");
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [origin, setOrigin] = useState<OriginRect | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites);
  const [recents, setRecents] = useState<string[]>(initial.recents);
  const [query, setQuery] = useState("");
  // El escritorio se desmonta al abrir una app: guardamos el id y recuperamos el
  // icono recién montado al cerrar, en vez de un nodo que ya no existe.
  const returnScreen = useRef<LauncherScreen>("home");
  const recentReturnScreen = useRef<LauncherScreen>("home");
  const appHistory = useRef<string[]>([]);
  const returnFocusRef = useRef<string | null>(null);

  useEffect(() => {
    writeStore({ favorites, recents });
  }, [favorites, recents]);

  const unlock = useCallback(() => setScreen("home"), []);
  const lock = useCallback(() => {
    setScreen("rest");
    setFolderId(null);
    setSelectedId(null);
    setActiveAppId(null);
  }, []);

  const openApp = useCallback((id: string, rect?: DOMRect | null) => {
    if (!APP_BY_ID.has(id)) return;
    if (screen === "app" && activeAppId && activeAppId !== id) appHistory.current.push(activeAppId);
    else if (screen !== "app") { returnScreen.current = screen === "rest" ? "home" : screen; appHistory.current = []; }
    if (!rect) setOrigin(null);
    if (rect) setOrigin({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
    setActiveAppId(id);
    setSelectedId(null);
    setFolderId(null);
    setScreen("app");
    setRecents((prev) => [id, ...prev.filter((entry) => entry !== id)].slice(0, 6));
    returnFocusRef.current = APP_BY_ID.get(id)?.name ?? null;
  }, [screen, activeAppId]);

  const closeApp = useCallback(() => {
    const id = returnFocusRef.current;
    setRecents(previous => previous.filter(entry => entry !== activeAppId));
    setScreen("home");
    setActiveAppId(null);
    window.setTimeout(() => {
      if (!id) return;
      const selector = `.alp-app[aria-label="${id.replace(/"/g, "")}"]`;
      document.querySelector<HTMLElement>(selector)?.focus();
      returnFocusRef.current = null;
    }, 60);
  }, [activeAppId]);

  const goHome = useCallback(() => {
    appHistory.current = [];
    setScreen("home");
    setFolderId(null);
    setSelectedId(null);
    setQuery("");
  }, []);

  const openDrawer = useCallback(() => {
    setScreen("drawer");
    setSelectedId(null);
  }, []);

  const openRecents = useCallback(() => {
    if (screen === "recents") { setScreen(activeAppId ? "app" : "home"); return; }
    recentReturnScreen.current = screen;
    setFolderId(null);
    setScreen("recents");
    setSelectedId(null);
  }, [screen, activeAppId]);

  const back = useCallback(() => {
    if (folderId) { setFolderId(null); return; }
    if (screen === "app") {
      const previous = appHistory.current.pop();
      if (previous) { setActiveAppId(previous); return; }
      setScreen(returnScreen.current === "recents" ? "recents" : returnScreen.current === "drawer" ? "drawer" : "home");
    } else if (screen === "recents") {
      setScreen(recentReturnScreen.current === "app" && activeAppId ? "app" : "home");
    } else if (screen === "drawer") goHome();
  }, [screen, folderId, activeAppId, goHome]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  }, []);

  const moveFavorite = useCallback((id: string, targetId: string) => {
    setFavorites(previous => {
      const from = previous.indexOf(id);
      const to = previous.indexOf(targetId);
      if (from < 0 || to < 0 || from === to) return previous;
      const next = [...previous];
      next.splice(from, 1);
      next.splice(to, 0, id);
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const clearRecents = useCallback(() => { setRecents([]); setActiveAppId(null); appHistory.current = []; }, []);

  return {
    screen,
    activeAppId,
    origin,
    selectedId,
    folderId,
    query,
    favorites,
    recents,
    dock: DOCK_DEFAULT,
    unlock,
    lock,
    openApp,
    closeApp,
    goHome,
    back,
    openDrawer,
    openRecents,
    toggleFavorite,
    moveFavorite,
    isFavorite,
    clearRecents,
    select: setSelectedId,
    clearSelection: () => setSelectedId(null),
    openFolder: setFolderId,
    closeFolder: () => setFolderId(null),
    setQuery,
  };
}

export type LauncherApi = ReturnType<typeof useLauncher>;
