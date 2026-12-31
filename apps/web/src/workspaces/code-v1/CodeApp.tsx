import type { CanonicalCodeChatProps } from "./components/CanonicalCodeChat";
import { CodeChatShell } from "./components/CodeChatShell";

// The direct Code surface uses the authenticated founder-only bridge.
export default function CodeApp({ onClose, live = false, juego = false, recoveryScope }: { onClose: () => void; live?: boolean; /** El de El Mundo: solo juegos. */ juego?: boolean; canonical?: CanonicalCodeChatProps; recoveryScope?: {tenantId:string;actorId:string} }) {
  return <CodeChatShell onClose={onClose} live={live} juego={juego} recoveryScope={recoveryScope} />;
}
