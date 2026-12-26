// CODE_VIDEO_V1 - repite en el panel los pasos del agente, en orden, desde el estado anterior hasta el nuevo.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { VideoChange, VideoState } from "../adapters/CodeVideo";
import { framesOf, type ReplayFrame } from "../adapters/video-edit";

interface Playing { change: VideoChange; frames: ReplayFrame[]; end: VideoState | null; index: number }
export function useVideoReplay(pending: readonly VideoChange[], revision: number) {
  const played = useRef(new Set<string>()), last = useRef<{ state: VideoState; revision: number } | null>(null);
  const [now, setNow] = useState<Playing | null>(null), [paused, setPaused] = useState(false), [round, setRound] = useState(0);
  const queue = useRef(pending); queue.current = pending;
  const next = useCallback((): Playing | null => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    for (const change of queue.current) {
      if (played.current.has(change.id)) continue;
      const { frames, end } = framesOf(change, last.current?.state ?? null);
      if (frames.length && !still) return { change, frames, end, index: 0 };
      played.current.add(change.id);
      if (end) last.current = { state: end, revision: change.after_revision };
    }
    return null;
  }, []);
  // Antes de pintar: si no, se veria un instante el resultado final.
  useLayoutEffect(() => {
    if (!pending.length) last.current = null;
    setNow((current) => current && pending.some((change) => change.id === current.change.id) ? current : next());
  }, [pending, next, round]);
  useEffect(() => {
    if (!now || paused) return;
    const timer = window.setTimeout(() => {
      if (now.index + 1 < now.frames.length) { setNow({ ...now, index: now.index + 1 }); return; }
      played.current.add(now.change.id);
      last.current = { state: now.end ?? now.frames.at(-1)!.state, revision: now.change.after_revision };
      setNow(next());
    }, now.frames[now.index]!.ms);
    return () => window.clearTimeout(timer);
  }, [now, paused, next]);
  const frame = now?.frames[now.index] ?? null;
  return {
    frame, paused, state: frame?.state ?? (last.current && revision < last.current.revision ? last.current.state : null),
    toggle: () => setPaused((value) => !value),
    skip: () => { for (const change of queue.current) played.current.add(change.id); last.current = null; setPaused(false); setNow(null); },
    again: (changes: readonly VideoChange[]) => { for (const change of changes) played.current.delete(change.id); last.current = null; setPaused(false); setRound((value) => value + 1); },
  };
}
