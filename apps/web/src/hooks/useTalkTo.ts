// PUENTE_APP_V1 - el equipo de hoy, leído una sola vez para todas las pantallas, y cómo hablar con cada uno.
import { txt } from "../i18n";
import type { PersonId } from "../api/agenda";
import { readTeamToday, type TeamToday } from "../api/professionals";
import { useAppBridge } from "../lib/app-bridge";
import { createSharedPolling } from "./sharedPolling";

const today = createSharedPolling<TeamToday["team"] | null>(null, async (signal) => (await readTeamToday(signal)).team, txt("No puedo leer el plan del equipo"), 30_000);
export const useTeamToday = () => today.useState(true);
export const useTeam = (): TeamToday["team"] | null => useTeamToday().data;
/** Lo marcado en la agenda se nota enseguida en el resto de pantallas. */
export const refreshTeam = () => today.refresh();
/** Nulo mientras no conste que se puede hablar con esa persona: el botón no se pinta. */
export function useTalkTo(person: PersonId): ((draft?: string) => void) | null {
  const bridge = useAppBridge(), id = useTeam()?.find((t) => t.person === person)?.talk;
  return bridge && id ? (draft) => bridge.talk(id, draft) : null;
}
