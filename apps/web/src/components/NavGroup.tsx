// MENU_GRUPOS_V1 - «Mi espacio» y «Mi empresa» en el menú: se pliegan tocando su nombre y sus entradas se reordenan como las demás.
import { Fragment, useState, type MouseEvent } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import type { AppView } from "./SidebarV2";
import { OrderAnnounce, OrderGhost } from "../ux/OrderGhost";
import { useOrderedList } from "../ux/useOrderedList";
import { foldedGroups, foldGroup } from "../lib/nav-groups";

interface Props {
  id: string;
  title: string;
  items: readonly { id: AppView; label: string; icon: LucideIcon }[];
  activeView: AppView;
  /** Barra estrecha de solo iconos: ahí no hay título que tocar, así que se ve todo. */
  rail: boolean;
  onOpen(id: AppView): void;
  onPin(label: string, el: HTMLElement): void;
  showTip(label: string): (event: MouseEvent<HTMLElement>) => void;
  hideTip(): void;
}

export default function NavGroup({ id, title, items, activeView, rail, onOpen, onPin, showTip, hideTip }: Props) {
  const [folded, setFolded] = useState(() => foldedGroups().includes(id));
  const order = useOrderedList({ ids: items.map((item) => item.id), storageKey: `agntia_sidebar_order_v1:${id}` });
  const open = rail || !folded, drag = order.drag;
  const slot = drag && <span className="v2-nav-slot" style={{ height: drag.height }} aria-hidden="true" />;
  return (
    <div className="v2-nav-fixed" role="group" aria-label={title}>
      {!rail && (
        <button type="button" className="v2-nav-group" aria-expanded={open} onClick={() => { foldGroup(id, open); setFolded(open); }}>
          <span>{title}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
      {open && order.sortList(items).map(({ id: view, label, icon: Icon }) => {
        const row = order.bindRow(view, label);
        return (
          <Fragment key={view}>
            {order.dropBefore === view && slot}
            <button
              type="button"
              data-nav-id={view}
              className={`v2-nav-item ${activeView === view ? "active" : ""}`}
              aria-current={activeView === view ? "page" : undefined}
              {...row}
              onClick={(event) => { if (order.onRowClick(view)) return; if (rail) onPin(label, event.currentTarget); else onOpen(view); }}
              onDoubleClick={() => { if (rail) onOpen(view); }}
              onKeyDown={(event) => {
                if (rail && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onOpen(view); }
                else row.onKeyDown(event);
              }}
              onMouseEnter={showTip(label)}
              onMouseLeave={hideTip}
              aria-label={rail ? label : undefined}
            >
              <span className="v2-nav-main">
                <Icon className="v2-nav-icon" />
                {!rail && <span className="v2-nav-label">{label}</span>}
              </span>
            </button>
          </Fragment>
        );
      })}
      {order.dropAtEnd && slot}
      <OrderGhost drag={drag} />
      <OrderAnnounce text={order.announce} />
    </div>
  );
}
