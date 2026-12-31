// COMUNICACION_V1 - un solo sitio para hablar con la gente: correo, WhatsApp y teléfono.
import { lazy, Suspense, useState } from "react";
import { txt } from "../../i18n";
import { Phone } from "lucide-react";
import { startCall } from "../../lib/call";
import { Empty } from "./parts";
import Mail from "./Mail";
import "./comunicacion.css";

const WhatsApp = lazy(() => import("./WhatsApp"));
const CHANNELS = ["Correo", "WhatsApp", txt("Teléfono")] as const;
type Channel = (typeof CHANNELS)[number];
// Ir a otra pantalla y volver no cambia de canal.
let last: Channel = "Correo";

export default function Comunicacion({ real }: { real: boolean }) {
  const [channel, setChannel] = useState<Channel>(last);
  const choose = (next: Channel) => { last = next; setChannel(next); };
  const tabs = <div className="co-channels" role="group" aria-label={txt("Canal")}>{CHANNELS.map((c) => <button key={c} type="button" aria-pressed={c === channel} onClick={() => choose(c)}>{c}</button>)}</div>;
  if (channel === "Correo") return <Mail channels={tabs} />;
  if (channel === "WhatsApp") return <Suspense fallback={<div className="co-root">{tabs}</div>}><WhatsApp channels={tabs} real={real} /></Suspense>;
  return <div className="co-root"><div className="co-list">{tabs}
    <Empty title={txt("El teléfono aún no está conectado")}><p>{txt("Cuando lo esté, aquí verás las llamadas y los mensajes de tu número.")}</p><p>{txt("Con tu equipo ya puedes hablar ahora.")}</p>
      <button type="button" className="co-main" onClick={() => startCall("voice")}><Phone size={19} />{txt("Llamar a LAIA")}</button></Empty></div></div>;
}
