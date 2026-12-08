import { useId } from "react";

// BRAND_MARK_V2 - emblema de cinta en degradado (morado -> dorado), el mismo
// de Agntia Code. Sustituye al chevron negro: una sola marca en toda la app.
export function BrandMark({ size = 28 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="362 178 556 498" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "ribbon"} x1="13%" y1="94%" x2="75%" y2="0%">
          <stop stopColor="#7023bd" />
          <stop offset=".27" stopColor="#8939e4" />
          <stop offset=".69" stopColor="#6727b9" />
          <stop offset="1" stopColor="#4a186e" />
        </linearGradient>
        <linearGradient id={id + "return"} x1="12%" y1="8%" x2="83%" y2="84%">
          <stop stopColor="#4a2068" />
          <stop offset=".41" stopColor="#8c5a91" />
          <stop offset=".8" stopColor="#d2a27e" />
          <stop offset="1" stopColor="#f9ce8b" />
        </linearGradient>
        <linearGradient id={id + "gold"} x1="15%" y1="80%" x2="98%" y2="20%">
          <stop stopColor="#d8a381" />
          <stop offset=".8" stopColor="#ffdc97" />
          <stop offset="1" stopColor="#f9d99d" />
        </linearGradient>
        <linearGradient id={id + "fold"} x1="90%" y1="20%" x2="10%" y2="67%">
          <stop stopColor="#41135f" />
          <stop offset="1" stopColor="#65288c" />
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
  return (
    <span className="cc-brand">
      <BrandMark size={markSize} />
      {!compact && (
        <span className="cc-brand-copy">
          <span className="cc-brand-name">
            Agntia<b>Pro</b>
          </span>
          <span className="cc-brand-sub">LAIA</span>
        </span>
      )}
    </span>
  );
}
