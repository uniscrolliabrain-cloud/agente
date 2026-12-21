/* Recursos de marca reales (assets/). Un solo sitio para cambiarlos. */
import laia from "../../assets/personas/laia-hd-sonrisa.jpg";
import laiaVideo from "../../assets/personas/laia-hd-pelo-largo.jpg";
import marcos from "../../assets/personas/marcos-luz.jpg";
import ana from "../../assets/personas/ana-luz.jpg";
import juan from "../../assets/personas/juan-luz.jpg";
import equipo from "../../assets/equipo/equipo-4-hd.jpg";
import logoNeon from "../../assets/logos/logo-neon.jpg";

export const FOTO = { Laia: laia, Marcos: marcos, Ana: ana, Juan: juan } as Record<string, string>;
export const POS = { Laia: "50% 22%", Marcos: "58% 30%", Ana: "48% 20%", Juan: "52% 24%" } as Record<string, string>;
export { laiaVideo, equipo, logoNeon };

export function Foto({ n, size = 52, ring }: { n: string; size?: number; ring?: string }) {
  return <span className="v2b-foto" style={{ width: size, height: size, ["--c" as string]: ring ?? "transparent", backgroundImage: `url(${FOTO[n]})`, backgroundPosition: POS[n] }} role="img" aria-label={n} />;
}
