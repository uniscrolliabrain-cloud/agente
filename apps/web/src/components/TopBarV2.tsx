// B1_TOPBAR_V1
import { useEffect, useRef, useState } from "react";
import { Feather, Check, ChevronDown, Menu, Search, Settings, SquarePen } from "lucide-react";
import NotificationsDropdown from "./NotificationsDropdown";
import KnowledgeCamera from "./KnowledgeCamera";
import { txt, txtDato } from "../i18n";

interface Props {
  status: "ok" | "working" | "offline";
  statusLabel: string;
  onNewChat: () => void;
  onOpenPalette: () => void;
  /** Tuerca fija arriba a la derecha. */
  onOpenSettings: () => void;
  /** ELIA_ACOMPANA_V1 - preguntar a Elia desde la pantalla en la que estás. */
  onOpenElia?: () => void;
  /** En móvil «Nuevo chat» solo aparece dentro del chat. */
  inChat: boolean;
  /** Etiqueta corta del espacio activo (tenant). Por defecto, "MI". */
  contextLabel?: string;
  /** TOPBAR_MENU_V1 - en movil abre el drawer de navegacion. */
  onOpenMenu?: () => void;
  /** USER_COMPANIES_V1 - empresas de la sesion real y cambio de empresa. */
  companies?: { tenantId: string; displayName: string }[];
  activeTenantId?: string | null;
  onSwitchCompany?: (tenantId: string) => Promise<void>;
}

export default function TopBarV2({
  status,
  statusLabel,
  onNewChat,
  onOpenPalette,
  onOpenSettings,
  onOpenElia,
  inChat,
  contextLabel = "MI",
  onOpenMenu,
  companies = [],
  activeTenantId = null,
  onSwitchCompany,
}: Props) {
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const canSwitch = Boolean(onSwitchCompany) && companies.length > 1;
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [open]);
  const choose = async (tenantId: string) => {
    if (!onSwitchCompany || tenantId === activeTenantId || switching) return;
    setSwitching(tenantId);
    setSwitchError(null);
    try {
      await onSwitchCompany(tenantId);
    } catch (error) {
      setSwitchError(error instanceof Error ? error.message : txt("No se pudo cambiar de empresa"));
      setSwitching(null);
    }
  };
  const dotColor =
    status === "working" ? "var(--v2-purple)" : status === "ok" ? "var(--v2-green)" : "var(--v2-text-3)";

  return (
    <div className="v2-topbar" data-in-chat={inChat || undefined}>
      <div className="v2-topbar-left">
        {onOpenMenu && (
          <button
            type="button"
            className="v2-topbar-menu"
            onClick={onOpenMenu}
            aria-label={txt("Abrir menú")}
          >
            <Menu size={17} />
          </button>
        )}
        {canSwitch ? (
          <div className="v2-company" ref={box}>
            <button
              type="button"
              className="v2-status-pill v2-company-trigger"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-label={txt("Empresa activa: {empresa}. Cambiar de empresa", { empresa: contextLabel })}
              onClick={() => setOpen((value) => !value)}
            >
              <span style={{ width: 8, height: 8, borderRadius: 999, background: dotColor }} />
              <span className="v2-status-label">{contextLabel}<span className="v2-status-state"> · {txtDato(statusLabel)}</span></span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {open && (
              <div className="v2-company-menu" role="listbox" aria-label={txt("Tus empresas")}>
                {companies.map((company) => (
                  <button
                    key={company.tenantId}
                    type="button"
                    role="option"
                    aria-selected={company.tenantId === activeTenantId}
                    disabled={Boolean(switching)}
                    onClick={() => void choose(company.tenantId)}
                  >
                    <span>{company.displayName}</span>
                    {company.tenantId === activeTenantId && <Check size={14} aria-hidden="true" />}
                    {switching === company.tenantId && <small>{txt("Cambiando…")}</small>}
                  </button>
                ))}
                {switchError && <p role="alert">{switchError}</p>}
              </div>
            )}
          </div>
        ) : (
          <span className="v2-status-pill">
            <span style={{ width: 8, height: 8, borderRadius: 999, background: dotColor }} />
            <span className="v2-status-label">{contextLabel}<span className="v2-status-state"> · {txtDato(statusLabel)}</span></span>
          </span>
        )}
      </div>
      <div className="v2-topbar-right">
        <NotificationsDropdown />
        <button className="v2-search-pill" onClick={onOpenPalette} aria-label={txt("Buscar")}>
          <Search size={14} />
          <span className="v2-topbar-action-label">{txt("Buscar")}</span>
          <span className="v2-search-kbd">⌘K</span>
        </button>
        <button className="v2-btn-new" onClick={onNewChat} aria-label={txt("Nuevo chat")}>
          <SquarePen size={18} aria-hidden="true" />
          <span className="v2-topbar-action-label">{txt("Nuevo chat")}</span>
        </button>
        <KnowledgeCamera />
        {onOpenElia && <button type="button" className="v2-topbar-gear" onClick={onOpenElia} aria-label={txt("Preguntar a Elia")} title={txt("Preguntar a Elia")}><Feather size={19} aria-hidden="true" /></button>}
        <button type="button" className="v2-topbar-gear" onClick={onOpenSettings} aria-label={txt("Ajustes")} title={txt("Ajustes")}>
          <Settings size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}