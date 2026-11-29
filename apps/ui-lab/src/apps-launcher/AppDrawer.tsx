import { useEffect, useMemo, useRef } from "react";
import { ChevronDown, Search, Sparkles, Star, X } from "lucide-react";
import { APPS, CATEGORY_ORDER, type LauncherApp } from "./launcher-catalog";
import { AppIcon } from "./AppIcon";
import { searchLauncher, SEARCH_SUGGESTIONS } from "./launcher-search";

type AppDrawerProps = {
  query: string;
  onQuery: (value: string) => void;
  selectedId: string | null;
  onActivate: (app: LauncherApp, element: HTMLButtonElement) => void;
  onOpenResult: (id: string) => void;
  onClose: () => void;
  onHover: (id: string | null) => void;
  recents: string[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
};

export function AppDrawer({ query, onQuery, selectedId, onActivate, onOpenResult, onClose, onHover, recents, favorites, onToggleFavorite }: AppDrawerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), 260);
    return () => window.clearTimeout(id);
  }, []);

  const filtered = useMemo(() => searchLauncher(query), [query]);
  const groups = query.trim()
    ? (filtered.length ? [{ category: "Resultados", apps: filtered }] : [])
    : CATEGORY_ORDER.map(category => ({ category, apps: filtered.filter(app => app.category === category) }))
      .filter(group => group.apps.length > 0);

  return (
    <section
      className={`alp-drawer${query.trim() ? " alp-drawer--results" : ""}`}
      aria-label="Cajón de aplicaciones"
      onKeyDown={(event) => {
        // El input de búsqueda consume Escape para limpiarse: el cajón lo captura
        // antes para cerrarse, que es la expectativa del usuario.
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <header className="alp-drawer-head">
        <div className="alp-drawer-title">
          <h2>Aplicaciones</h2>
          <p>
            {filtered.length} de {APPS.length}
            {query ? ` · «${query}»` : " · todo lo que hace tu empresa"}
          </p>
        </div>
        <div className="alp-search">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Busca por app o por lo que quieres hacer"
            aria-label="Buscar una aplicación"
            autoComplete="off"
            onKeyDown={event => {
              const first = filtered[0];
              if (event.key === "Enter" && query.trim() && first) {
                event.preventDefault();
                onOpenResult(first.id);
              }
            }}
          />
          {query ? (
            <button type="button" className="alp-search-clear" onClick={() => onQuery("")} aria-label="Borrar búsqueda">
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <button type="button" className="alp-drawer-close" onClick={onClose} aria-label="Cerrar cajón">
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </header>

      {!query.trim() && <div className="alp-search-suggestions" aria-label="Sugerencias de búsqueda">
        <Sparkles size={16} aria-hidden="true" />
        {SEARCH_SUGGESTIONS.map(intent => <button type="button" key={intent} onClick={() => { onQuery(intent); inputRef.current?.focus(); }}>{intent}</button>)}
      </div>}
      <div className="alp-drawer-scroll" aria-live="polite">
        {groups.length === 0 ? (
          <div className="alp-drawer-empty">
            <p>No hay aplicaciones con «{query}».</p>
            <button type="button" onClick={() => onQuery("")}>Ver las 35 aplicaciones</button>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.category} className="alp-drawer-group" aria-label={group.category}>
              <h3>{group.category}</h3>
              <div className="alp-drawer-grid">
                {group.apps.map((app) => (
                  <div key={app.id} className="alp-drawer-entry">
                  <AppIcon
                    app={app}
                    variant="drawer"
                    selected={selectedId === app.id}
                    badge={recents.includes(app.id) ? "Reciente" : undefined}
                    onActivate={onActivate}
                    onHoverChange={onHover}
                  />
                  <button className="alp-drawer-pin" type="button" aria-pressed={favorites.includes(app.id)}
                    aria-label={`${favorites.includes(app.id) ? "Quitar del escritorio" : "Fijar al escritorio"}: ${app.name}`}
                    onClick={() => onToggleFavorite(app.id)}>
                    <Star size={14} fill={favorites.includes(app.id) ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </section>
  );
}
