// EVENTS_CONSUMER_NOTIFICATIONS_V1 — consumidor que genera notificaciones
// para eventos que el usuario debe ver (task.failed, task.waiting_approval,
// monitor.changed, etc).
//
// A diferencia de `publishOutcome` en service.ts (que ya escribe notificaciones),
// este consumidor unifica todos los eventos relevantes en un único sitio.
//
// Ver: docs/audits/08-bus-de-eventos/miniaudit.md,
// roadmap §8 ("3 consumidores reales además de ReactionEngine").

import { readNotificationPrefs } from "../../../notification-preferences-store.ts";
import { globalSubscribers } from "../subscriber.ts";
import { backgroundFailure } from "../../../log.ts";
import type { Store } from "../../../db.ts";
import { TenantScopedStore } from "../../../db-tenant.ts";
import { currentTenantScope, runInTenantScope } from "../../../tenant-scope.ts";
import type { EventBus } from "../bus.ts";
import type { SystemEvent } from "../types.ts";

  // NOTIFICATIONS_CONSUMER_EXCLUDES_KERNEL_V1
const NOTIFY_TYPES: Record<string, (e: SystemEvent) => { title: string; body: string } | null> = {
  // TRANSVERSAL_V3 - el evento pertenece a quien lo recibe, no a quien lo provoca.
  "transversal.delivery.created": (e) => { const p = e.payload as { title: string; summary: string }; return { title: p.title, body: p.summary }; },
  "transversal.human_message.sent": (e) => { const p = e.payload as { fromName: string; text: string }; return { title: `Mensaje de ${p.fromName}`, body: p.text }; },
  "action.outcome_unknown": (e) => ({
    title: "Acción con resultado incierto",
    body: String((e.payload as { title?: string }).title ?? "Revisa la acción."),
  }),
  "monitor.changed": (e) => ({
    title: "Cambio detectado",
    body: String((e.payload as { excerpt?: string }).excerpt ?? "Un monitor detectó un cambio."),
  }),
  "system.google_disconnected": () => ({
    title: "Google desconectado",
    body: "El agente no puede leer tu correo ni preparar correos. Reconecta Google.",
  }),
};

export interface NotificationsConsumerHandle {
  stop(): void;
}

/** Same idempotent projection for live dispatch and durable replay. */
export async function projectNotificationEvent(db: Store | TenantScopedStore, event: SystemEvent,
  browserNotice?: (notice: import("../../../browser-push.ts").BrowserNotice) => void,
): Promise<void> {
  const builder = Object.prototype.hasOwnProperty.call(NOTIFY_TYPES,event.type) ? NOTIFY_TYPES[event.type] : undefined;
  if (!builder || !event.owner || !event.tenantId || !event.id) return;
  const content = builder(event);
  if (!content) return;
  const scope = currentTenantScope();
  if (scope && scope.tenantId !== event.tenantId) throw Error("NOTIFICATION_TENANT_MISMATCH");
  const storageOwner = db instanceof TenantScopedStore ? event.owner : db.recordsRls ? `${event.tenantId}:${event.owner}` : event.owner;
  const apply = async () => {
    const prefs = await readNotificationPrefs(db, event.owner, event.tenantId);
    if (prefs?.disabled.includes(event.type)) return;
    return db.insertIfAbsent(storageOwner,"notifications",{
      id: `bus-notif-${event.id}`,
      tenantId:event.tenantId, assignedTo:event.owner, eventId:event.id,
      ...(event.correlationId ? {correlationId:event.correlationId}:{}),
      ...(event.causationId ? {causationId:event.causationId}:{}),
      title:content.title.slice(0,200), body:content.body.slice(0,2000),
      createdAt:event.emittedAt, read:false,
    });
  };
  const inserted = db instanceof TenantScopedStore
    ? await runInTenantScope({tenantId:event.tenantId,actorId:event.owner},apply)
    : db.recordsRls ? await db.withRecordsTenant(event.tenantId,apply) : await apply();
  if (inserted && browserNotice) {
    const publish = () => browserNotice({ tenantId: event.tenantId, owner: event.owner, type: event.type });
    if (!db.afterCommit(publish)) publish();
  }
}

/** First recovery of a tenant must not turn its whole event history into unread
 * notifications: only events since shortly before activation are projected. */
const RECOVERY_FIRST_WINDOW_MS = 24 * 60 * 60 * 1000;

/** A listener that must not lose events: `id` is its durable cursor, `windowMs` how far back its first pass looks. */
export interface DurableListener { id: string; windowMs: number; project: (event: SystemEvent) => Promise<unknown> }
/** AVISO_APARTADO_V1 - an event that fails this many passes is set aside so that the rest go on, and its owner is told. */
const MAX_TRIES = 3;

