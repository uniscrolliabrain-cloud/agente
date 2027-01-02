// BUG05_TICK_DEFERRED_V2 - arrancar tick de DeferredActions.
// C3_TICK_DEFERRED_V1 - arrancar tick de DeferredActions al arrancar el servidor.
// EVENTBUS_STARTUP_V1
import { CANONICAL_TENANT_ID } from "./canonical-owner.ts";
import { runInTenantScope } from "./tenant-scope.ts";
import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";
import { avisaFaltas } from "./engine/cognition/v2/estado.ts";
import { jevPoliciesFromEnvironment } from "./engine/cognition/v2/jev-composition.ts";
import { buildCapabilityInstallations } from "./capability-installations.ts";
import { readConfig } from "./config.ts";
import { attachOwnEar } from "./own-speech.ts";
import { attachVozDirecta, DIRECT_PATH, vozDirectaKey } from "./voz-directa.ts";
import { createStore } from "./db.ts";
import { trackLiveStreams } from "./live-streams.ts";
import { backgroundFailure } from "./log.ts";

// PROMESA_SUELTA_V1 - sin esto, un fallo sin recoger en cualquier tarea de fondo apaga la app entera para todos.
// Un error lanzado fuera de una promesa (uncaughtException) sí la sigue parando.
process.on("unhandledRejection", (error) => backgroundFailure("promesa sin recoger", error));

const config = readConfig();
// VALIDATE_LLM_KEYS_V1 - aviso al arrancar si las keys estan vacias.
if (!process.env.FAST_LLM_API_KEY && !process.env.GEMINI_API_KEY) {
  console.warn("[kernel] FAST_LLM_API_KEY y GEMINI_API_KEY vacias.");
}
const db = await createStore({
  dataDir: `${config.dataDir}/postgres`,
  databaseUrl: config.databaseUrl,
});
await db.recoverInterruptedActions();
// KERNEL_STORE_TURN_PERSISTENT_V1
if (process.env.AGENTE_KERNEL_STORE !== "memory") {
  process.env.AGENTE_KERNEL_STORE = "store";
}
// createApp loads explicitly installed tenant personas into the registry it actually uses.
const { app, agent, bus, despertador, semanal, informeJuego, personas, patrimonio } = await createApp(db, config, {
  jevEgressPolicies: jevPoliciesFromEnvironment(),
  capabilityInstallations: buildCapabilityInstallations(process.env.CAPABILITY_PACKAGE_PINS),
});
// One process lifecycle sink; createApp may be instantiated repeatedly by tests.
const { startProcessTelemetry } = await import("./engine/observability/lifecycle.ts");
const kernelTelemetry = startProcessTelemetry(process.env.AGENTE_PROCESS_ROLE === "worker" ? "task-worker" : "api");

