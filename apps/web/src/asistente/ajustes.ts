// ASISTENTE_VOZ_V1 - lo que cada persona ha elegido, en su móvil.
import { useSyncExternalStore } from "react";
import { WAKE_NAMES, type WakeName } from "./nombres";

export interface Choices { on: boolean; off: WakeName[]; mine: boolean; written: boolean; follow: boolean; awake: boolean }
const START: Choices = { on: false, off: [], mine: false, written: false, follow: true, awake: true };
const KEY = "agntia.asistente.v1";
/** Sin que nadie le llame, se apaga. */
export const SLEEP_MS = 30 * 60_000;
function read(): Choices {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Choices> | null, flag = (name: "on" | "mine" | "written" | "follow" | "awake") => typeof saved?.[name] === "boolean" ? saved[name]! : START[name];
    return { on: flag("on"), mine: flag("mine"), written: flag("written"), follow: flag("follow"), awake: flag("awake"), off: Array.isArray(saved?.off) ? saved.off.filter((key) => WAKE_NAMES.some((name) => name.key === key)) : [] };
  } catch { return START; }
}
/** En qué anda de verdad: lo elegido puede no haberse podido cumplir. */
export interface Running { state: "off" | "loading" | "on" | "paused" | "needs-touch"; problem: string; available: readonly WakeName[] | null }
let choices: Choices | null = null, running: Running = { state: "off", problem: "", available: null };
const listeners = new Set<() => void>(), tell = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const choicesNow = () => choices ??= read();
export function choose(change: Partial<Choices>) { choices = { ...choicesNow(), ...change }; try { localStorage.setItem(KEY, JSON.stringify(choices)); } catch { /* solo esta vez */ } tell(); }
export function report(change: Partial<Running>) { running = { ...running, ...change }; tell(); }
export const useChoices = () => useSyncExternalStore(subscribe, choicesNow);
export const useRunning = () => useSyncExternalStore(subscribe, () => running);
