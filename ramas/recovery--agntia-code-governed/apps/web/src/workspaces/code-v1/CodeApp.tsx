import { useState, type ComponentProps } from "react";
import { GovernedCampaigns } from "./components/GovernedCampaigns";
import ChatPanel from "../../components/ChatPanel";
import { CodeChatShell } from "./components/CodeChatShell";
import { CodeBrand } from "./components/CodeBrand";
import "./styles/code-shell.css";

export interface CodeAppProps {
  onClose: () => void;
  live?: boolean;
  recoveryScope?: { tenantId: string; actorId: string };
  chat?: ComponentProps<typeof ChatPanel>["chat"];
  userName?: string;
  onNewChat?: () => void;
}

// Live Code uses the canonical conversation and its governed task dock.
// The retired direct Computer transport remains preview-only.
export default function CodeApp({ onClose, live = false, chat, userName, onNewChat }: CodeAppProps) {
  const [campaignsOpen, setCampaignsOpen] = useState(false);
  if (!live) return <CodeChatShell onClose={onClose} live={false} />;
  return (
    <section className="agcode-shell" role="region" aria-label="Agntia Code">
      <section className="agcode-stage" style={{ minWidth: 0 }}>
        <header className="agcode-top">
          <div className="agcode-row"><CodeBrand size={32} /><strong>Agntia Code</strong></div>
          <div className="agcode-row"><button type="button" aria-expanded={campaignsOpen} onClick={() => setCampaignsOpen(value => !value)}>Campañas</button>{onNewChat && <button type="button" onClick={onNewChat} disabled={chat?.streaming}>Nueva conversación</button>}<button type="button" onClick={onClose}>Volver a la app</button></div>
        </header>
        <div style={{ flex: "1 1 0", minHeight: 0, overflow: "auto", display: "flex", flexDirection: "column" }}>
          {campaignsOpen ? <GovernedCampaigns /> : chat ? <ChatPanel chat={chat} {...(userName ? { userName } : {})} /> :
            <p role="status">La conversación gobernada no está disponible en esta sesión.</p>}
        </div>
      </section>
    </section>
  );
}