// ESTADO_INTELIGENCIA_V1 - lo encendido que no puede funcionar se dice al arrancar, no cuando alguien lo echa de menos.
avisaFaltas();
// C07_EMBEDDED_COGNITION_V2: opt-in development lifecycle; no process starts on import.
const cognitionWorkerAbort = new AbortController();
if (agent.cognitionV2 && process.env.COGNITION_V2_EMBEDDED_WORKER === "true") {
  const { runCognitionWorkers } = await import("./engine/cognition/v2/workers.ts");
  void runCognitionWorkers(agent.cognitionV2, cognitionWorkerAbort.signal).catch((error) => backgroundFailure("cognition worker", error));
}
process.on("SIGTERM", () => cognitionWorkerAbort.abort());
process.on("SIGINT", () => cognitionWorkerAbort.abort());
// KERNEL_LISTENERS_SINGLE_WIRE_V1 - un solo registro por proceso. createApp
// puede instanciarse varias veces en tests; suscribir alli duplicaba
// consumidores y hacia que un kernel viejo procesara eventos de otro.
const kernelListeners = await agent.registerKernelListeners().catch(() => 0);
if (kernelListeners > 0) console.log(`[kernel] listeners registrados: ${kernelListeners}`);
// INDEX_AUDIT_VERIFY_V1 - verifica el hash chain del audit. Se hace con la app ya abierta (ARRANQUE_RAPIDO_V1):
// recorre todo el historial, crece con el uso y, hecho antes de escuchar, alargaba el corte de cada publicación.
const verifyAuditChains = async (): Promise<void> => {
  const audit = (agent.kernel as unknown as { deps?: { audit?: { verify?: (tenantId: string) => Promise<boolean> } } })?.deps?.audit;
  if (!audit?.verify) return;
  const tenants = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
  for (const t of Array.from(new Set(tenants.map((x) => x.tenantId)))) {
    const valid = await audit.verify(t).catch(() => false);
    if (!valid) console.warn(`[Laia] audit chain INVALIDO en tenant ${t}`);
    else console.log(`[Laia] audit chain OK en tenant ${t}`);
  }
};
await bus.emit("system", "system.startup", { kind: "system", id: "boot" }, { mode: config.mode });
// PROCESS_SPLIT_V1 - API no arranca worker si se ejecuta como API-only.
//   MODO=api: solo HTTP (el worker vive en otro proceso).
//   MODO=worker: solo worker (ver worker-entry.ts).
//   undefined: comportamiento previo (todo en uno).
const processRole = process.env.AGENTE_PROCESS_ROLE ?? "all";
if (config.taskWorkerEnabled && processRole !== "api") agent.start();
// OBSERVATION_SCHEDULER_V1 - informes diarios (OBSERVATION_DAILY_REPORTS=dogfooding,circuito).
if (processRole !== "api" && process.env.OBSERVATION_DAILY_REPORTS) {
  const { parseDailyReports, startObservationScheduler } = await import("./engine/observation/scheduler.ts");
  startObservationScheduler(db, parseDailyReports(process.env.OBSERVATION_DAILY_REPORTS), async () => {
    const rows = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
    return Array.from(new Set(rows.map((r) => r.tenantId)));
  });
}
// DESPERTADOR_V1 - las alarmas de la agenda. En la antesala no suenan (TASK_WORKER_ENABLED=false): su copia repetiría las de verdad.
if (config.taskWorkerEnabled && processRole !== "worker") despertador.start();
// CHATS_SEMANALES_V1 - apagado mientras el responsable no lo encienda.
if (process.env.CHATS_SEMANALES === "1" && processRole !== "worker") semanal.start();
// INFORME_JUEGO_V1 - no manda nada hasta que alguien que dirige el espacio de juegos lo pide desde la app. En la antesala, nunca.
if (config.taskWorkerEnabled && processRole !== "worker") informeJuego?.start();
// PATRIMONIO_VIGIAS_V1 - el reloj del patrimonio: revisa lo reorganizado cuando entra algo nuevo y lo repasa dos veces al día.
let stopVigilancia = () => {};
if (config.taskWorkerEnabled && processRole !== "worker" && process.env.PATRIMONIO_VIGIAS !== "0") {
  const { startVigilancia } = await import("./patrimonio/vigias.ts");
  stopVigilancia = startVigilancia({ patrimonio, tenants: async () => {
    const rows = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
    return Array.from(new Set(rows.map((r) => r.tenantId))).filter((t) => t && t !== "system" && t !== "default");
  }, ...(Number(process.env.PATRIMONIO_VIGIA_MINUTOS) > 0 ? { minutos: Number(process.env.PATRIMONIO_VIGIA_MINUTOS) } : {}), ...(Number(process.env.PATRIMONIO_VIGIA_HORAS) > 0 ? { horas: Number(process.env.PATRIMONIO_VIGIA_HORAS) } : {}) });
}
// CORREO_V1 - saca los correos que una persona ya ha aprobado, pasado el margen de deshacer.
if (processRole !== "worker" && agent.mail?.options.send) setInterval(() => void agent.mail!.tick().catch((error) => backgroundFailure("correo", error)), 2_000).unref();
// OBSERVATION_METRICS_REFRESH_V1 - el proceso que sirve /metrics refresca censo y alertas
// de cada empresa cada N minutos (OBSERVATION_METRICS_REFRESH_MINUTES=15), para Grafana.
if (processRole !== "worker" && Number(process.env.OBSERVATION_METRICS_REFRESH_MINUTES) > 0) {
  const { startObservationMetricsRefresh } = await import("./engine/observation/scheduler.ts");
  startObservationMetricsRefresh(db, async () => {
    const rows = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
    return Array.from(new Set(rows.map((r) => r.tenantId)));
  }, Number(process.env.OBSERVATION_METRICS_REFRESH_MINUTES) * 60_000);
}
// PROCESS_SPLIT_V2 - "worker" no debe servir HTTP. index.ts es el entry de
// API (y de "all"); para "worker" puro se usa worker-entry.ts. Si aun asi
// alguien lanza index.ts con role=worker, no levantamos HTTP para no mezclar
// los dos planos.
const serveHttp = processRole !== "worker";
// INDEX_RECOVER_TASKS_V1 - recuperar tareas running huerfanas.
void agent.recoverInterruptedTasks().then((n) => {
  if (n > 0) console.log(`[Laia] ${n} tareas recuperadas`);
});

