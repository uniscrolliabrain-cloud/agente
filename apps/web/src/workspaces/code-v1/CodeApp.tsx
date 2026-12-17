import { CanonicalCodeChat, type CanonicalCodeChatProps } from "./components/CanonicalCodeChat";
import { CodeChatShell } from "./components/CodeChatShell";

// FOUNDER_CODE_CHAT_REMOVED_V1 - el chat directo del fundador con el Computer se ha retirado.
// En sesión real no se abre: el trabajo de código se delega por el runtime gobernado.
// La vista previa de diseño se conserva solo fuera de sesión real.
export default function CodeApp({ onClose, live = false, canonical }: { onClose: () => void; live?: boolean; canonical?:CanonicalCodeChatProps; recoveryScope?: {tenantId:string;actorId:string} }) {
  if (live && canonical) return <CanonicalCodeChat chat={canonical} onClose={onClose}/>;
  if (live) return <section className="code-retired" role="status" style={{padding:"2rem",maxWidth:640}}>
    <h2>Agntia Code</h2>
    <p>El chat directo con el Computer se ha retirado. El trabajo de código se delega desde el runtime gobernado.</p>
    <button type="button" onClick={onClose}>Cerrar</button>
  </section>;
  return <CodeChatShell onClose={onClose} live={false} />;
}
