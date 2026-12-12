import { CodeChatShell } from "./components/CodeChatShell";

export default function CodeApp({ onClose, live = false, recoveryScope }: { onClose: () => void; live?: boolean; recoveryScope?: {tenantId:string;actorId:string} }) {
  // Discard in-memory drafts, replay cache, consent and pending runs on identity changes.
  const scopeKey = JSON.stringify([live, recoveryScope?.tenantId ?? null, recoveryScope?.actorId ?? null]);
  return <CodeChatShell key={scopeKey} onClose={onClose} live={live && !!recoveryScope} recoveryScope={recoveryScope} />;
}
