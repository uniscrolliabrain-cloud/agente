// Agntia Render: los proyectos 3D, quién puede tocarlos y las piezas que hace Blender, guardadas en el Drive de su dueño.
//
// AGNTIA_RENDER_V1 - una persona entra si dirige la empresa o si quien dirige le abre la puerta. Un agente solo llega
// a los proyectos de la persona con la que habla y con el nivel que ella le haya dado. Aprobar una pieza y cambiar
// permisos es siempre de una persona.
import { createHash, randomUUID } from "node:crypto";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import type { Drive } from "../espacio/drive.ts";
import type { QuienEs } from "../fichas.ts";
import { backgroundFailure } from "../log.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import { PROFESSIONALS, type Professional } from "../engine/agents/personas/professional-brief.ts";
import { agentName } from "../mail/types.ts";
import { aplica, esquemaEscena, NoCabe, VACIA, type Cambio3D, type Encargo3D, type Escena3D, type Ficha3D, type Nivel, type Permisos3D, type Pieza, type Portada3D, type Proyecto3D, type Vista3D } from "../../../../packages/domain/src/render.ts";
import type { Motor, Trabajo } from "./motor.ts";

const CAJA = "render", PROYECTOS = "render-proyectos", ANTES = "render-versiones", AGENTES = "render-agentes", PERSONAS = "render-personas";
const MAX_PROYECTOS = 200, MAX_PIEZAS = 40, GUARDA = 40, VIVAS = new Set(["haciendo", "guardando"]);
const ARCHIVOS = { glb: "scene.glb", blend: "scene.blend", foto: "preview.png" } as const;
/** Quien pide algo. Con `agente`, lo hace un agente en nombre de esa persona. */
export interface Quien { owner: string; tenantId: string; nombre: string; dirige: boolean; agente?: Professional }
export interface RenderDeps {
  db: Store | TenantScopedStore; drive: Drive; motor: Motor; quienEs: () => QuienEs; personas: (tenantId: string) => Promise<{ id: string; nombre: string }[]>;
  avisa: (owner: string, titulo: string, texto: string, clave: string) => Promise<unknown>; /** Cada cuánto se mira cómo va una pieza. */ cadaMs?: number;
}

export class Render {
  private readonly siguiendo = new Set<string>(); private readonly turnos = new Map<string, Promise<unknown>>();
  constructor(readonly deps: RenderDeps) {}
  private get db() { return this.deps.db; }
  private turno<T>(clave: string, f: () => Promise<T>): Promise<T> { const r = (this.turnos.get(clave) ?? Promise.resolve()).then(f, f), fin = r.catch(() => undefined).then(() => { if (this.turnos.get(clave) === fin) this.turnos.delete(clave); }); this.turnos.set(clave, fin); return r; }

  // ---------------------------------------------------------------- permisos
  private async niveles(owner: string) { return (await this.db.get<{ id: string; niveles: Partial<Record<Professional, Nivel>> }>(CAJA, AGENTES, owner))?.niveles ?? {}; }
  private async abiertas() { return (await this.db.get<{ id: string; ids: string[] }>(CAJA, PERSONAS, "lista"))?.ids ?? []; }
  async entra(q: Pick<Quien, "owner" | "dirige">) { return q.dirige || (await this.abiertas()).includes(q.owner); }
  async nivel(owner: string, agente: Professional): Promise<Nivel> { return (await this.niveles(owner))[agente] ?? "nada"; }
  async exige(q: Quien, que: "ver" | "crear") {
    if (!await this.entra(q)) throw new AppError("Quien dirige la empresa tiene que darte paso a Agntia Render.", 403);
    if (!q.agente) return;
    const n = await this.nivel(q.owner, q.agente);
    if (n === "nada" || (que === "crear" && n !== "crear")) throw new AppError(`${agentName(q.agente)} no tiene permiso para ${que === "ver" ? "ver" : "crear"} 3D. Dáselo tú en Agntia Render › Permisos.`, 403);
  }
  private soloPersona(q: Quien) { if (q.agente) throw new AppError("Eso solo puede hacerlo la persona, en Agntia Render.", 403); }
  async permisos(q: Quien): Promise<Permisos3D> {
    this.soloPersona(q); await this.exige(q, "ver"); const n = await this.niveles(q.owner), si = await this.abiertas();
    return { dirige: q.dirige, agentes: PROFESSIONALS.map((id) => ({ id, nombre: agentName(id), nivel: n[id] ?? "nada" })), personas: q.dirige ? (await this.deps.personas(q.tenantId)).map((p) => ({ ...p, entra: p.id === q.owner || si.includes(p.id), ...(p.id === q.owner ? { siempre: true } : {}) })) : [] };
  }
  async ponAgente(q: Quien, agente: Professional, nivel: Nivel) { this.soloPersona(q); await this.exige(q, "ver"); await this.turno("permisos", async () => this.db.put(CAJA, AGENTES, { id: q.owner, niveles: { ...await this.niveles(q.owner), [agente]: nivel } })); return this.permisos(q); }
  async ponPersona(q: Quien, id: string, entra: boolean) {
    this.soloPersona(q); if (!q.dirige) throw new AppError("Solo quien dirige la empresa puede abrir la puerta.", 403);
    if (!(await this.deps.personas(q.tenantId)).some((p) => p.id === id)) throw new AppError("Esa persona no está en tu empresa.", 404);
    await this.turno("permisos", async () => { const si = new Set(await this.abiertas()); if (entra) si.add(id); else si.delete(id); await this.db.put(CAJA, PERSONAS, { id: "lista", ids: [...si] }); });
    return this.permisos(q);
  }

