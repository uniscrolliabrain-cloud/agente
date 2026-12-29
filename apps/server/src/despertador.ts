// DESPERTADOR_V1 - alarmas de la agenda: a su hora despiertan a un agente, hace su tarea con un tiempo máximo y se vuelve a apagar.
//
// Es la única excepción a «sin nadie delante no se trabaja». La pone una persona en su agenda, con hora y con tope.
// El agente es el de siempre: su mismo chat, su modelo y sus herramientas. Aquí solo hay un reloj y un final.
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import type { Observable } from "rxjs";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AGENDA_KIND, NAMES, occursOn, PROFESSIONALS, type PlannedItem, type Professional } from "./engine/agents/personas/professional-brief.ts";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";
import { runInTenantScope } from "./tenant-scope.ts";

export const DESPERTAR_KIND = "despertares", ALARMA = "alarma";
/** Vueltas como mucho por alarma: el tiempo solo no pone límite a lo que gasta. */
const VUELTAS = 40;
/** Una alarma que no pudo sonar a su hora (el servidor parado, otros despiertos) aún vale este rato. */
const TARDE = 60, A_LA_VEZ = 3, FIN = /\bTERMINADO\b[.!]?\s*$/;
export type Estado = "despierto" | "terminado" | "tiempo" | "fallo" | "parado";
export interface Guardado { repo: string; rama: string; archivo: string; commit: string }
export interface Despertar { id: string; tarea: string; dia: string; person: Professional; estado: Estado; desde: string; hasta: string; fin?: string; turnos: number; guardado: Guardado[]; motivo?: string; threadId: string }
export interface Alarma extends PlannedItem { notes?: string; despierta?: boolean; zona?: string; updatedAt: string }

const sesion = new AsyncLocalStorage<{ person: Professional; guardado: Guardado[] }>();
/** Trabaja por una alarma, sin nadie delante: no se gasta en imágenes ni vídeos. */
export const enAlarma = () => sesion.getStore() !== undefined;
const corto = (p: Professional) => (p === "ana-publicista" ? "ana" : p === "lucas" ? "gonzo" : p);
/** Quién está despierto por una alarma en este hilo de trabajo, o nulo en un chat normal. GitHub lo pide al repartir sus
 * herramientas: apunta lo guardado de verdad y, como no hay nadie delante, solo deja escribir en ramas con su nombre. */
