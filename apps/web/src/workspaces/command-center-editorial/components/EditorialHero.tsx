// Cabecera editorial: identidad de la empresa, rol, alta de personas/agentes y
// actualización. Los permisos vienen resueltos en `canManageMembers` (servidor),
// igual que en la vista original; aquí no se decide ningún permiso nuevo.
import InkTitle from "../../../components/InkTitle";
import { txt } from "../../../i18n";
import { Bot, RefreshCw, UserPlus } from "lucide-react";
import { BrandLockup } from "../../../components/BrandMark";
import type { CompanyRole } from "../../../api/company";
import { ROLE_LABEL, todayLabel } from "../../../components/command-center/labels";

interface Props {
  tenantName: string;
  role: CompanyRole | null;
  canManageMembers: boolean;
  updatedAt: string | null;
  updatedLabel: string;
  refreshing: boolean;
  onRefresh: () => void;
  onAddAgent: () => void;
  onAddPerson: () => void;
}

export function EditorialHero({
  tenantName,
  role,
  canManageMembers,
  updatedAt,
  updatedLabel,
  refreshing,
  onRefresh,
  onAddAgent,
  onAddPerson,
}: Props) {
  return (
    <header className="cce-hero">
      <div className="cce-hero-top">
        <div className="cce-hero-identity">
          <BrandLockup markSize={30} />
          <div className="cce-chips">
            <span className="cce-chip" title={txt("Empresa · {empresa}", { empresa: tenantName })}>
              {txt("Empresa ·")}{" "}{tenantName}
            </span>
            <span className="cce-chip cce-chip--active" aria-current="page">{txt("Centro de mando")}</span>
            {role && <span className="cce-chip">{ROLE_LABEL[role]}</span>}
          </div>
        </div>

        <div className="cce-hero-actions">
          {canManageMembers && (
            <>
              <button type="button" className="cce-btn" onClick={onAddAgent}>
                <Bot size={15} aria-hidden="true" /> {" "}{txt("Añadir agente")}</button>
              <button type="button" className="cce-btn cce-btn--primary" onClick={onAddPerson}>
                <UserPlus size={15} aria-hidden="true" /> {" "}{txt("Añadir persona")}</button>
            </>
          )}
          <button
            type="button"
            className="cce-icon-btn"
            onClick={() => { if (!refreshing) onRefresh(); }}
            aria-label={refreshing ? txt("Actualizando") : txt("Actualizar")}
            aria-disabled={refreshing}
            title={refreshing ? txt("Actualizando") : txt("Actualizar")}
          >
            <RefreshCw size={16} className={refreshing ? "cce-spin" : undefined} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="cce-hero-title">
        <h1 className="cce-greeting"><InkTitle>{txt("Buenos días")}</InkTitle></h1>
        <p className="cce-hero-context">
          {txt("Esto necesita tu atención")}{" "}<span className="cce-dot">·</span> {todayLabel()}
          {updatedAt ? (
            <>
              <span className="cce-dot">·</span>
              <span className="cce-updated-label">
                {txt("Actualizado")}{" "}{updatedLabel === "ahora" ? txt("ahora") : txt("hace {tiempo}", { tiempo: updatedLabel })}
              </span>
            </>
          ) : null}
        </p>
      </div>
    </header>
  );
}