// BACKUP_TENANT_SCHEDULER_V1 - backups por tenant independientes.
async function backupAllTenants(retentionDays: number): Promise<number> {
  const { runTenantBackup } = await import("./backup-tenant.ts");
  const tenants = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
  const unique = Array.from(new Set(tenants.map((t) => t.tenantId)));
  let ok = 0;
  for (const tenantId of unique) {
    try {
      const result = await runTenantBackup({ dataDir: config.dataDir, tenantId, retentionDays });
      const mb = (result.bytes / 1024 / 1024).toFixed(2);
      console.log(`[Laia] backup tenant ${tenantId}: ${mb} MB`);
      ok++;
    } catch (error) {
      console.warn(`[Laia] backup tenant ${tenantId} fallo: ${error instanceof Error ? error.message : error}`);
    }
  }
  return ok;
}

function startBackupScheduler(): () => void {
  const hours = config.backupIntervalHours ?? 0;
  if (!hours || hours <= 0) {
    console.log("Backup automatico desactivado (BACKUP_INTERVAL_HOURS=0).");
    return () => {};
  }
  const ms = hours * 60 * 60 * 1000;
  let running = false;
  const run = () => {
    if (running) return;
    running = true;
    void import("./backup.ts")
      .then((mod) =>
        mod.runBackup({
          retentionDays: config.backupRetentionDays ?? 0,
          // BACKUP_DATA_DIR_V1 - sin esto el backup busca /app/dist/.agente.
          dataDir: config.dataDir,
          databaseUrl: config.databaseUrl,
        }),
      )
      .then((result) => {
        const mb = (result.bytes / 1024 / 1024).toFixed(2);
        console.log(`[Laia] Backup automatico ok: ${result.outDir} (${mb} MB, ${result.pruned} antiguos borrados)`);
      })
      .catch((error) => backgroundFailure("automatic backup", error))
      .finally(() => {
        running = false;
      });
  };
  // Primer backup a los 30s de arrancar, luego cada `ms`.
  const first = setTimeout(run, 30_000);
  const timer = setInterval(run, ms);
  console.log(`Backup automatico cada ${hours}h (retencion ${config.backupRetentionDays ?? 0} dias).`);
  return () => {
    clearTimeout(first);
    clearInterval(timer);
  };
}

const stopBackupScheduler = startBackupScheduler();

// INDEX_ROLLBACK_CHECK_V1 - si hay un rollback solicitado, avisar al arranque.
{
  const { hasRollbackRequested, listGoodReleases } = await import("./rollback.ts");
  if (await hasRollbackRequested(config.dataDir)) {
    const releases = await listGoodReleases(config.dataDir);
    console.warn(
      `[Laia] ROLLBACK_REQUESTED detectado. Ultimas releases buenas: ${releases.slice(0, 3).map((r) => r.stamp).join(", ") || "ninguna"}`,
    );
  }
}

