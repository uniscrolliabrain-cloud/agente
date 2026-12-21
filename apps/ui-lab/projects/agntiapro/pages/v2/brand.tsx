/* Recursos de marca reales (assets/). Un solo sitio para cambiarlos. */
import laia from "../../assets/personas/laia-hd-sonrisa.jpg";
import laiaVideo from "../../assets/personas/laia-hd-pelo-largo.jpg";
import marcos from "../../assets/personas/marcos-equipo.jpg";
import ana from "../../assets/personas/ana-equipo.jpg";
import juan from "../../assets/personas/juan-equipo.jpg";
import equipo from "../../assets/equipo/equipo-4-hd.jpg";
import logoNeon from "../../assets/logos/logo-neon.jpg";

export const FOTO = { Laia: laia, Marcos: marcos, Ana: ana, Juan: juan } as Record<string, string>;
export const POS = { Laia: "50% 22%", Marcos: "40% 30%", Ana: "50% 28%", Juan: "62% 35%" } as Record<string, string>;
export { laiaVideo, equipo, logoNeon };

export function Foto({ n, size = 52, ring }: { n: string; size?: number; ring?: string }) {
  return <span className="v2b-foto" style={{ width: size, height: size, ["--c" as string]: ring ?? "transparent", backgroundImage: `url(${FOTO[n]})`, backgroundPosition: POS[n] }} role="img" aria-label={n} />;
}

import logoPrisma from "../../assets/logos/logo-prisma.png";
import logoEclipse from "../../assets/logos/logo-eclipse.png";
import ajedrez from "../../assets/portadas/agntiapro-ajedrez-esferas.jpg";
import laia3d from "../../assets/portadas/laia-3d-panel.jpg";
import equipo3d from "../../assets/equipo/equipo-4-3d.jpg";
import equipo6 from "../../assets/equipo/equipo-6-reunion.jpg";
import laiaTablet from "../../assets/personas/laia-hd-tablet.jpg";
import laiaExplica from "../../assets/personas/laia-hd-explicando.jpg";
import laiaCamina from "../../assets/personas/laia-hd-caminando.jpg";
import laiaVerde from "../../assets/personas/laia-hd-verde.jpg";
import laiaJersey from "../../assets/personas/laia-hd-jersey.jpg";
import laiaBeige from "../../assets/personas/laia-hd-beige-logo.jpg";
import marcosSofa from "../../assets/personas/marcos-sofa.jpg";
import pedro from "../../assets/personas/pedro-edicion.jpg";
export { logoPrisma, logoEclipse, ajedrez, laia3d, equipo3d, equipo6, laiaTablet, laiaExplica, laiaCamina, laiaVerde, laiaJersey, laiaBeige, marcosSofa, pedro };
export const LOGO_IMG = (src: string, size: number) => <img src={src} alt="AgntiaPro" width={size} height={size} style={{ display: "block", objectFit: "contain", mixBlendMode: "screen" }} />;
