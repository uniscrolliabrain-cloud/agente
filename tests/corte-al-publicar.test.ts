// Comprueba que publicar corta la app lo mínimo: la parada no espera a los avisos en directo.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { trackLiveStreams } from "../apps/server/src/live-streams.ts";

const endless = () => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode("event: ready\n\n")); } }), { headers: { "Content-Type": "text/event-stream" } });

test("al parar se cortan los avisos en directo y se deja acabar la respuesta del chat", async () => {
  const app = new Hono();
  app.get("/avisos", endless);
  app.post("/chat", () => new Response(new ReadableStream({ start(c) {
    c.enqueue(new TextEncoder().encode("hola "));
    setTimeout(() => { c.enqueue(new TextEncoder().encode("y adiós")); c.close(); }, 600);
  } }), { headers: { "Content-Type": "text/event-stream" } }));
  const server = serve({ fetch: app.fetch, port: 0, hostname: "127.0.0.1" }) as ReturnType<typeof createServer>;
  const closeLive = trackLiveStreams(server);
  if (!server.listening) await once(server, "listening");
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const avisos = await fetch(`${base}/avisos`), chat = await fetch(`${base}/chat`, { method: "POST" });
  const closed = once(server, "close"), started = Date.now();
  server.close(); closeLive();
  await assert.rejects(avisos.text());
  assert.equal(await chat.text(), "hola y adiós");
  await closed;
  assert.ok(Date.now() - started < 5_000);
});