// DEFERRED_ACTIONS_WIRE_V1 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â instancia ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Âºnica de DeferredActions y tick.
// Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
// El tick corre cada segundo, pero solo ejecuta lo que ya venciÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â³.
// STORE_DEFERRED_WIRE_V1 - store persistente.
const { DeferredActions, StoreDeferredStore } = await import("./actions-deferred.ts");
const deferredStore = new StoreDeferredStore(db);
const deferred = new DeferredActions(
  deferredStore,
  // DEFERRED_EMPTY_CALLBACK_V1 - este callback no despacha nada todavia. Antes
  // no devolvia recibo y el tick marcaba la accion como `executed`: exito falso
  // que ademas se emitia al bus. Ahora devuelve recibo negativo y queda `failed`
  // con su motivo hasta que exista el despacho real (campaña 14).
  async (_owner: string, _actionId: string) => ({ executed: false, reason: "deferred_dispatch_unwired" }),
  (type, payload) => {
    void bus.emit("system", "system.maintenance", { kind: "system", id: "deferred" }, {
      deferredType: type,
      ...payload,
    });
  },
  {
    windowMs: Number(process.env.DEFERRED_ACTION_WINDOW_MS ?? "8000"),
    dualAt: process.env.DEFERRED_ACTION_DUAL_AT
      ? Number(process.env.DEFERRED_ACTION_DUAL_AT)
      : null,
  },
);
// EVENTS_CONSUMERS_WIRE_V1 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â arranca los 3 consumidores del bus.
  // Ver: docs/audits/08-bus-de-eventos/roadmap.md ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â§8
  // ("3 consumidores reales ademÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡s de ReactionEngine").
  const { startMetricsConsumer } = await import("./engine/events/consumers/metrics.ts");
  const { startAuditConsumer } = await import("./engine/events/consumers/audit.ts");
  const { startNotificationsConsumer } = await import("./engine/events/consumers/notifications.ts");
  // EVENTS_CONSUMERS_DYNAMIC_OWNERS_V1 - itera owners activos via scan.
  const ownersWithConsumers = await db
    .scan<{ tenantId: string }>("tenant-membership", 100)
    .then((rows) => rows.map((r) => r.value.tenantId).filter((v) => typeof v === "string" && v.length > 0))
    .catch(() => [] as string[]);
  if (ownersWithConsumers.length === 0) ownersWithConsumers.push("local-user", "system");
  const metricsConsumer = startMetricsConsumer(ownersWithConsumers);
  const auditConsumer = startAuditConsumer(ownersWithConsumers, db);
  const notificationsConsumer = startNotificationsConsumer(ownersWithConsumers, db, agent.browserNotice);
  // REACCIONES_SENCILLAS_V1 - solo proponen: ni crean trabajos ni llaman a ningún modelo.
  const { subscribeToBus } = await import("./engine/reactions/engine.ts"), { globalSubscribers: sucesos } = await import("./engine/events/subscriber.ts");
  const reactions = subscribeToBus(sucesos, agent.reactions);

  // ALERTS_WIRE_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â instancia AlertService, registra las alertas y arranca.
const { AlertService, LogAlertHandler, PersonAlertHandler } = await import("./alerts/service.ts");
const { buildAlertDefinitions, createAlertSnapshotReader } = await import("./alerts/definitions.ts");
const { globalCircuits: alertCircuits } = await import("./engine/circuit-breaker.ts");
const { globalMetrics: alertMetrics } = await import("./metrics/registry.ts");
const alerts = new AlertService([new LogAlertHandler(), new PersonAlertHandler(
  async () => (await personas()).filter((p) => p.dirige && p.tenantId === CANONICAL_TENANT_ID),
  (p, title, body, key) => runInTenantScope({ tenantId: p.tenantId, actorId: p.id }, () => agent.notify(p.id, title, body, undefined, key)))], 30_000, db);
for (const def of buildAlertDefinitions({
  metricsSnapshot: createAlertSnapshotReader(db, alertMetrics, alertCircuits,
    () => config.taskWorkerEnabled && processRole !== "api" ? agent.worker.running : undefined),
})) {
  alerts.register(def);
}
alerts.start();

