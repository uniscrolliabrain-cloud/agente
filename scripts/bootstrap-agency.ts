// BOOTSTRAP_AGENCY_CLI_V2 - alta de una empresa de clientes/<slug> en un deployment.
//
// Cada empresa vive en su carpeta:
//   clientes/<slug>/agency.json      perfil, tono, limites y schema de negocio
//   clientes/<slug>/sops.ts          export `sops` (o `agencySops`)
//   clientes/<slug>/team.json        profesionales con sus SOPs
//   --humans=<ruta>                  humanos con email y rol. Vive fuera de este
//                                    repo publico (agntiapro-tenant/instalacion/humanos)
//   clientes/<slug>/personas/<id>/persona.json
//
// Uso:
//   pnpm bootstrap:agency --profile=clientes/agntia/agency.json --plan
//   pnpm bootstrap:agency --profile=clientes/agntia-sevende/agency.json \
//     --humans=../agntiapro-tenant/instalacion/humanos/agntia-sevende.json --create-users
//   pnpm bootstrap:agency --admin=tu@agntiapro.com            (owner distinto del de team.json)
//   pnpm bootstrap:agency --profile=... --force               (reescribe las SOPs)
//
// --plan valida la carpeta entera y dice que haria, sin abrir la base.
// --create-users da de alta a los humanos que aun no existen, con contrasena
// aleatoria e inutilizable: entran con su proveedor OAuth, igual que en el login.
// Requiere el API parado si usas PGlite: el proceso abre la misma base.
// No imprime secretos.

import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { createStore } from "../apps/server/src/db.ts";
import { UserService } from "../apps/server/src/users.ts";
import { readConfig } from "../apps/server/src/config.ts";
import { agentPersonaSchema } from "../packages/domain/src/agent-persona.ts";
import { sopSchema, type SOP } from "../packages/domain/src/sop.ts";
import { bootstrapAgency, type AgencyProfile } from "./lib/agency-bootstrap.ts";
import { SPRINT_SOP } from "../apps/server/src/engine/agents/personas/sprint-sop.ts";

// TEAM_MANIFEST_V1 - quien trabaja en la empresa. Los profesionales preparan;
// solo los humanos aprueban.
const humanSchema = z
  .object({
    email: z.string().email(),
    name: z.string().min(1).max(120),
    role: z.enum(["owner", "admin", "member"]),
    responsibility: z.string().max(300).optional(),
  })
  .strict();
export const humansSchema = z.array(humanSchema).min(1).max(50).superRefine((humans, ctx) => {
  if (humans.filter((human) => human.role === "owner").length !== 1) {
    ctx.addIssue({ code: "custom", message: "hace falta exactamente un owner" });
  }
  const emails = humans.map((human) => human.email.toLowerCase());
  if (new Set(emails).size !== emails.length) ctx.addIssue({ code: "custom", message: "emails repetidos" });
});
export type Human = z.infer<typeof humanSchema>;

export const teamSchema = z
  .object({
    personas: z
      .array(
        z
          .object({
            id: z.string().min(1).max(80),
            sopIds: z.array(z.string().min(1)).max(100),
          })
          .strict(),
      )
      .max(30),
  })
  .strict()
  .superRefine((team, ctx) => {
    const ids = team.personas.map((persona) => persona.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "profesionales repetidos en team.json" });
  });
export type Team = z.infer<typeof teamSchema>;

export interface CompanyFolder {
  dir: string;
  profile: AgencyProfile;
  sops: SOP[];
  team: Team;
  personas: Array<{ persona: z.infer<typeof agentPersonaSchema>; sopIds: string[] }>;
}

