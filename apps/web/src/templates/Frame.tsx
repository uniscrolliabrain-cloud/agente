// VISTAS_CHAT_V1 - lo común de las plantillas: título, nota y vacío, con el mismo aspecto en toda la app.
import type { ReactNode } from "react";
import "./templates.css";

/** `bare`: quien la contiene ya pone el título. `limit`: solo las primeras, para verlas de un vistazo. */
export interface TemplateProps<S> { spec: S; bare?: boolean; limit?: number }
export function Frame({ spec, bare, children }: { spec: { title: string; note?: string }; bare?: boolean; children: ReactNode }) {
  return (
    <section className="tpl vw" aria-label={spec.title}>
      {!bare && <header><h3 className="tpl__title">{spec.title}</h3>{spec.note && <p className="vw-more">{spec.note}</p>}</header>}
      {children}
    </section>
  );
}
export const Empty = ({ children }: { children: ReactNode }) => <p className="vw-more">{children}</p>;
