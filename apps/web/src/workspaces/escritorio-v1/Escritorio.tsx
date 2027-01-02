// ESCRITORIO_V1 - las aplicaciones como en un móvil: páginas que se deslizan, carpetas, buscador y orden propio.
// La barra de abajo de la aplicación hace de barra fija. Todo se puede hacer también con teclado.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Touch } from "react";
import { txt, local } from "../../i18n";
import { createPortal } from "react-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Search, Sparkles, X } from "lucide-react";
import { MODULOS, type ModuloId } from "@agente/domain/fichas";
import { listAvisos, type Aviso } from "../../api/fichas";
import { captureSession } from "../../api/client";
import { useAppBridge } from "../../lib/app-bridge";
import { useTalkTo } from "../../hooks/useTalkTo";
import { useSheet } from "../agenda-v1/useSheet";
import { Hoja, Pantalla } from "../piel-v1/Piel";
import { useHueco } from "../../lib/pulgar-sitio";
import { Mazo } from "../bloques-v1/Mazo";
import { APP, CARPETA, encuentra, lista, mueve, ordena, reparte, type App, type Carpeta } from "./catalogo";
import { Icono } from "./Icono";
import "./escritorio.css";

const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastPage = 0;
const read = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sin sitio: dura lo que la visita */ } };

/** La aplicación crece desde su icono hasta llenar la pantalla. */
function crece(from: Element, open: () => void) {
  const icon = from.querySelector(".ed-icon") ?? from, r = icon.getBoundingClientRect();
  if (quiet() || !r.width || !("animate" in icon)) { open(); return; }
  const sheet = document.createElement("div"), copy = icon.cloneNode(true) as HTMLElement; sheet.className = "ed-grow pz-root"; sheet.setAttribute("aria-hidden", "true");
  sheet.append(copy); document.body.append(sheet);
  const start = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${r.width * .24}px)`, ease = "cubic-bezier(.3,.9,.25,1)";
  Object.assign(copy.style, { position: "absolute", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  copy.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(2.4)` }], { duration: 300, easing: ease, fill: "forwards" });
  let done = false; const go = () => { if (done) return; done = true; open(); const out = sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 60, fill: "forwards" }); out.onfinish = () => sheet.remove(); setTimeout(() => sheet.remove(), 700); };
  sheet.animate([{ clipPath: start }, { clipPath: "inset(0 0 0 0 round 0px)" }], { duration: 340, easing: ease, fill: "forwards" }).onfinish = go; setTimeout(go, 600);
}

