import { useId } from "react";
import { txt } from "../i18n";
import { brandImage, useBrand } from "../lib/company-brand";

// BRAND_MARK_V2 - emblema de cinta en degradado (morado -> dorado), el mismo
// de Agntia Code. Sustituye al chevron negro: una sola marca en toda la app.
type Tone = "color" | "ink" | "mute";
/* Paletas del emblema. "color" es la marca; "ink" y "mute" son la misma cinta en escala de
   grises (activo casi negro / inactivo gris), conservando degradados, pliegue y volumen. */
const TONES: Record<Tone, { ribbon: string[]; ret: string[]; gold: string[]; fold: string[] }> = {
  color: { ribbon: ["#7023bd", "#8939e4", "#6727b9", "#4a186e"], ret: ["#4a2068", "#8c5a91", "#d2a27e", "#f9ce8b"], gold: ["#d8a381", "#ffdc97", "#f9d99d"], fold: ["#41135f", "#65288c"] },
  ink: { ribbon: ["#2b2b30", "#45454c", "#26262b", "#121214"], ret: ["#1a1a1d", "#55555c", "#a3a3aa", "#dcdce0"], gold: ["#a8a8b0", "#e2e2e6", "#d9d9de"], fold: ["#0c0c0e", "#2c2c31"] },
  mute: { ribbon: ["#8d8d95", "#a6a6ad", "#8a8a92", "#74747c"], ret: ["#74747c", "#9b9ba3", "#c6c6cc", "#e6e6e9"], gold: ["#c9c9cf", "#ececef", "#e7e7ea"], fold: ["#66666e", "#85858d"] },
};

// BRAND_MARK_V2 - emblema de cinta en degradado (morado -> dorado), el mismo
// de Agntia Code. Sustituye al chevron negro: una sola marca en toda la app.
/** `casa`: siempre el emblema dibujado, aunque la empresa tenga su propia imagen. */
export function BrandMark({ size = 28, tone = "color", casa = false }: { size?: number; tone?: Tone; casa?: boolean }) {
  const id = useId();
  const brand = useBrand()?.brand;
  const image = brand?.logo ?? brand?.icon;
  if (image && !casa) return <img draggable={false} className="company-brand-image" src={brandImage(image)} width={size} height={size} alt="" />;
  const t = TONES[tone];
  return (
    <svg width={size} height={size} viewBox="362 178 556 498" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "ribbon"} x1="13%" y1="94%" x2="75%" y2="0%">
          <stop stopColor={t.ribbon[0]} />
          <stop offset=".27" stopColor={t.ribbon[1]} />
          <stop offset=".69" stopColor={t.ribbon[2]} />
          <stop offset="1" stopColor={t.ribbon[3]} />
        </linearGradient>
        <linearGradient id={id + "return"} x1="12%" y1="8%" x2="83%" y2="84%">
          <stop stopColor={t.ret[0]} />
          <stop offset=".41" stopColor={t.ret[1]} />
          <stop offset=".8" stopColor={t.ret[2]} />
          <stop offset="1" stopColor={t.ret[3]} />
        </linearGradient>
        <linearGradient id={id + "gold"} x1="15%" y1="80%" x2="98%" y2="20%">
          <stop stopColor={t.gold[0]} />
          <stop offset=".8" stopColor={t.gold[1]} />
          <stop offset="1" stopColor={t.gold[2]} />
        </linearGradient>
        <linearGradient id={id + "fold"} x1="90%" y1="20%" x2="10%" y2="67%">
          <stop stopColor={t.fold[0]} />
          <stop offset="1" stopColor={t.fold[1]} />
        </linearGradient>
      </defs>
      <path d="M512 522H642L570 622Q514 690 430 660Z" fill={`url(#${id}gold)`} />
      <path d="M639 522H783L832 620 757 650Q735 650 711 621Z" fill={`url(#${id}fold)`} />
      <path d="M639 318C679 277 753 275 798 343L896 500C931 557 910 612 871 643C831 676 779 689 746 640C773 651 810 615 771 549Z" fill={`url(#${id}return)`} />
      <path d="M430 659C377 637 347 566 381 507L551 231C590 164 688 165 733 234L798 343C762 283 692 271 647 311Q637 320 625 338Z" fill={`url(#${id}ribbon)`} />
    </svg>
  );
}

export function BrandLockup({ markSize = 32, compact = false }: { markSize?: number; compact?: boolean }) {
  const name = useBrand()?.brand?.name;
  return (
    <span className="cc-brand">
      <BrandMark size={markSize} />
      {!compact && (
        <span className="cc-brand-copy">
          <span className="cc-brand-name">
            {name ?? <>Agntia<b>{txt("Pro")}</b></>}
          </span>
          <span className="cc-brand-sub">LAIA</span>
        </span>
      )}
    </span>
  );
}
