// CARA_VIVA_V1 - un retrato que habla: mueve la boca con el sonido que le den. Lo usan la llamada de la familia, «Mi cara» y el profe de la mesa de DJ.
import { useEffect, useRef, useState } from "react";
import { anima, type Rasgos } from "../lib/cara-viva";

/** Un retrato que se mueve con lo que diga `onda`. Si el aparato no puede, se ve quieto. */
export function CaraViva({ foto, rasgos, onda, nombre }: { foto: string; rasgos: Rasgos; onda: (papel: Float32Array<ArrayBuffer>) => number | null; nombre: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), oye = useRef(onda), [quieto, setQuieto] = useState(false); oye.current = onda;
  useEffect(() => {
    let para: (() => void) | undefined, vivo = true; const img = new Image(); img.src = foto; setQuieto(false);
    img.decode().then(() => { if (vivo && canvas.current) para = anima(canvas.current, img, rasgos, (papel) => oye.current(papel)); }).catch(() => { if (vivo) setQuieto(true); });
    return () => { vivo = false; para?.(); };
  }, [foto, rasgos]);
  return quieto ? <img src={foto} alt={nombre} /> : <canvas key={foto} ref={canvas} width={440} height={440} role="img" aria-label={nombre} />;
}
