// SEED_SOPS_AGENCY_V1 - publica las SOPs de la agencia en un API ya arrancado.
//
// Las definiciones viven en clientes/agntia/sops.ts (tipadas y validadas con el
// schema del dominio). Este script solo las envia: asi el seed y el bootstrap
// del tenant no pueden divergir, que es lo que pasaba cuando el catalogo estaba
// duplicado dentro de este fichero.
//
// Uso:
//   AGENTE_URL=http://localhost:8787 pnpm exec tsx scripts/seed-sops-agency.ts
//   ... scripts/seed-sops-agency.ts --ensayo     (muestra el plan y no escribe)
//
// Carga en una empresa que ya existe: solo crea las recetas que faltan. Las que
// ya existen no se tocan nunca, para no pisar lo que el fundador haya editado en
// el panel. --ensayo imprime qué se crearía y qué se salta, sin enviar nada.
//
// Autenticacion: AGENTE_ACCESS_KEY (modo live, POST /api/session) o
// AGENTE_EMAIL + AGENTE_PASSWORD (login normal). Sin una de las dos, el
// script sale en vez de adivinar.

import { agencySops } from "../clientes/agntia/sops.ts";
import { planificarCargaSops } from "./lib/sops-seed-plan.ts";

const ensayo = process.argv.slice(2).includes("--ensayo") || process.argv.slice(2).includes("--dry-run");

const base = process.env.AGENTE_URL ?? "http://localhost:8787";
const headersJson = { "content-type": "application/json" };

async function login(): Promise<string> {
  const accessKey = process.env.AGENTE_ACCESS_KEY;
  if (accessKey) {
    const res = await fetch(`${base}/api/session`, {
      method: "POST",
      headers: headersJson,
      body: JSON.stringify({ accessKey }),
    });
    if (!res.ok) throw new Error(`POST /api/session -> ${res.status} ${await res.text()}`);
    return ((await res.json()) as { token: string }).token;
  }
  const email = process.env.AGENTE_EMAIL;
  const password = process.env.AGENTE_PASSWORD;
  if (email && password) {
    const res = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: headersJson,
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(`POST /api/auth/login -> ${res.status} ${await res.text()}`);
    return ((await res.json()) as { token: string }).token;
  }
  throw new Error("Define AGENTE_ACCESS_KEY o AGENTE_EMAIL + AGENTE_PASSWORD.");
}

const token = await login();
const auth = { ...headersJson, authorization: `Bearer ${token}` };

const existingRes = await fetch(`${base}/api/sops`, { headers: auth });
if (!existingRes.ok) throw new Error(`GET /api/sops -> ${existingRes.status}`);
const existing = (await existingRes.json()) as Array<{ id: string }>;
const plan = planificarCargaSops(existing, agencySops);
if (ensayo) {
  for (const sop of plan.crear) console.log(`crear  ${sop.id}`);
  for (const id of plan.existentes) console.log(`skip   ${id} (no se toca)`);
  console.log(`\n[ensayo] ${plan.crear.length} por crear, ${plan.existentes.length} existentes sin tocar, ${agencySops.length} total`);
  process.exit(0);
}

let created = 0;
let failed = 0;
for (const sop of plan.crear) {
  const res = await fetch(`${base}/api/sops`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify(sop),
  });
  if (!res.ok) {
    console.error(`FAIL   ${sop.id}: ${res.status} ${await res.text()}`);
    failed++;
    continue;
  }
  console.log(`create ${sop.id}`);
  created++;
}
for (const id of plan.existentes) console.log(`skip   ${id}`);

console.log(`\n${created} created, ${plan.existentes.length} skipped, ${failed} failed, ${agencySops.length} total`);
if (failed > 0) process.exitCode = 1;