/** Lee y valida la carpeta completa de una empresa antes de tocar la base. */
export async function loadCompanyFolder(profilePath: string): Promise<CompanyFolder> {
  const dir = dirname(resolve(profilePath));
  const profile = JSON.parse(await readFile(resolve(profilePath), "utf8")) as AgencyProfile;
  const slug = dir.split("/").pop();
  if (profile.tenantId !== slug) {
    throw new Error(`agency.json: tenantId ${profile.tenantId} no coincide con la carpeta ${slug}`);
  }
  const mod = (await import(pathToFileURL(resolve(dir, "sops.ts")).href)) as {
    sops?: SOP[];
    agencySops?: SOP[];
  };
  const catalog = (mod.sops ?? mod.agencySops ?? []).map((sop) => sopSchema.parse(sop));
  if (!catalog.length) throw new Error(`${dir}/sops.ts no exporta ninguna SOP`);
  const team = teamSchema.parse(JSON.parse(await readFile(resolve(dir, "team.json"), "utf8")));
  // El procedimiento nativo de sprints entra solo en las empresas cuyo equipo lo usa.
  const usesSprints = team.personas.some((persona) => persona.sopIds.includes(SPRINT_SOP.id));
  const sops = !usesSprints || catalog.some((sop) => sop.id === SPRINT_SOP.id) ? catalog : [...catalog, sopSchema.parse(SPRINT_SOP)];
  const known = new Set(sops.map((sop) => sop.id));
  const personas = await Promise.all(
    team.personas.map(async ({ id, sopIds }) => {
      const missing = sopIds.filter((sopId) => !known.has(sopId));
      if (missing.length) throw new Error(`${slug}/${id}: SOPs inexistentes ${missing.join(", ")}`);
      const raw = JSON.parse(await readFile(resolve(dir, "personas", id, "persona.json"), "utf8"));
      const parsed = agentPersonaSchema.safeParse(raw);
      if (!parsed.success) {
        throw new Error(`${slug}/${id}: persona invalida (${parsed.error.issues[0]?.path.join(".")}: ${parsed.error.issues[0]?.message})`);
      }
      if (parsed.data.id !== id) throw new Error(`${slug}/${id}: el id de persona.json es ${parsed.data.id}`);
      return { persona: parsed.data, sopIds };
    }),
  );
  for (const sop of sops) {
    if (sop.assignedTo && !team.personas.some((persona) => persona.id === sop.assignedTo)) {
      throw new Error(`${slug}: la SOP ${sop.id} se asigna a ${sop.assignedTo}, que no esta en team.json`);
    }
  }
  return { dir, profile, sops, team, personas };
}

async function main() {
  const args = new Map(
    process.argv.slice(2).map((arg) => {
      const [key, value = "true"] = arg.replace(/^--/, "").split("=");
      return [key, value] as const;
    }),
  );
  const profilePath = resolve(args.get("profile") ?? "clientes/agntia/agency.json");
  const company = await loadCompanyFolder(profilePath);
  const humansPath = args.get("humans");
  const declared: Human[] = humansPath
    ? humansSchema.parse(JSON.parse(await readFile(resolve(humansPath), "utf8")))
    : [];
  const ownerEmail = (args.get("admin") ?? declared.find((human) => human.role === "owner")?.email ?? "")
    .toLowerCase()
    .trim();
  if (!ownerEmail) throw new Error("Falta el owner: --humans=<ruta> o --admin=<email>.");
  const humans: Human[] = declared.length
    ? declared.map((human) =>
        human.role === "owner" ? { ...human, email: ownerEmail } : { ...human, email: human.email.toLowerCase() },
      )
    : [{ email: ownerEmail, name: ownerEmail.split("@")[0]!, role: "owner" }];

  if (args.get("plan") === "true" || args.get("dry-run") === "true") {
    console.log(`[plan] empresa ${company.profile.tenantId} (${company.profile.displayName})`);
    for (const human of humans) console.log(`[plan]   humano ${human.role.padEnd(6)} ${human.email}`);
    for (const { persona, sopIds } of company.personas) {
      console.log(`[plan]   profesional ${persona.id.padEnd(10)} ${sopIds.join(", ")}`);
    }
    console.log(`[plan]   SOPs ${company.sops.length}: ${company.sops.map((sop) => sop.id).join(", ")}`);
    console.log(`[plan]   entidades: ${(company.profile.businessSchema?.entities ?? []).map((e) => e.type).join(", ") || "schema de agencia"}`);
    return;
  }

  const config = readConfig();
  const db = await createStore({ dataDir: `${config.dataDir}/postgres`, databaseUrl: config.databaseUrl });
  try {
    const users = new UserService(db);
    const resolved = new Map<string, string>();
    for (const human of humans) {
      let user = await users.getByEmail(human.email);
      if (!user && args.get("create-users") === "true") {
        user = await users.create({
          email: human.email,
          name: human.name,
          password: randomBytes(32).toString("base64url"),
          role: "user",
        });
        console.log(`  usuario creado              ${human.email}`);
      }
      if (!user) {
        throw new Error(`No existe ${human.email}. Repite con --create-users o que entre una vez con OAuth.`);
      }
      resolved.set(human.email, user.id);
    }
    const ownerId = resolved.get(ownerEmail)!;
    const result = await bootstrapAgency(db, config, ownerId, company.profile, {
      sops: company.sops,
      personas: company.personas,
      ownerEmail,
      members: humans
        .filter((human) => human.role !== "owner")
        .map((human) => ({ userId: resolved.get(human.email)!, role: human.role as "admin" | "member" })),
      // --force reescribe las SOPs que ya existan (perderas las ediciones del panel).
      overwriteSops: args.get("force") === "true",
    });
    const counts = new Map<string, number>();
    for (const action of result.actions) {
      const key = `${action.kind}:${action.action}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    console.log(`Empresa ${result.tenantId} lista para ${ownerEmail} (owner ${result.owner}).`);
    for (const [key, value] of counts) console.log(`  ${key.padEnd(32)} ${value}`);
    console.log("\nReinicia el API para que cargue los profesionales instalados.");
  } finally {
    await db.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