export default function Escritorio() {
  const bridge = useAppBridge(), [session] = useState(captureSession), scope = session.session?.tenantId ?? "", key = `agntia:escritorio:v1:${scope}`, recentKey = `agntia:escritorio-recientes:v1:${scope}`;
  const [pages, setPages] = useState(() => ordena(read(key))), [recent, setRecent] = useState<string[]>(() => { const r = read(recentKey); return Array.isArray(r) ? r.filter((x): x is string => typeof x === "string" && APP.has(x)).slice(0, 4) : []; });
  const [page, setPage] = useState(lastPage), [edit, setEdit] = useState(false), [open, setOpen] = useState<{ folder: Carpeta; at: DOMRect } | null>(null), [searching, setSearching] = useState(false), [missing, setMissing] = useState<App | null>(null);
  // En el móvil, tirar hacia abajo baja la pantalla: buscar tiene su botón.
  const abajo = Boolean(useHueco("pide"));
  const rail = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), hold = useRef(0), ghost = useRef<HTMLDivElement>(null), held = useRef<{ id: string; pointer: number; x: number; y: number; moving: boolean } | null>(null), skip = useRef(false), order = useRef(pages), turn = useRef(0), editing = useRef(false), at = useRef(page);
  const [lifted, setLifted] = useState<string | null>(null), boxes = useRef(new Map<string, DOMRect>());
  order.current = pages; editing.current = edit; at.current = page;
  const total = pages.length + (edit ? 1 : 0);

  const scrollTo = useCallback((n: number, smooth = true) => { const el = rail.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: smooth && !quiet() ? "smooth" : "auto" }); }, []);
  useLayoutEffect(() => { scrollTo(lastPage, false); }, [scrollTo]);
  const onScroll = () => { const el = rail.current; if (!el || !el.clientWidth) return; const x = el.scrollLeft / el.clientWidth; root.current?.style.setProperty("--ed-x", String(x)); const n = Math.round(x); if (n !== at.current) { setPage(n); lastPage = Math.min(n, order.current.length - 1); } };

  // Los iconos se deslizan a su sitio nuevo en vez de saltar.
  useLayoutEffect(() => {
    const now = new Map<string, DOMRect>(), shift = rail.current?.scrollLeft ?? 0;
    root.current?.querySelectorAll<HTMLElement>("[data-app]").forEach((el) => {
      const r = el.getBoundingClientRect(), id = el.dataset.app!, box = new DOMRect(r.x + shift, r.y, r.width, r.height), old = boxes.current.get(id); now.set(id, box);
      if (edit && old && id !== lifted && !quiet() && (Math.abs(old.x - box.x) > 2 || Math.abs(old.y - box.y) > 2)) el.animate([{ transform: `translate(${old.x - box.x}px, ${old.y - box.y}px)` }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.9,.3,1)" });
    });
    boxes.current = now;
  }, [pages, edit, lifted]);

  const launch = (app: App, el: Element) => {
    if ("falta" in app.abre) { setMissing(app); return; }
    const next = [app.id, ...recent.filter((x) => x !== app.id)].slice(0, 4), to = app.abre; setRecent(next); write(recentKey, next);
    crece(el, () => { if (!session.isCurrent()) return; if ("va" in to) bridge?.go(to.va); else if (to.capa === "empresa") bridge?.openCompany(); else bridge?.open(to.capa); });
  };
  const stopEdit = useCallback(() => { setEdit(false); setPages((p) => { const next = reparte(p); write(key, next); return next; }); requestAnimationFrame(() => { const el = rail.current; if (el) scrollTo(Math.min(at.current, order.current.length - 1)); }); }, [key, scrollTo]);
  useEffect(() => { if (!edit) return; const esc = (e: KeyboardEvent) => { if (e.key === "Escape") stopEdit(); }; document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc); }, [edit, stopEdit]);
  useEffect(() => () => { clearTimeout(hold.current); clearTimeout(turn.current); }, []);
  // Mientras se arrastra un icono, la página no se desliza con el dedo. Va en el propio icono: al cambiar de página
  // se dibuja otro, pero el dedo sigue atado al primero.
  const [still] = useState(() => (e: TouchEvent) => { if (held.current && editing.current && e.cancelable) e.preventDefault(); });

  const place = (x: number, y: number) => { const g = ghost.current; if (g) g.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1.12)`; };
  const lift = (id: string) => { const h = held.current; if (h) { h.moving = true; try { root.current?.setPointerCapture(h.pointer); } catch { /* ya se había soltado */ } } setLifted(id); };
  const down = (e: Touch<HTMLElement>, id: string) => {
    if (e.button !== 0 || !e.isPrimary) return;
    skip.current = false; held.current = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, moving: false }; e.currentTarget.addEventListener("touchmove", still, { passive: false });
    if (edit) return;
    clearTimeout(hold.current); hold.current = window.setTimeout(() => { if (!held.current) return; skip.current = true; editing.current = true; navigator.vibrate?.(12); setEdit(true); lift(id); const { x, y } = held.current; requestAnimationFrame(() => place(x, y)); }, 480);
  };
  const move = (e: Touch<HTMLElement>) => {
    const h = held.current; if (!h || h.pointer !== e.pointerId) return;
    const far = Math.hypot(e.clientX - h.x, e.clientY - h.y);
    if (!editing.current) { if (far > 9) { clearTimeout(hold.current); held.current = null; } return; }
    if (!h.moving) { if (far < 6) return; skip.current = true; lift(h.id); }
    h.x = e.clientX; h.y = e.clientY; requestAnimationFrame(() => place(h.x, h.y));
    const el = rail.current; if (!el) return;
    const box = el.getBoundingClientRect(), side = e.clientX < box.left + 26 ? -1 : e.clientX > box.right - 26 ? 1 : 0;
    if (!side) { clearTimeout(turn.current); turn.current = 0; }
    else if (!turn.current) turn.current = window.setTimeout(() => { turn.current = 0; const n = at.current + side; if (held.current && n >= 0 && n <= order.current.length) scrollTo(n); }, 550);
    if (side) return;
    const under = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-app], [data-page]")).find((x) => x && x.dataset.app !== h.id), to = Number(under?.closest<HTMLElement>("[data-page]")?.dataset.page);
    if (!under || !Number.isInteger(to)) return;
    const target = under.dataset.app ?? null; if (!target && order.current[to]?.includes(h.id)) return;
    const next = mueve(order.current, h.id, to, target); if (JSON.stringify(next) !== JSON.stringify(order.current)) { order.current = next; setPages(next); }
  };
  const up = () => { clearTimeout(hold.current); clearTimeout(turn.current); turn.current = 0; const h = held.current; held.current = null; if (h?.moving) { setLifted(null); write(key, reparte(order.current)); } };
  /** Con teclado, en modo ordenar, las flechas mueven el icono. */
  const keys = (e: React.KeyboardEvent, id: string, p: number) => {
    if (!edit) return; const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key]; if (!step) return; e.preventDefault();
    const row = pages[p]!, i = row.indexOf(id), to = row[Math.max(0, Math.min(row.length - 1, i + step))]!, next = mueve(pages, id, p, to); setPages(next); write(key, reparte(next)); const el = e.currentTarget as HTMLElement; requestAnimationFrame(() => el.focus());
  };

  const tile = (id: string, p: number) => {
    const app = APP.get(id), folder = CARPETA.get(id), name = app?.nombre ?? folder?.nombre ?? "";
    return <button key={id} type="button" className="ed-app" data-app={id} data-lifted={lifted === id || undefined} data-off={app && !lista(app) || undefined} aria-label={edit ? txt("{nombre}. Usa las flechas para moverla", { nombre: name }) : folder ? txt("Carpeta {nombre}", { nombre: name }) : name}
      onPointerDown={(e) => down(e, id)} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => keys(e, id, p)}
      onClick={(e) => { if (skip.current) { skip.current = false; return; } if (edit) return; if (app) launch(app, e.currentTarget); else if (folder) setOpen({ folder, at: e.currentTarget.querySelector(".ed-icon")!.getBoundingClientRect() }); }}>
      {app ? <Icono app={app} /> : <span className="ed-icon ed-folder" aria-hidden="true">{folder!.dentro.slice(0, 4).map((x) => <Icono key={x} app={APP.get(x)!} mini />)}</span>}
      <span className="ed-name">{name}</span>
    </button>;
  };
  const up2 = useRef<number | null>(null);
  return (
    <Pantalla className="ed-root">
      <div ref={root} className="ed-stage" data-edit={edit || undefined} data-behind={open || searching ? "" : undefined} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onTouchStart={(e) => { up2.current = abajo || edit || e.touches.length !== 1 || (e.target as Element).closest("[data-page]")?.scrollTop ? null : e.touches[0]!.clientY; }} onTouchEnd={(e) => { const y = up2.current; up2.current = null; if (y !== null && !skip.current && e.changedTouches[0]!.clientY - y > 90) setSearching(true); }}>
        <h1 className="ed-title">{txt("Aplicaciones")}</h1>
        <div className="ed-rail" ref={rail} onScroll={onScroll}>
          {[...pages, ...(edit ? [[]] : [])].map((ids, p) => <section key={p} className="ed-page" data-page={p} aria-label={txt("Página {pagina} de {total}", { pagina: p + 1, total })} style={{ "--ed-i": p } as CSSProperties} onClick={(e) => { if (edit && e.target === e.currentTarget) stopEdit(); }}>
            {p === 0 && <Hoy onGo={(m, el) => crece(el, () => bridge?.go(m))} />}
            {ids.map((id) => tile(id, p))}
            {!ids.length && <p className="ed-hint">{txt("Arrastra aquí para hacer una página nueva")}</p>}
          </section>)}
        </div>
        <div className="ed-foot">
          {edit && <div className="ed-bar"><span>{txt("Arrastra para ordenar")}</span><button type="button" className="pz-second" onClick={() => { const next = ordena(null); setPages(next); write(key, next); }}>{txt("Como al principio")}</button><button type="button" className="pz-main" onClick={stopEdit}>{txt("Listo")}</button></div>}
          <button type="button" className="ed-turn" aria-label={txt("Página anterior")} disabled={page === 0} onClick={() => scrollTo(page - 1)}><ChevronLeft size={20} /></button>
          <button type="button" className="ed-find" hidden={edit} onClick={() => setSearching(true)}><Search size={15} aria-hidden="true" />{txt("Buscar")}</button>
          <span className="ed-dots" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} data-on={i === page || undefined} />)}</span>
          <button type="button" className="ed-turn" aria-label={txt("Página siguiente")} disabled={page >= total - 1} onClick={() => scrollTo(page + 1)}><ChevronRight size={20} /></button>
        </div>
      </div>
      {lifted && createPortal(<div ref={ghost} className="ed-ghost pz-root" aria-hidden="true">{APP.has(lifted) ? <Icono app={APP.get(lifted)!} /> : <span className="ed-icon ed-folder">{CARPETA.get(lifted)?.dentro.slice(0, 4).map((x) => <Icono key={x} app={APP.get(x)!} mini />)}</span>}</div>, document.body)}
      {open && <Dentro folder={open.folder} at={open.at} onClose={() => setOpen(null)} onOpen={(app, el) => { if (!lista(app)) { setOpen(null); setMissing(app); } else { launch(app, el); setOpen(null); } }} />}
      {searching && <Buscar recent={recent} onClose={() => setSearching(false)} onOpen={(app, el) => { launch(app, el); setSearching(false); }} />}
      {missing && <Hoja title={missing.nombre} onClose={() => setMissing(null)}><div className="ed-missing"><Icono app={missing} /><p className="pz-quiet">{txt("Todavía no funciona.")}{" "}{"falta" in missing.abre ? missing.abre.falta : ""}</p></div></Hoja>}
    </Pantalla>
  );
}

/** Solo datos de verdad: la fecha y lo que piden las fichas de la empresa. */
function Hoy({ onGo }: { onGo: (m: ModuloId, el: Element) => void }) {
  const [now] = useState(() => new Date()), [say, setSay] = useState<{ hay: number; items: Aviso[] } | null>(null);
  useEffect(() => { const c = new AbortController(); listAvisos(c.signal).then((r) => { if (!c.signal.aborted) setSay(r); }, () => undefined); return () => c.abort(); }, []);
  const movil = Boolean(useHueco("pide"));
  if (movil && say?.items.length) return <div className="ed-mazo"><Mazo nombre="fichas" titulo={now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase())} cartas={say.items.map((x) => { const app = [...APP.values()].find((a) => "va" in a.abre && a.abre.va === x.modulo); return { id: x.id, titulo: x.nombre, texto: x.aviso, cuando: MODULOS[x.modulo].nombre, ...(app ? { icono: app.dibujo } : {}), hacer: { texto: `Abrir ${MODULOS[x.modulo].nombre}`, abre: () => onGo(x.modulo, document.querySelector(".ed-mazo") ?? document.body) } }; })} /></div>;
  return (
    <div className="ed-today">
      <div><small>{now.toLocaleDateString(local(), { weekday: "long" })}</small><b>{now.getDate()}</b><small>{now.toLocaleDateString(local(), { month: "long" })}</small></div>
      <div>{say?.items.length ? <>{say.items.slice(0, 2).map((x) => <button key={x.id} type="button" onClick={(e) => onGo(x.modulo, e.currentTarget)}><span><b>{x.nombre}</b><small>{x.aviso} · {MODULOS[x.modulo].nombre}</small></span><ArrowRight size={17} aria-hidden="true" /></button>)}{say.hay > 2 && <small>{txt("y")}{" "}{say.hay - 2} {" "}{txt("más")}</small>}</> : say ? <p>{txt("Nada urgente en tu empresa.")}</p> : null}</div>
    </div>
  );
}
function Dentro({ folder, at, onClose, onOpen }: { folder: Carpeta; at: DOMRect; onClose: () => void; onOpen: (app: App, el: Element) => void }) {
  const panel = useRef<HTMLDivElement>(null); useSheet(panel, onClose);
  useLayoutEffect(() => { const el = panel.current; if (!el || quiet()) return; const r = el.getBoundingClientRect(); el.animate([{ transform: `translate(${at.x + at.width / 2 - r.x - r.width / 2}px, ${at.y + at.height / 2 - r.y - r.height / 2}px) scale(${at.width / r.width}, ${at.height / r.height})`, opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.25,1.1,.35,1)" }); }, [at]);
  return createPortal(<div className="ed-over pz-root" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="ed-panel" ref={panel} role="dialog" aria-modal="true" aria-label={txt("Carpeta {nombre}", { nombre: folder.nombre })} tabIndex={-1}><h2>{folder.nombre}</h2><div className="ed-inside">{folder.dentro.map((id) => { const app = APP.get(id)!; return <button key={id} type="button" className="ed-app" data-off={!lista(app) || undefined} onClick={(e) => onOpen(app, e.currentTarget)}><Icono app={app} /><span className="ed-name">{app.nombre}</span></button>; })}</div></div>
  </div>, document.body);
}
function Buscar({ recent, onClose, onOpen }: { recent: string[]; onClose: () => void; onOpen: (app: App, el: Element) => void }) {
  const [text, setText] = useState(""), panel = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), first = useRef<HTMLButtonElement>(null), talk = useTalkTo("laia"); useSheet(panel, onClose);
  useEffect(() => { input.current?.focus(); }, []);
  const found = encuentra(text), ready = (recent.length ? recent : ["agenda", "clientes", "drive", "tareas"]).map((id) => APP.get(id)!);
  return createPortal(<div className="ed-over ed-search pz-root" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="ed-spot" ref={panel} role="dialog" aria-modal="true" aria-label={txt("Buscar aplicaciones")} tabIndex={-1}>
      <form className="ed-input" onSubmit={(e) => { e.preventDefault(); if (found[0] && first.current) onOpen(found[0], first.current); else if (text.trim() && talk) { onClose(); talk(text.trim()); } }}><Search size={19} aria-hidden="true" /><input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={txt("Buscar")} aria-label={txt("Buscar una aplicación")} autoComplete="off" enterKeyHint="go" maxLength={300} /><button type="button" aria-label={txt("Cerrar")} onClick={onClose}><X size={19} /></button></form>
      {!text.trim() ? <section><h2>{recent.length ? txt("Lo último") : txt("Para empezar")}</h2><div className="ed-inside" data-four>{ready.map((app) => <button key={app.id} type="button" className="ed-app" onClick={(e) => onOpen(app, e.currentTarget)}><Icono app={app} /><span className="ed-name">{app.nombre}</span></button>)}</div></section>
        : <section className="ed-found">{found.slice(0, 7).map((app, i) => <button key={app.id} ref={i ? undefined : first} type="button" onClick={(e) => onOpen(app, e.currentTarget)}><Icono app={app} mini /><span><b>{app.nombre}</b>{!lista(app) && <small>{txt("Todavía no")}</small>}</span></button>)}
          {talk && <button type="button" onClick={() => { onClose(); talk(text.trim()); }}><span className="ed-icon ed-laia" aria-hidden="true"><Sparkles strokeWidth={2} /></span><span><b>{txt("Preguntar a LAIA")}</b><small>«{text.trim()}»</small></span></button>}{!found.length && !talk && <p className="pz-quiet">{txt("No encuentro nada con eso.")}</p>}</section>}
    </div>
  </div>, document.body);
}
