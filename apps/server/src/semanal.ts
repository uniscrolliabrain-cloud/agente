// CHATS_SEMANALES_V1 - cada lunes, a cada persona, un correo con el enlace privado a sus chats de la semana. Sin modelo y sin copiar lo hablado.
//
// Apagado mientras CHATS_SEMANALES no valga 1. Quien pulsa «No quiero recibirlos» no recibe más, sin tener que entrar.
// Cada semana se reserva antes de enviar: si no se sabe si salió, no se manda otra vez.
import { Hono } from "hono";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { AgentThread } from "../../../packages/domain/src/agent-timeline.ts";
import { AGENT_NAMES, type ChatAgent } from "../../../packages/domain/src/agent-timeline.ts";
import { backgroundFailure } from "./log.ts";
import { privacidadDe } from "./olvido.ts";
import { runInTenantScope } from "./tenant-scope.ts";
import { enSuHora, zonaDe } from "./zona.ts";

const ENVIOS = "semanal-envios", SEMANA = 7 * 86_400_000;
export interface Persona { id: string; tenantId: string; nombre: string; correo: string }
export interface SemanalPuertos {
  db: TenantScopedStore; url: string; ahora?: () => number;
  quienes: () => Promise<Persona[]>;
  envia?: ((m: { to: string; subject: string; text: string; html: string }) => Promise<{ id: string }>) | undefined;
  firma: (material: string) => string; vale: (material: string, firma: string) => boolean;
}
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const material = (tenantId: string, id: string) => JSON.stringify(["semanal-baja-v1", tenantId, id]);
/** El lunes de esa semana, en la hora de la persona. */
const lunes = (local: Date) => new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - (local.getUTCDay() + 6) % 7)).toISOString().slice(0, 10);

export class Semanal {
  private timer?: ReturnType<typeof setInterval> | undefined; private busy = false;
  constructor(private readonly p: SemanalPuertos) {}
  baja(who: Pick<Persona, "id" | "tenantId">) { return `${this.p.url}/api/auth/semanal/baja?${new URLSearchParams({ e: who.tenantId, p: who.id, f: this.p.firma(material(who.tenantId, who.id)) })}`; }
  /** Lo que recibiría esa persona, o nulo si esta semana no ha hablado con nadie. Dice con quién y cuántas veces; lo hablado se queda dentro. */
  async prepara(who: Persona): Promise<{ subject: string; text: string; html: string } | null> {
    const since = new Date((this.p.ahora?.() ?? Date.now()) - SEMANA).toISOString();
    const threads = (await this.p.db.list<AgentThread>(who.id, "threads", { limit: 5000 })).filter((t) => t.updatedAt > since && t.messageCount > 0);
    if (!threads.length) return null;
    const by = new Map<string, number>(); for (const t of threads) { const name = AGENT_NAMES[(t.agent ?? "laia") as ChatAgent] ?? "LAIA"; by.set(name, (by.get(name) ?? 0) + 1); }
    const rows = [...by].sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name}: ${n === 1 ? "una conversación" : `${n} conversaciones`}`), hello = who.nombre.trim().split(/\s+/)[0] || "Hola", out = this.baja(who);
    const privado = "Se abren con tu cuenta: este correo no lleva nada de lo que habéis hablado.";
    return { subject: "Tus chats de esta semana",
      text: `${hello}, esta semana has hablado con:\n\n${rows.join("\n")}\n\nVerlos: ${this.p.url}/\n${privado}\n\nNo quiero recibirlos: ${out}\n`,
      html: `<div style="font:16px/1.5 system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111"><p>${safe(hello)}, esta semana has hablado con:</p><ul>${rows.map((r) => `<li>${safe(r)}</li>`).join("")}</ul><p><a href="${safe(this.p.url)}/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#111;color:#fff;text-decoration:none">Ver mis chats</a></p><p style="color:#555">${privado}</p><p><a href="${safe(out)}" style="color:#555">No quiero recibirlos</a></p></div>` };
  }
  /** Lunes, de nueve de la mañana a nueve de la noche en la hora de cada uno. */
  async tick(): Promise<number> {
    if (this.busy || !this.p.envia) return 0; this.busy = true; let sent = 0;
    try {
      for (const who of await this.p.quienes()) {
        try { if (await runInTenantScope({ tenantId: who.tenantId, actorId: who.id }, () => this.una(who))) sent++; }
        catch (error) { backgroundFailure("chats semanales", error); }
      }
    } finally { this.busy = false; }
    return sent;
  }
  private async una(who: Persona): Promise<boolean> {
    const { db } = this.p, local = enSuHora(new Date(this.p.ahora?.() ?? Date.now()), await zonaDe(db, who.id));
    if (local.getUTCDay() !== 1 || local.getUTCHours() < 9 || local.getUTCHours() >= 21 || !(await privacidadDe(db, who.id)).semanal) return false;
    const mail = await this.prepara(who); if (!mail) return false;
    const id = lunes(local);
    if (!await db.insertIfAbsent(who.id, ENVIOS, { id, estado: "enviando", at: new Date().toISOString() })) return false;
    await this.p.envia!({ to: who.correo, ...mail });
    await db.put(who.id, ENVIOS, { id, estado: "enviado", at: new Date().toISOString() });
    return true;
  }
  start(ms = 15 * 60_000) { this.timer ??= setInterval(() => void this.tick().catch((e) => backgroundFailure("chats semanales", e)), ms); this.timer.unref?.(); }
  stop() { clearInterval(this.timer); this.timer = undefined; }

  /** Sin sesión: el permiso es la firma del enlace. Abrirlo no cambia nada, porque algunos correos abren los enlaces solos; hay que pulsar. */
  bajaRoutes() {
    const app = new Hono(), page = (body: string) => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Agntia</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:420px;margin:15vh auto;padding:0 24px;text-align:center">${body}</body></html>`;
    app.all("/baja", async (c) => {
      c.header("Cache-Control", "no-store"); c.header("Referrer-Policy", "no-referrer");
      const tenantId = c.req.query("e") ?? "", id = c.req.query("p") ?? "", ok = tenantId && id && this.p.vale(material(tenantId, id), c.req.query("f") ?? "");
      if (!ok || !["GET", "POST"].includes(c.req.method)) return c.html(page("<p>Este enlace no vale.</p>"), 404);
      if (c.req.method === "GET") return c.html(page(`<p>¿Dejamos de enviarte cada semana el enlace a tus chats?</p><form method="post"><button style="font:inherit;padding:14px 24px;border-radius:12px;border:0;background:#111;color:#fff">No quiero recibirlos</button></form>`));
      await runInTenantScope({ tenantId, actorId: id }, async () => this.p.db.put(id, "settings", { ...await privacidadDe(this.p.db, id), semanal: false, at: new Date().toISOString() }));
      return c.html(page("<p>Hecho. No recibirás más.</p><p>Si cambias de idea, está en tu perfil, en Memoria.</p>"));
    });
    return app;
  }
}
