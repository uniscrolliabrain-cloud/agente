// Un servidor de verdad, en su propio proceso, para poder matarlo a mitad.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { testConfig } from "../helpers/config.ts";
import { Proveedor } from "./escena.ts";

const [databaseUrl, dir, what, token, path, body] = process.argv.slice(2) as [string, string, string, string?, string?, string?];
const db = await createStore({ databaseUrl }), server = await createApp(db, testConfig({ dataDir: join(dir, "hijo") }));
await new Proveedor(dir).instala(server);
const muere = () => process.kill(process.pid, "SIGKILL");
if (what === "trabaja") { for (let i = 0; i < 8; i++) await server.agent.worker.tick(); process.exit(0); }
// Muere con la decisión guardada y la tarea todavía sin soltar.
if (what === "antes-de-soltar") server.agent.releaseOperation = async () => { muere(); await new Promise(() => {}); };
const r = await server.app.request(path!, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: body! });
appendFileSync(join(dir, "respuesta"), `${r.status}`);
muere();
