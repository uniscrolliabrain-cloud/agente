// TALLER_V1 - la cara de un agente en el taller: su foto o su inicial, con su color.
import type { CSSProperties } from "react";
import { quien } from "./taller";

export function Cara({ id, size = 40 }: { id: string; size?: number }) {
  const q = quien(id);
  return <span className="tl-cara" style={{ "--c": q.color, width: size, height: size, fontSize: size * .42 } as CSSProperties} aria-hidden="true">{q.foto ? <img src={`/equipo/${q.foto}.webp`} alt="" draggable={false} /> : q.nombre[0]}</span>;
}