// KERNEL_LISTENERS_V2 - los listeners del kernel se registran una sola vez en
// createApp (registerKernelListeners), no aqui, para que tests y despliegues
// tengan el mismo comportamiento.
{
  const kernelInstance = (agent as unknown as { kernel?: import("./kernel/index.ts").Kernel }).kernel;
  if (kernelInstance) {
    // EVENTS_CONSUMERS_WIRE_STATE_V1
    const { startVerificationDisagreementConsumer } = await import("./engine/events/consumers/verification-disagreement.ts");
    const { startStateChangedConsumer } = await import("./engine/events/consumers/state-changed.ts");
    const { startStateDeniedConsumer } = await import("./engine/events/consumers/state-denied.ts");
    const vdConsumer = startVerificationDisagreementConsumer(ownersWithConsumers, db);
    const scConsumer = startStateChangedConsumer(ownersWithConsumers, db);
    const sdConsumer = startStateDeniedConsumer(ownersWithConsumers, db);
    process.on("SIGTERM", () => { vdConsumer.stop(); scConsumer.stop(); sdConsumer.stop(); });
    // STATE_CHANGED_CONSUMER_INDEX_EXPORT_V1
    process.on("SIGINT", () => { vdConsumer.stop(); scConsumer.stop(); sdConsumer.stop(); });
    // KERNEL_META_HINTS_CLEANUP_WIRE_V1
    const metaHintsCleanup = setInterval(() => {
      void (async () => {
        try {
          const { MetaHintsStore } = await import("./engine/feedback/meta-hints-store.ts");
          const store = new MetaHintsStore(db);
          for (const tenantId of ownersWithConsumers) {
            await store.purgeOlderThan(tenantId, 10 * 60 * 1000).catch(() => 0);
          }
        } catch (error) { backgroundFailure("limpieza de pistas", error); }
      })();
    }, 5 * 60 * 1000);
    metaHintsCleanup.unref?.();

    // RETENTION_PURGE_SCHEDULE_V1
    const retentionPurge = setInterval(() => {
      void (async () => {
        try {
          const { purgeKernelRetention } = await import("./engine/events/retention-purge.ts");
          await purgeKernelRetention(db, {
            "kernel-thought-index": 180,
            "kernel-turn-index": 180,
            "kernel-audit-index": 365,
            "meta-hints": 30,
          });
        } catch (error) { backgroundFailure("limpieza por antigüedad", error); }
      })();
    }, 60 * 60 * 1000);
    retentionPurge.unref?.();
  }
}
const deferredTick = setInterval(() => {
  void deferred.tick().catch((error) => backgroundFailure("deferred tick", error));
}, 1000);
deferredTick.unref?.();

const server = serveHttp
  ? serve({ fetch: app.fetch, port: config.port, hostname: config.host }, () =>
      console.log(`Laia ${config.mode} API ready at ${config.publicUrl}`),
    )
  : null;
const closeLiveStreams = server ? trackLiveStreams(server as import("node:http").Server) : () => {};
void verifyAuditChains().catch((error) => backgroundFailure("audit chain", error));
// VOZ_PROPIA_V1 y VOZ_DIRECTA_V1 - el dictado y las voces en directo entran por aquí con su pase; nada más admite WebSocket.
const directKey = vozDirectaKey();
if (server && config.ownEar) attachOwnEar(server as import("node:http").Server, config.ownEar, undefined, directKey ? [DIRECT_PATH] : []);
if (server && directKey) attachVozDirecta(server as import("node:http").Server, { key: directKey, alone: !config.ownEar });
const shutdown = () => {
  stopVigilancia();
  alerts.stop();
  reactions.stop();
  kernelTelemetry.stop();
  stopBackupScheduler();
  // SHUTDOWN_CLEAR_DEFERRED_V1 - el intervalo de 1 s no se paraba nunca: tras
  // `db.close()` seguia despertando y escribiendo contra el pool cerrado, que es
  // el "Cannot use a pool after calling end on the pool" de cada redeploy.
  clearInterval(deferredTick);
  const DRAIN_MS = Number(process.env.SHUTDOWN_DRAIN_MS ?? "10000") || 10000;
  const forceExit = setTimeout(() => { console.warn("[Laia] shutdown drain timeout"); process.exit(1); }, DRAIN_MS);
  forceExit.unref?.();
  server?.close(() => {
    void agent
      .stop()
      .then(() => db.close())
      .then(() => { clearTimeout(forceExit); process.exit(0); })
      .catch(() => process.exit(1));
  });
  closeLiveStreams();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);