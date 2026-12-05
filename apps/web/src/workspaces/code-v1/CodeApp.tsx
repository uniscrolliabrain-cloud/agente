import { CodeChatShell } from "./components/CodeChatShell";

export default function CodeApp({ onClose, live = false }: { onClose: () => void; live?: boolean }) {
  return <CodeChatShell onClose={onClose} live={live} />;
}
