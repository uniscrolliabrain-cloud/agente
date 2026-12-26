import { Circle, Square, Triangle } from "lucide-react";
import type { ReactNode } from "react";

function NavigationButton({ label, onActivate, children }: { label: string; onActivate: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} onClick={onActivate} onTouchEnd={event => {
    // El navegador puede omitir el click de compatibilidad justo tras un drag.
    // Consumimos touchend y anulamos ese click para ejecutar una sola acción.
    event.preventDefault();
    onActivate();
  }}>{children}<span>{label}</span></button>;
}

export function SystemNavigation({ onBack, onHome, onRecents }: {
  onBack: () => void;
  onHome: () => void;
  onRecents: () => void;
}) {
  return (
    <nav className="alp-system-nav" aria-label="Navegación del sistema">
      <NavigationButton label="Atrás" onActivate={onBack}><Triangle size={17} className="alp-back-symbol" aria-hidden="true" /></NavigationButton>
      <NavigationButton label="Inicio" onActivate={onHome}><Circle size={19} aria-hidden="true" /></NavigationButton>
      <NavigationButton label="Recientes" onActivate={onRecents}><Square size={17} aria-hidden="true" /></NavigationButton>
    </nav>
  );
}