  // ---------------------------------------------------------------- proyectos
  private ve(q: Quien, p: Proyecto3D) { return p.dueno === q.owner || (p.empresa && !q.agente); }
  private async abre(q: Quien, id: string, que: "ver" | "crear" | "mio" = "ver"): Promise<Proyecto3D> {
    await this.exige(q, que === "ver" ? "ver" : "crear"); const p = await this.db.get<Proyecto3D>(CAJA, PROYECTOS, id);
    if (!p || !this.ve(q, p) || (que === "mio" && p.dueno !== q.owner)) throw new AppError("Ese proyecto no está.", 404); return p;
  }
  private async mios(q: Quien) { return (await this.db.list<Proyecto3D>(CAJA, PROYECTOS, { limit: 2000 })).filter((p) => this.ve(q, p)).sort((a, b) => b.cambiado.localeCompare(a.cambiado)); }
  private foto(p: Proyecto3D) { return p.piezas.findLast((x) => x.drive)?.id; }
  async portada(q: Quien): Promise<Portada3D> {
    await this.exige(q, "ver"); const [todos, sabe] = await Promise.all([this.mios(q), this.deps.motor.sabe()]);
    return { motor: sabe !== null, dirige: q.dirige, destinos: sabe?.destinos ?? [], palabras: sabe?.palabras ?? false, foto: sabe?.foto ?? false, proyectos: todos.map((p) => { const foto = this.foto(p); return { id: p.id, nombre: p.nombre, cambiado: p.cambiado, empresa: p.empresa, mio: p.dueno === q.owner, objetos: p.escena.objetos.length, ...(foto ? { foto } : {}) }; }) };
  }
  private vista(q: Quien, { dueno, carpeta, pila, ...p }: Proyecto3D): Vista3D { void carpeta; return { ...p, mio: dueno === q.owner, atras: pila.length > 0 }; }
  async lee(q: Quien, id: string): Promise<Vista3D> { const p = await this.abre(q, id); for (const x of p.piezas) if (VIVAS.has(x.estado)) this.sigue(q.tenantId, p.dueno, p.id, x.id); return this.vista(q, p); }
  async nuevo(q: Quien, nombre: string): Promise<Vista3D> {
    await this.exige(q, "crear"); if ((await this.mios(q)).filter((p) => p.dueno === q.owner).length >= MAX_PROYECTOS) throw new AppError("Tienes demasiados proyectos 3D. Borra alguno.", 409);
    const at = new Date().toISOString(), p: Proyecto3D = { id: randomUUID(), nombre, dueno: q.owner, empresa: false, version: 1, creado: at, cambiado: at, por: this.firma(q), escena: VACIA, piezas: [], pila: [] };
    await this.db.put(CAJA, PROYECTOS, p); return this.vista(q, p);
  }
  private firma(q: Quien) { return q.agente ? agentName(q.agente) : q.nombre; }
  private async cambia(id: string, haz: (p: Proyecto3D) => Partial<Proyecto3D>): Promise<Proyecto3D> {
    return this.turno(id, async () => { const p = await this.db.get<Proyecto3D>(CAJA, PROYECTOS, id); if (!p) throw new AppError("Ese proyecto no está.", 404); return this.db.put(CAJA, PROYECTOS, { ...p, ...haz(p) }); });
  }
  private async ponEscena(q: Quien, id: string, version: number | undefined, haz: (e: Escena3D) => Escena3D) {
    await this.abre(q, id, "crear");
    return this.turno(id, async () => {
      const p = await this.abre(q, id, "crear"); if (version !== undefined && version !== p.version) throw new AppError("Alguien la ha cambiado mientras tanto. Vuelve a mirarla.", 409);
      let escena: Escena3D; try { escena = haz(p.escena); } catch (e) { if (e instanceof NoCabe) throw new AppError(e.message, 422); throw e; }
      // Lo de antes se guarda primero: siempre se puede volver.
      await this.db.put(CAJA, ANTES, { id: `${id}:${p.version}`, escena: p.escena }); const pila = [...p.pila, p.version]; while (pila.length > GUARDA) await this.db.remove(CAJA, ANTES, `${id}:${pila.shift()!}`);
      return this.vista(q, await this.db.put(CAJA, PROYECTOS, { ...p, escena, pila, version: p.version + 1, cambiado: new Date().toISOString(), por: this.firma(q) }));
    });
  }
  edita(q: Quien, id: string, cambios: readonly Cambio3D[], version?: number) { return this.ponEscena(q, id, version, (e) => aplica(e, cambios)); }
  async deshace(q: Quien, id: string, version?: number) {
    return this.turno(id, async () => {
      const ahora = await this.abre(q, id, "crear"), pila = [...ahora.pila], a = pila.pop(); if (version !== undefined && version !== ahora.version) throw new AppError("Alguien la ha cambiado mientras tanto. Vuelve a mirarla.", 409);
      const escena = esquemaEscena.safeParse(a === undefined ? null : (await this.db.get<{ escena: unknown }>(CAJA, ANTES, `${id}:${a}`))?.escena); if (!escena.success) throw new AppError("No hay nada más que deshacer.", 409);
      await this.db.remove(CAJA, ANTES, `${id}:${a!}`);
      return this.vista(q, await this.db.put(CAJA, PROYECTOS, { ...ahora, escena: escena.data, pila, version: ahora.version + 1, cambiado: new Date().toISOString(), por: this.firma(q) }));
    });
  }
  async ajusta(q: Quien, id: string, c: { nombre?: string | undefined; empresa?: boolean | undefined }) { this.soloPersona(q); await this.abre(q, id, "mio"); return this.vista(q, await this.cambia(id, () => ({ ...(c.nombre ? { nombre: c.nombre } : {}), ...(c.empresa === undefined ? {} : { empresa: c.empresa }) }))); }
  /** Quita el proyecto. Lo que ya está en Drive se queda en Drive. */
  async borra(q: Quien, id: string) {
    this.soloPersona(q); const p = await this.abre(q, id, "mio"); if (p.piezas.some((x) => VIVAS.has(x.estado))) throw new AppError("Se está haciendo una pieza. Párala antes de borrar.", 409);
    await this.turno(id, async () => { await this.db.remove(CAJA, PROYECTOS, id); for (const v of p.pila) await this.db.remove(CAJA, ANTES, `${id}:${v}`); }); return { ok: true };
  }

