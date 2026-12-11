import { CodeChatShell } from "./components/CodeChatShell";

export default function CodeApp({ onClose, live = false, recoveryScope }: { onClose: () => void; live?: boolean; recoveryScope?: {tenantId:string;actorId:string} }) {
  return <CodeChatShell onClose={onClose} live={live} recoveryScope={recoveryScope} />;
}
