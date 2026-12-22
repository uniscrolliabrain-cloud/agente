// PUENTE_APP_V1 - hablar con un profesional concreto, si el servidor dice que está disponible.
import { useEffect, useState } from "react";
import type { PersonId } from "../api/agenda";
import { readTeamToday, type TeamToday } from "../api/professionals";
import { useAppBridge } from "../lib/app-bridge";

export function useTeam(): TeamToday["team"] | null {
  const [team, setTeam] = useState<TeamToday["team"] | null>(null);
  useEffect(() => { const c = new AbortController(); readTeamToday(c.signal).then((r) => setTeam(r.team), () => {}); return () => c.abort(); }, []);
  return team;
}
/** Nulo mientras no conste que se puede hablar con esa persona: el botón no se pinta. */
export function useTalkTo(person: PersonId): ((draft?: string) => void) | null {
  const bridge = useAppBridge(), id = useTeam()?.find((t) => t.person === person)?.talk;
  return bridge && id ? (draft) => bridge.talk(id, draft) : null;
}