  // ---------------------------------------------------------------- piezas
  /** Con la escena como está o, si se da un encargo, con unas palabras o una foto. */
  async crea(q: Quien, id: string, encargo?: Encargo3D): Promise<Pieza> {
    const antes = await this.abre(q, id, "crear"); if (!encargo && !antes.escena.objetos.length) throw new AppError("La escena está vacía. Pon algo antes.", 422);
    const pieza = await this.turno(id, async () => {
      const p = await this.abre(q, id, "crear"); if (p.piezas.some((x) => VIVAS.has(x.estado))) throw new AppError("Ya se está haciendo una pieza de este proyecto. Espera a que acabe.", 409);
      const t = await this.deps.motor.crea({ titulo: p.nombre, proyecto: p.id, dato: encargo ?? { escena: p.escena }, semilla: 1, quien: q.agente ? { kind: "agent", id: q.agente } : { kind: "human", id: createHash("sha256").update(q.owner).digest("hex").slice(0, 24) }, autoriza: q.agente ? `permiso-de-agente:${q.agente}` : "persona" });
      const x: Pieza = { id: t.id, n: (p.piezas.at(-1)?.n ?? 0) + 1, version: p.version, estado: "haciendo", at: new Date().toISOString(), quien: q.nombre, ...(q.agente ? { agente: q.agente } : {}), ...(!encargo ? {} : "pide" in encargo ? { de: "palabras" as const, pide: encargo.pide } : { de: "foto" as const }) };
      await this.db.put(CAJA, PROYECTOS, { ...p, piezas: [...p.piezas, x].slice(-MAX_PIEZAS), cambiado: x.at }); return x;
    });
    this.sigue(q.tenantId, antes.dueno, id, pieza.id); return pieza;
  }
  private pon(id: string, pieza: string, c: Partial<Pieza>) { return this.cambia(id, (p) => ({ piezas: p.piezas.map((x) => x.id === pieza ? { ...x, ...c } : x) })); }
  async para(q: Quien, id: string, pieza: string) {
    const p = await this.abre(q, id, "crear"), x = p.piezas.find((y) => y.id === pieza); if (!x) throw new AppError("Esa pieza no está.", 404); if (x.estado !== "haciendo") throw new AppError("Esa pieza ya no se está haciendo.", 409);
    await this.deps.motor.para(pieza); return this.vista(q, await this.pon(id, pieza, { estado: "parada" }));
  }
  async aprueba(q: Quien, id: string, pieza: string) {
    this.soloPersona(q); const p = await this.abre(q, id, "mio"); if (p.piezas.find((x) => x.id === pieza)?.estado !== "lista") throw new AppError("Esa pieza no está lista.", 409);
    return this.vista(q, await this.cambia(id, (y) => ({ piezas: y.piezas.map((x) => { const { aprobada, ...r } = x; void aprobada; return x.id === pieza ? { ...r, aprobada: true } : r; }) })));
  }
  async archivo(q: Quien, id: string, pieza: string, cual: "glb" | "blend" | "foto") {
    const p = await this.abre(q, id), x = p.piezas.find((y) => y.id === pieza); if (!x?.drive) throw new AppError("Ese archivo no está.", 404);
    const a = await this.deps.drive.open(p.dueno, x.drive[cual], p.dueno); return { nombre: a.node.name, mime: a.node.mime, bytes: await this.deps.drive.bytes(a, 200 * 1024 * 1024) };
  }