/** Bounded recovery of committed events, independent of live subscribers.
 * Advance only after successful projection; concurrent recovery may repeat
 * a projection but cannot repeat an external action. A missing cursor fails
 * closed through EventBus.replayTenant rather than skipping history.
 */
export async function recoverListener(db: TenantScopedStore, bus: Pick<EventBus,"replayTenant">, tenantId:string, listener: DurableListener):Promise<number> {
  return runInTenantScope({tenantId,actorId:tenantId},async()=>{
    const kind="maintain-cursor", id=listener.id;
    type Cursor={lastEventId?:string;since?:string;failing?:{eventId:string;tries:number}};
    const cursor=await db.get<Cursor>(tenantId,kind,id);
    const since=cursor?.since??new Date(Date.now()-listener.windowMs).toISOString();
    if(!cursor?.since)await db.put(tenantId,kind,{id,since,...(cursor?.lastEventId?{lastEventId:cursor.lastEventId}:{})});
    let lastEventId=cursor?.lastEventId;
    const count=await bus.replayTenant(tenantId,{...(lastEventId?{sinceId:lastEventId}:{}),limit:200},async event=>{
      if(event.tenantId!==tenantId)throw Error("NOTIFICATION_TENANT_MISMATCH");
      if(Date.parse(event.emittedAt)>=Date.parse(since)) {
        try { await listener.project(event); }
        catch(error) {
          const tries=cursor?.failing?.eventId===event.id?cursor.failing.tries+1:1;
          if(tries<MAX_TRIES){
            await db.put(tenantId,kind,{id,since,...(cursor?.lastEventId?{lastEventId:cursor.lastEventId}:{}),failing:{eventId:event.id,tries}});
            throw error;
          }
          await db.put(tenantId,"events-set-aside",{id:`${id}:${event.id}`,listener:id,eventId:event.id,type:event.type,owner:event.owner,
            error:(error instanceof Error?error.message:String(error)).slice(0,500),at:new Date().toISOString()});
          await runInTenantScope({tenantId,actorId:event.owner},()=>db.insertIfAbsent(event.owner,"notifications",{id:`apartado-${id}-${event.id}`,
            title:"Un aviso se ha quedado sin procesar",body:"Lo he apartado para que los demás sigan. Lo que pasó está guardado; falta lo que tenía que venir después.",createdAt:new Date().toISOString(),read:false}))
            .catch(failure=>backgroundFailure("event.set_aside.notice",failure));
          backgroundFailure(`event.set_aside ${id} ${event.id}`,error,{tenantId});
        }
      }
      lastEventId=event.id;
    });
    if(lastEventId && lastEventId!==cursor?.lastEventId)
      await db.put(tenantId,kind,{id,since,lastEventId});
    return count;
  });
}
export const notificationsListener = (db: TenantScopedStore): DurableListener =>
  ({id:"business-notification-replay-v1",windowMs:RECOVERY_FIRST_WINDOW_MS,project:event=>projectNotificationEvent(db,event)});
export const recoverNotifications = (db: TenantScopedStore, bus: Pick<EventBus,"replayTenant">, tenantId:string):Promise<number> =>
  recoverListener(db,bus,tenantId,notificationsListener(db));

/** APARTADO_REINTENTO_V1 - vuelve a intentar uno apartado, a mano. Usa la misma proyección que el repaso, que no repite nada hacia
 * fuera; no mueve la posición de los demás. Si falla, sigue apartado. */
export async function retrySetAside(db: TenantScopedStore, tenantId: string, listener: DurableListener, eventId: string): Promise<boolean> {
  return runInTenantScope({tenantId,actorId:tenantId},async()=>{
    const row=await db.get<{id:string;owner:string;retriedAt?:string}>(tenantId,"events-set-aside",`${listener.id}:${eventId}`);
    if(!row||row.retriedAt)return false;
    const event=await db.get<SystemEvent>(row.owner,"system-events",eventId);
    if(!event||event.tenantId!==tenantId||event.owner!==row.owner)return false;
    await runInTenantScope({tenantId,actorId:event.owner},()=>listener.project(event));
    await db.put(tenantId,"events-set-aside",{...row,retriedAt:new Date().toISOString()});
    return true;
  });
}

export function startNotificationsConsumer(
  owners: string[],
  db: Store | TenantScopedStore,
  browserNotice?: (notice: import("../../../browser-push.ts").BrowserNotice) => void,
): NotificationsConsumerHandle {
  const allowedOwners = new Set(owners);
  const handle = globalSubscribers.subscribeAll((event: SystemEvent) => {
    if (!allowedOwners.has(event.owner)) return;
    return projectNotificationEvent(db,event,browserNotice).catch(error=>backgroundFailure("event.notification.projection",error));
  });
  return {stop(){handle.unsubscribe();}};
}