export function despiertoAhora(): { apunta: (g: Guardado) => void; ramaAjena: (rama: string) => string | null } | null {
  const s = sesion.getStore(); if (!s) return null; const yo = corto(s.person);
  return { apunta: (g) => { s.guardado.push(g); }, ramaAjena: (rama) => rama.replace(/^refs\/heads\//, "").toLowerCase().split(/[/_.-]/).includes(yo) ? null : `Despertado por una alarma solo puedes escribir en una rama tuya, por ejemplo cuaderno/${yo}.` };
}

/** El día y el minuto que marca el reloj de quien puso la alarma. */
export function enSuReloj(at: number, zona: string): { dia: string; min: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
export const zonaValida = (z: string): boolean => { try { enSuReloj(0, z); return true; } catch { return false; } };
/** El día de la tarea que toca ahora, o nulo. Una hora que ya había pasado al guardar la alarma no suena. */
export function toca(i: Alarma, now: number): string | null {
  if (!i.despierta || !i.zona || !(PROFESSIONALS as readonly string[]).includes(i.person)) return null;
  const [h, m] = i.time.split(":").map(Number) as [number, number], reloj = enSuReloj(now, i.zona), puesta = enSuReloj(Date.parse(i.updatedAt), i.zona);
  const abs = (dia: string, min: number) => Date.parse(`${dia}T00:00:00Z`) / 60_000 + min, ayer = new Date(Date.parse(`${reloj.dia}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  for (const dia of [reloj.dia, ayer]) {
    const hora = abs(dia, h * 60 + m), tarde = abs(reloj.dia, reloj.min) - hora;
    if (tarde >= 0 && tarde < TARDE && hora >= abs(puesta.dia, puesta.min) && occursOn(i, dia) && !i.done.includes(dia)) return dia;
  }
  return null;
}

export interface DespertadorPuertos {
  /** El mismo chat de siempre, para esa persona. */
  chat: (owner: string) => { run(input: RunAgentInput): Observable<BaseEvent> };
  /** Con qué identidad conversa ahora ese agente; nulo si no puede trabajar. */
  identidad: (tenantId: string, person: Professional, owner: string) => string | null;
  /** Por qué no puede despertarse, o nulo: empresa suspendida, persona sin acceso o agente en pausa. */
  impide: (tenantId: string, owner: string, person: Professional) => Promise<string | null>;
  avisa: (owner: string, titulo: string, texto: string, clave: string) => Promise<unknown>;
  /** Para que el agente recuerde lo que hizo despierto. */
  hizo?: (owner: string, hecho: { app: string; agente: string; que: string; id?: string }) => Promise<void>;
  ahora?: () => number;
  /** Cada cuánto se mira si la persona ha quitado la alarma. */
  vigila?: number;
}

export class Despertador {
  private readonly despiertos = new Map<string, Promise<void>>();
  private timer?: ReturnType<typeof setInterval>;
  private mirando = false;
  constructor(private readonly db: TenantScopedStore, private readonly p: DespertadorPuertos) {}
  private ahora() { return this.p.ahora?.() ?? Date.now(); }
  start(ms = 15_000) { this.timer ??= setInterval(() => void this.tick().catch((e) => backgroundFailure("despertador", e)), ms); this.timer.unref?.(); }
  stop() { clearInterval(this.timer); this.timer = undefined; }
  /** Para las pruebas: espera a que todos se hayan apagado. */
  async quietos() { await Promise.all(this.despiertos.values()); }

  /** Mira qué alarmas tocan. Cada una suena una sola vez: el apunte se crea antes de despertar a nadie. */
  async tick() {
    if (this.mirando) return; this.mirando = true;
    try {
      const now = this.ahora(), filas = (await this.db.scanByStatusWithTenant<Alarma>(AGENDA_KIND, [ALARMA], 5000)).flatMap((f) => { const dia = f.tenantId ? toca(f.value, now) : null; return dia ? [{ tenantId: f.tenantId!, owner: f.owner, item: f.value, dia }] : []; });
      for (const f of filas.sort((a, b) => a.item.time.localeCompare(b.item.time))) {
        if (this.despiertos.size >= A_LA_VEZ) return;
        await runInTenantScope({ tenantId: f.tenantId, actorId: f.owner }, () => this.despierta(f.tenantId, f.owner, f.item, f.dia, `${f.item.id}:${f.dia}`)).catch((e) => backgroundFailure("alarma", e));
      }
    } finally { this.mirando = false; }
  }
  /** «Despertar ahora»: lo pide una persona que está delante. */
  async yaMismo(tenantId: string, owner: string, item: Alarma, dia = item.date): Promise<Despertar> {
    if (!(PROFESSIONALS as readonly string[]).includes(item.person)) throw new AppError("Esa tarea es tuya, no de un agente", 422);
    if (this.despiertos.size >= A_LA_VEZ) throw new AppError("Ya hay varios agentes despiertos. Prueba en un rato.", 409);
    const d = await this.despierta(tenantId, owner, item, dia, `${item.id}:ya:${randomUUID()}`);
    if (!d) throw new AppError("Ese agente ya está con esta tarea", 409);
    return d;
  }
  private async despierta(tenantId: string, owner: string, item: Alarma, dia: string, id: string): Promise<Despertar | null> {
    const clave = JSON.stringify([tenantId, owner, item.id]); if (this.despiertos.has(clave)) return null;
    const person = item.person as Professional, now = this.ahora(), threadId = randomUUID();
    const d: Despertar = { id, tarea: item.id, dia, person, estado: "despierto", desde: new Date(now).toISOString(), hasta: new Date(now + item.minutes * 60_000).toISOString(), turnos: 0, guardado: [], threadId };
    // Se reserva el sitio antes de esperar a nada: dos toques seguidos no despiertan dos veces.
    let listo!: () => void; const fin = new Promise<void>((r) => { listo = r; }); this.despiertos.set(clave, fin);
    const suelta = () => { this.despiertos.delete(clave); listo(); };
    try { if (!await this.db.insertIfAbsent<Despertar>(owner, DESPERTAR_KIND, d)) { suelta(); return null; } } catch (e) { suelta(); throw e; }
    void this.trabaja(tenantId, owner, item, d).catch((e) => backgroundFailure("despertar", e)).finally(suelta);
    return d;
  }

  private async trabaja(tenantId: string, owner: string, item: Alarma, d: Despertar) {
    const control = new AbortController(), mensajes: { id: string; role: "user" | "assistant"; content: string; timestamp: string }[] = [], nombre = NAMES[d.person];
    let estado = "fallo" as Estado, motivo: string | undefined, porque: "tiempo" | "parado" | undefined, revisando = false;
    const corta = (p: "tiempo" | "parado") => { porque ??= p; control.abort(); };
    const tope = setTimeout(() => corta("tiempo"), Math.min(2 ** 31 - 1, item.minutes * 60_000));
    // Si quien la puso la borra, la cambia o le quita la alarma, se apaga en segundos.
    const vigila = setInterval(() => { if (revisando) return; revisando = true; void this.db.get<Alarma>(owner, AGENDA_KIND, item.id).then((i) => { if (!i || Boolean(i.despierta) !== Boolean(item.despierta) || i.person !== item.person) corta("parado"); }).catch(() => {}).finally(() => { revisando = false; }); }, this.p.vigila ?? 5000);
    try {
      motivo = await this.p.impide(tenantId, owner, d.person) ?? undefined;
      const personaId = motivo ? null : this.p.identidad(tenantId, d.person, owner);
      if (!motivo && !personaId) motivo = `${nombre} no está disponible ahora.`;
      if (!motivo) {
        const hora = item.zona && zonaValida(item.zona) ? new Intl.DateTimeFormat("es-ES", { timeZone: item.zona, hour: "2-digit", minute: "2-digit" }).format(new Date(d.hasta)) : null;
        let dice = `Te despierta una alarma de tu agenda. La tarea:\n\n${item.title}${item.notes?.trim() ? `\n${item.notes.trim()}` : ""}\n\nTienes ${item.minutes} minutos${hora ? `, hasta las ${hora}` : ""}. Hazla ahora con tus herramientas. No hay nadie delante: no preguntes; si falta algo, di qué falta. En GitHub escribe solo en una rama tuya, como cuaderno/${corto(d.person)}. Cuando acabes, cuenta en dos frases qué has hecho y escribe TERMINADO al final.`, parado = 0;
        await sesion.run({ person: d.person, guardado: d.guardado }, async () => {
          while (!control.signal.aborted) {
            mensajes.push({ id: randomUUID(), role: "user", content: dice, timestamp: new Date(this.ahora()).toISOString() });
            const r = await this.turno(owner, { threadId: d.threadId, runId: randomUUID(), state: { personaId }, messages: mensajes.map(({ id, role, content }) => ({ id, role, content })), tools: [], context: [], forwardedProps: {} } as RunAgentInput, control.signal);
            d.turnos++; if (r.texto.trim()) mensajes.push({ id: randomUUID(), role: "assistant", content: r.texto.replace(FIN, "").trim() || "Hecho.", timestamp: new Date(this.ahora()).toISOString() });
            if (control.signal.aborted) break;
            // Un fallo no se repite solo: puede haber dejado algo a medias.
            if (r.error) { motivo = r.error; return; }
            if (FIN.test(r.texto)) { estado = "terminado"; return; }
            if (d.turnos >= VUELTAS) { motivo = "Ha dado demasiadas vueltas a la tarea y se ha parado para no gastar de más."; return; }
            // Despierto para trabajar: si contesta dos veces sin hacer nada, se vuelve a dormir.
            parado = r.herramientas ? 0 : parado + 1; if (parado > 1) { motivo = "Dejó de trabajar sin decir que había terminado."; return; }
            await this.guarda(owner, d); dice = "Sigue con la tarea de la alarma. Si ya está hecha, cuenta qué has hecho y escribe TERMINADO al final.";
          }
        });
      }
    } catch (e) { motivo = e instanceof AppError ? e.message : "Algo ha fallado."; if (!control.signal.aborted) backgroundFailure("tarea de alarma", e); }
    finally { clearTimeout(tope); clearInterval(vigila); }
    if (porque && estado !== "terminado") { estado = porque; motivo = porque === "tiempo" ? "Se acabó su tiempo." : "Se quitó la alarma."; }
    Object.assign(d, { estado, fin: new Date(this.ahora()).toISOString(), ...(motivo ? { motivo } : {}) });
    await this.guarda(owner, d);
    await this.charla(owner, d, `Alarma de ${nombre}: ${item.title}`.slice(0, 200), mensajes).catch((e) => backgroundFailure("charla de la alarma", e));
    const n = d.guardado.length, cuenta = n ? ` Ha guardado ${n === 1 ? "un archivo" : `${n} archivos`} en GitHub.` : " No ha guardado nada en GitHub.";
    await this.p.hizo?.(owner, { app: "Agenda", agente: nombre, id: item.id, que: `${estado === "terminado" ? "dijo que terminó" : "no terminó"} «${item.title}», que le pidió una alarma.${cuenta.replace(/\.$/, "")}` }).catch((e) => backgroundFailure("recuerdo de la alarma", e));
    await this.p.avisa(owner, estado === "terminado" ? `${nombre} dice que ha terminado` : `${nombre} no ha terminado`, `${item.title}.${motivo ? ` ${motivo}` : ""}${cuenta}`, `despertar:${d.id}`).catch((e) => backgroundFailure("aviso de alarma", e));
  }
  private guarda(owner: string, d: Despertar) { return this.db.put(owner, DESPERTAR_KIND, { ...d, guardado: [...d.guardado] }); }
  /** La conversación queda en el chat para poder leerla y seguirla. */
  private async charla(owner: string, d: Despertar, title: string, messages: unknown[]) {
    if (!messages.length) return; const at = new Date(this.ahora()).toISOString();
    await this.db.transaction(async (tx) => { await tx.put(owner, "threads", { id: d.threadId, title, createdAt: d.desde, updatedAt: at, messageCount: messages.length, agent: d.person } as { id: string }); await tx.put(owner, "conversations", { id: d.threadId, messages } as { id: string }); });
  }
  private turno(owner: string, input: RunAgentInput, signal: AbortSignal): Promise<{ texto: string; herramientas: number; error?: string }> {
    return new Promise((resolve) => {
      let texto = "", herramientas = 0, error: string | undefined, hecho = false, sub: { unsubscribe(): void } | undefined;
      const acaba = () => { if (hecho) return; hecho = true; signal.removeEventListener("abort", acaba); sub?.unsubscribe(); resolve({ texto, herramientas, ...(error ? { error } : {}) }); };
      signal.addEventListener("abort", acaba, { once: true }); if (signal.aborted) return acaba();
      sub = this.p.chat(owner).run(input).subscribe({
        next: (e) => { const v = e as { type: string; delta?: string; message?: string };
          if (v.type === EventType.TEXT_MESSAGE_CONTENT || v.type === EventType.TEXT_MESSAGE_CHUNK) texto += v.delta ?? "";
          else if (v.type === EventType.TEXT_MESSAGE_END) texto += "\n"; else if (v.type === EventType.TOOL_CALL_START) herramientas++; else if (v.type === EventType.RUN_ERROR) error = v.message || "No se ha podido completar."; },
        error: (e) => { error ??= "No se ha podido completar."; backgroundFailure("turno de alarma", e); acaba(); }, complete: acaba });
      if (hecho) sub.unsubscribe();
    });
  }
}
/** Lo que ve la persona. Si el servidor se reinició con alguien despierto, su apunte se quedó a medias. */
export function vistos(l: readonly Despertar[], now = Date.now()): Despertar[] {
  return l.map((d) => (d.estado === "despierto" && Date.parse(d.hasta) + 60_000 < now ? { ...d, estado: "fallo" as const, motivo: "Se cortó a medias." } : d)).sort((a, b) => b.desde.localeCompare(a.desde));
}