  /** Mira la pieza hasta que acaba y la guarda. Si la app se reinicia, se retoma al abrir el proyecto. */
  sigue(tenantId: string, dueno: string, id: string, pieza: string): void {
    if (this.siguiendo.has(pieza)) return; this.siguiendo.add(pieza);
    void runInTenantScope({ tenantId, actorId: dueno }, async () => {
      for (let fallos = 0, i = 0; i < 5400; i++) {
        const t = await this.deps.motor.mira(pieza).catch((e: unknown) => { if (e instanceof AppError && e.status === 404) return { id: pieza, estado: "perdida" } as Trabajo; if (++fallos > 20) throw e; return null; });
        if (t && await this.acaba(dueno, id, t)) return;
        await new Promise((r) => { setTimeout(r, this.deps.cadaMs ?? 2_000).unref(); });
      }
    }).catch((e: unknown) => backgroundFailure("seguir una pieza 3D", e)).finally(() => this.siguiendo.delete(pieza));
  }
  private async acaba(dueno: string, id: string, t: Trabajo): Promise<boolean> {
    const p = await this.db.get<Proyecto3D>(CAJA, PROYECTOS, id), x = p?.piezas.find((y) => y.id === t.id); if (!p || !x || !VIVAS.has(x.estado)) return true;
    if (t.estado === "cancelled") { await this.pon(id, t.id, { estado: "parada" }); return true; }
    if (["failed", "quarantined", "rejected", "expired", "perdida"].includes(t.estado)) {
      const codigo = t.error?.codigo, falla = t.estado === "perdida" ? "El motor ya no la tiene." : codigo === "RENDER_TIMEOUT" ? x.de ? "Tardaba demasiado. Prueba con algo más sencillo." : "Tardaba demasiado. Prueba con menos objetos." : codigo === "MODELO_NO_ACIERTA" ? x.de === "foto" ? "No he sacado una pieza de esa foto. Prueba con otra más clara." : "El modelo no ha acertado. Pídelo otra vez o con otras palabras." : codigo === "MODELO_APAGADO" ? "El modelo no responde ahora mismo." : codigo === "SIN_SITIO" ? "El servidor estaba muy ocupado. Prueba más tarde." : "Blender no ha podido terminarla.";
      await this.pon(id, t.id, { estado: "fallo", falla }); await this.deps.avisa(dueno, "Una pieza 3D no ha salido", `«${p.nombre}», pieza ${x.n}. ${falla}`, `render:${t.id}`); return true;
    }
    if (t.estado !== "completed" || !t.recibo || !t.archivos) return false;
    await this.pon(id, t.id, { estado: "guardando" });
    try {
      const { drive, motor } = this.deps, carpeta = await this.carpeta(dueno, p), baja = async (nombre: string) => {
        const bytes = await motor.baja(t.id, nombre), dicho = t.archivos!.find((a) => a.nombre === nombre);
        if (!dicho || createHash("sha256").update(bytes).digest("hex") !== dicho.sha256) throw new AppError("La pieza no coincide con su recibo.", 502); return bytes;
      };
      const base = `${p.nombre.replace(/[\\/\u0000-\u001f\u007f]/g, " ").slice(0, 80).trim() || "Pieza"} ${x.n}`, sube = async (name: string, bytes: Uint8Array) => (await drive.save(dueno, { name, parent: carpeta, bytes })).id;
      const informe = JSON.parse(Buffer.from(await baja("report.json")).toString("utf8")) as { metrics?: { triangles?: number }; blenderVersion?: string };
      const [glb, blend, foto] = [await baja(ARCHIVOS.glb), await baja(ARCHIVOS.blend), await baja(ARCHIVOS.foto)];
      const recibo = { recibo: t.recibo, trabajo: t.id, proyecto: p.nombre, version: x.version, pedida: x.at, por: x.quien, ...(x.agente ? { agente: agentName(x.agente as Professional) } : {}), ...(x.de ? { de: x.de, modelo: x.de === "foto" ? "TripoSR Q8, en este servidor" : "Qwen3.5-4B GLB-3D-Coder Q4, en este servidor" } : {}), ...(x.pide ? { pide: x.pide } : {}), blender: informe.blenderVersion, medidas: informe.metrics, archivos: t.archivos, licencia: x.de === "foto" ? "la de la foto de la que sale: quien la subió responde de poder usarla" : x.de ? "hecha por un modelo a partir de unas palabras, sin recursos de terceros" : "propia: formas y materiales hechos por Agntia Render, sin recursos de terceros" };
      const puestos: string[] = [], pone = async (n: string, b: Uint8Array) => { const y = await sube(n, b); puestos.push(y); return y; };
      try {
        const enDrive = { glb: await pone(`${base}.glb`, glb), blend: await pone(`${base}.blend`, blend), foto: await pone(`${base}.png`, foto), recibo: await pone(`${base} recibo.json`, Buffer.from(JSON.stringify(recibo, null, 2))) };
        await this.pon(id, t.id, { estado: "lista", recibo: t.recibo, drive: enDrive, ...(informe.metrics?.triangles ? { triangulos: informe.metrics.triangles } : {}) });
      } catch (e) { for (const y of puestos) await drive.patch(dueno, y, { papelera: true }).catch(() => undefined); throw e; }
      if (x.agente || x.de) await this.deps.avisa(dueno, "Tu pieza 3D está lista", `«${p.nombre}», pieza ${x.n}. Ábrela en Agntia Render y dime si la apruebas.`, `render:${t.id}`);
    } catch (e) {
      const falla = e instanceof AppError ? e.message : "No la he podido guardar en Drive."; backgroundFailure("guardar una pieza 3D", e);
      await this.pon(id, t.id, { estado: "fallo", falla }); await this.deps.avisa(dueno, "Una pieza 3D no se ha guardado", `«${p.nombre}», pieza ${x.n}. ${falla}`, `render:${t.id}`);
    }
    return true;
  }
  /** «Agntia Render / proyecto», en el Drive de quien tiene el proyecto. Si alguien la tiró, se hace otra. */
  private async carpeta(dueno: string, p: Proyecto3D): Promise<string> {
    const { drive } = this.deps, nodos = (await drive.nodes(dueno)).filter((n) => n.kind === "carpeta" && !n.trashedAt);
    if (p.carpeta && nodos.some((n) => n.id === p.carpeta)) return p.carpeta;
    const raiz = nodos.find((n) => n.parent === null && n.name === "Agntia Render") ?? await drive.createFolder(dueno, "Agntia Render", null), mia = await drive.createFolder(dueno, p.nombre.replace(/[\\/\u0000-\u001f\u007f]/g, " ").trim() || "Proyecto", raiz.id);
    await this.cambia(p.id, () => ({ carpeta: mia.id })); return mia.id;
  }
  async fichas(q: Quien): Promise<Pick<Ficha3D, "id" | "nombre" | "objetos">[]> { await this.exige(q, "ver"); return (await this.mios(q)).slice(0, 40).map((p) => ({ id: p.id, nombre: p.nombre, objetos: p.escena.objetos.length })); }
}
