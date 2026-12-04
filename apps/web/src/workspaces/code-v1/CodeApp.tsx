import { CodeChatShell } from "./components/CodeChatShell";

export default function CodeApp({ onClose, founder = false }: { onClose: () => void; founder?: boolean }) {
  return <CodeChatShell onClose={onClose} live={founder} />;
}
