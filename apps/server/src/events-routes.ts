import { Hono } from "hono";
import { currentTenantScope } from "./tenant-scope.ts";
import { z } from "zod";
import type { EventBus } from "./engine/events/index.ts";
import { SYSTEM_EVENT_TYPES } from "./engine/events/index.ts";
import { globalSubscribers } from "./engine/events/subscriber.ts";

// A2_SINCE_V1 - sinceId para polling incremental. since (datetime) se mantiene.
// EVENTS_SINCE_ID_V1 Ã¢â‚¬â€ el filtro now se aplica en el list de abajo.
  // Ver: docs/audits/08-bus-de-eventos/miniaudit.md.
  const filterSchema = z.object({
  type: z.enum(SYSTEM_EVENT_TYPES).optional(),
  taskId: z.string().max(200).optional(),
  since: z.iso.datetime({ offset: true }).optional(),
  sinceId: z.string().max(50).optional(),
  until: z.iso.datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export function eventsRoutes(bus: EventBus) {
  const app = new Hono<{ Variables: { owner: string } }>();

  app.get("/", async (c) => {
    const filter = filterSchema.parse(c.req.query());
    const events = await bus.list(c.get("owner"), {
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.since ? { since: filter.since } : {}),
      // EVENTS_SINCE_ID_V1 - polling incremental.
      ...(filter.sinceId ? { sinceId: filter.sinceId } : {}),
      ...(filter.until ? { until: filter.until } : {}),
      ...(filter.limit ? { limit: filter.limit } : {}),
      ...(filter.taskId ? { sourceId: filter.taskId } : {}),
    });
    return c.json({ events });
  });

  // EVENTS_STREAM_SSE_V1 Ã¢â‚¬â€ SSE en vivo de eventos del owner.
  // Ver: docs/audits/08-bus-de-eventos/miniaudit.md ("Sin SSE"),
  // roadmap Ã‚Â§8 ("GET /api/events/stream con SSE funcionando").
  // EVENTS_SSE_CONN_LIMIT_V1
  app.get("/stream", async (c) => {
    const owner = c.get("owner");
    // Filtro opcional por tipo, comma-separated.
    const typesParam = c.req.query("types");
    const types = typesParam
      ? typesParam.split(",").map((t) => t.trim()).filter(Boolean)
      : undefined;

    // EVENT_SSE_SCOPE_CLEANUP_V1 (core-08 PS-03, B57): capture scope and close bounded live subscription.
    const tenantId = currentTenantScope()?.tenantId;
    if (!tenantId) return c.json({ error: "Empresa no resuelta" }, 403);
    if (globalSubscribers.countScopedOwner(tenantId, owner) >= 8) return c.json({ error: "EVENT_STREAM_LIMIT" }, 429);
    c.header("Content-Type", "text/event-stream");
    c.header("Cache-Control", "no-cache");
    c.header("Connection", "keep-alive");
    c.header("X-Accel-Buffering", "no");

    const signal = c.req.raw.signal;
    let cleanup = () => {};
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const encoder = new TextEncoder();
        let closed = false;
        let heartbeat: ReturnType<typeof setInterval> | undefined;
        let handle: ReturnType<typeof globalSubscribers.subscribe> | undefined;
        cleanup = () => {
          if (closed) return;
          closed = true;
          clearInterval(heartbeat);
          handle?.unsubscribe();
          signal.removeEventListener("abort", cleanup);
          try { controller.close(); } catch { /* reader already cancelled */ }
        };
        const send = (text: string) => {
          if (closed) return;
          if ((controller.desiredSize ?? 0) <= 0) { cleanup(); return; }
          try { controller.enqueue(encoder.encode(text)); } catch { cleanup(); }
        };
        send(`event: ready\ndata: ${JSON.stringify({ ok: true, at: new Date().toISOString() })}\n\n`);
        handle = globalSubscribers.subscribeScopedOwner(tenantId, owner, event => {
          if (event.tenantId !== tenantId) return;
          send(`event: event\ndata: ${JSON.stringify(event)}\n\n`);
        }, types ? { types } : {});
        heartbeat = setInterval(() => send(`: heartbeat ${Date.now()}\n\n`), 15000);
        signal.addEventListener("abort", cleanup, { once: true });
        if (signal.aborted) cleanup();
      },
      cancel() { cleanup(); },
    }, { highWaterMark: 200 });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  });

  app.get("/aggregate", async (c) => {
    const query = z.object({ hours: z.coerce.number().int().min(1).max(720).default(24) }).parse(c.req.query());
    const aggregates = await bus.aggregate(c.get("owner"), query.hours);
    return c.json({ hours: query.hours, aggregates });
  });

  app.get("/schemas", async (c) => {
    return c.json({
      types: SYSTEM_EVENT_TYPES,
      version: "1.0",
    });
  });

  app.get("/timeline", async (c) => {
    const query = z.object({ hours: z.coerce.number().int().min(1).max(720).default(24) }).parse(c.req.query());
    const since = Date.now() - query.hours * 3600000;
    const events = await bus.list(c.get("owner"), { since: new Date(since).toISOString(), limit: 200 });
    const buckets = new Map<string, number>();
    for (const event of events) {
      const ts = Date.parse(event.emittedAt);
      if (Number.isNaN(ts) || ts < since) continue;
      const hour = new Date(ts).toISOString().slice(0, 13);
      buckets.set(hour, (buckets.get(hour) ?? 0) + 1);
    }
    const timeline = [...buckets]
      .map(([hour, count]) => ({ hour, count }))
      .sort((a, b) => a.hour.localeCompare(b.hour));
    return c.json({ hours: query.hours, timeline, coverage: "bounded", truncated: events.length >= 200, limit: 200 });
  });

  // EVENTS_REPLAY_V1 - replay de eventos por rango.
  app.get("/replay", async (c) => {
    const query = z.object({
      since: z.iso.datetime({ offset: true }),
      until: z.iso.datetime({ offset: true }).optional(),
      types: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(200).default(100),
    }).parse(c.req.query());
    const types = query.types
      ? z.array(z.enum(SYSTEM_EVENT_TYPES)).min(1).max(100).parse(query.types.split(",").map((t) => t.trim()).filter(Boolean))
      : undefined;
    const events = await bus.list(c.get("owner"), {
      since: query.since,
      ...(query.until ? { until: query.until } : {}),
      ...(types ? { type: types } : {}),
      limit: query.limit,
    });
    return c.json({ count: events.length, events, order: "emittedAt-desc", coverage: "bounded", truncated: events.length >= query.limit });
  });

  // EVENTS_SNAPSHOT_V1 - snapshot agregado del bus.
  app.get("/snapshot", async (c) => {
    const owner = c.get("owner");
    const [aggregates, recent] = await Promise.all([
      bus.aggregate(owner, 24),
      bus.list(owner, { limit: 50 }),
    ]);
    return c.json({
      owner,
      generatedAt: new Date().toISOString(),
      aggregatesLast24h: aggregates,
      recentCount: recent.length,
      subscribers: currentTenantScope()?.tenantId ? globalSubscribers.countScopedOwner(currentTenantScope()!.tenantId, owner) : 0,
      subscriberCoverage: "local-owner-streams",
    });
  });

  return app;
}