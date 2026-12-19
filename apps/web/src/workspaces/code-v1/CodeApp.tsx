import type { CanonicalCodeChatProps } from "./components/CanonicalCodeChat";
import { CodeChatShell } from "./components/CodeChatShell";

// The direct Code surface uses the authenticated founder-only bridge.
export default function CodeApp({ onClose, live = false, recoveryScope }: { onClose: () => void; live?: boolean; canonical?: CanonicalCodeChatProps; recoveryScope?: {tenantId:string;actorId:string} }) {
  return <CodeChatShell onClose={onClose} live={live} recoveryScope={recoveryScope} />;
}
