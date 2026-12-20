import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type {
  AgentArtifact,
  AgentMemory,
  Project,
  ProjectBlock,
  ProjectStatus,
} from "../../../packages/domain/src/agent.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { globalPresence } from "./engine/presence.ts";
import type { AuthzDeps } from "./engine/authz/pdp.ts";

const blockSchema: z.ZodType<ProjectBlock> = z.object({
  id: z.string().min(1).max(100).default(() => randomUUID()),
  type: z.enum(["text", "heading", "checklist", "timeline", "note"]),
  text: z.string().max(10000),
  checked: z.boolean().optional(),
  date: z.string().max(40).optional(),
});

const statusSchema: z.ZodType<ProjectStatus> = z.enum([
  "active",
  "paused",
  "completed",
  "archived",
]);

export function projectRoutes(
  db: Store | TenantScopedStore,
  authz?: AuthzDeps,
) {
  const app = new Hono<{ Variables: { owner: string } }>();
  // Preserve the full observed record, including fields added by concurrent writers.
  const saveExisting = async (owner: string, before: Project, after: Project): Promise<Project> => {
    const saved = await db.compareAndSwapExact<Project>(owner, "projects", before.id, {...before}, {...after});
    if (!saved) throw new AppError("Project changed; reload before editing", 409);
    return saved;
  };

  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/", async (c) => {
    const owner = c.get("owner");
    const projects = await db.list<Project>(owner, "projects");
    return c.json(projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/", async (c) => {
    const owner = c.get("owner");
    const body = z
      .object({
        name: z.string().trim().min(1).max(200),
        clientId: z.string().max(200).optional(),
        description: z.string().max(4000).default(""),
        tags: z.array(z.string().max(60)).max(30).default([]),
      })
      .parse(await c.req.json());
    const now = new Date().toISOString();
    const project: Project = {
      id: randomUUID(),
      name: body.name,
      ...(body.clientId ? { clientId: body.clientId } : {}),
      description: body.description,
      status: "active",
      tags: body.tags,
      blocks: [],
      linkedMemoryIds: [],
      linkedArtifactIds: [],
      createdAt: now,
      updatedAt: now,
    };
    await db.put(owner, "projects", project);
    // Vincula memorias existentes cuyo texto/tags contengan el name del proyecto.
    const memories = await db.list<AgentMemory>(owner, "memories");
    const needle = project.name.trim().toLowerCase();
    if (needle.length >= 3) {
      const matched = memories.filter((m) =>
        `${m.text} ${(m.tags ?? []).join(" ")}`.toLowerCase().includes(needle),
      );
      if (matched.length) {
        const linked: Project = {
          ...project,
          linkedMemoryIds: matched.map((m) => m.id),
          updatedAt: new Date().toISOString(),
        };
        return c.json(await saveExisting(owner, project, linked), 201);
      }
    }
    return c.json(project, 201);
  });

  // PRESENCE_TOUCH_PROJECT_V1 â€” mismo patrÃ³n que threads.
  // Ver: docs/audits/04-multi-usuario-concurrente/miniaudit.md.
  app.post("/:id/presence", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const project = await db.get(owner, "projects", id);
    if (!project) throw new AppError("Project not found", 404);
    // PROJECTS_USER_HEADER_VALIDATE_V1
    const userId = c.req.header("x-user-id") ?? owner;
    const result = globalPresence.touch(userId, "project", id);
    return c.json(result);
  });

  // PRESENCE_LEAVE_PROJECT_V1 - desconexiÃ³n explÃ­cita.
  app.post("/:id/presence/leave", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const userId = c.req.header("x-user-id") ?? owner;
    globalPresence.leave(userId, "project", id);
    return c.json({ ok: true });
  });

  // PROJECT_CONFLICT_VERSION_V1 - GET /:id/conflict: version actual del otro.
  app.get("/:id/conflict", async (c) => {
    const owner = c.get("owner");
    const project = await db.get<Project>(owner, "projects", c.req.param("id"));
    if (!project) throw new AppError("Project not found", 404);
    return c.json({ current: (project as { version?: number }).version ?? null, updatedAt: project.updatedAt });
  });

  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const project = await db.get<Project>(owner, "projects", id);
    if (!project) throw new AppError("Project not found", 404);
    const [memories, artifacts] = await Promise.all([
      Promise.all(
        project.linkedMemoryIds.map((mid) => db.get<AgentMemory>(owner, "memories", mid)),
      ),
      Promise.all(
        project.linkedArtifactIds.map((aid) =>
          db.get<AgentArtifact>(owner, "agent-artifacts", aid),
        ),
      ),
    ]);
    return c.json({
      ...project,
      memories: memories.filter((m): m is AgentMemory => m !== null),
      artifacts: artifacts.filter((a): a is AgentArtifact => a !== null),
    });
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.patch("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    // PROJECTS_CAS_V1 â€” 409 si el proyecto cambiÃ³ desde que el cliente lo leyÃ³.
    // Ver: docs/audits/04-multi-usuario-concurrente/miniaudit.md.
    const rawBody = await c.req.json();
    const expected = z
      .object({ expectedUpdatedAt: z.iso.datetime({ offset: true }).optional() })
      .parse(rawBody);
    if (expected.expectedUpdatedAt !== undefined) {
      if (existing.updatedAt !== expected.expectedUpdatedAt) {
        // PROJECT_CONFLICT_DIFF_V2 - incluye current/expected + diff por campo.
        const diff: Record<string, { before: unknown; after: unknown }> = {};
        for (const key of Object.keys(existing)) {
          const before = (existing as unknown as Record<string, unknown>)[key];
          const after = (existing as unknown as Record<string, unknown>)[key];
          if (JSON.stringify(before) !== JSON.stringify(after)) {
            diff[key] = { before, after };
          }
        }
        throw new AppError(
          "Otro usuario ha modificado este proyecto. Recarga y vuelve a intentarlo.",
          409,
          // PROJECT_CONFLICT_DIFF_FIELDS_V1 - AppError.fields es Record<string,string>.
          { current: existing.updatedAt, expected: expected.expectedUpdatedAt, diff: JSON.stringify(diff) },
        );
      }
    }
    const patch = z
      .object({
        name: z.string().trim().min(1).max(200).optional(),
        clientId: z.string().max(200).nullable().optional(),
        description: z.string().max(4000).optional(),
        status: statusSchema.optional(),
        tags: z.array(z.string().max(60)).max(30).optional(),
      })
      .parse(await c.req.json());
    const updated: Project = {
      ...existing,
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.description !== undefined ? { description: patch.description } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
      updatedAt: new Date().toISOString(),
    };
    if (patch.clientId !== undefined) {
      if (patch.clientId === null && existing.clientId !== undefined) throw new AppError("Removing client reference requires an explicit atomic operation", 409);
      else if (patch.clientId !== null) updated.clientId = patch.clientId;
    }
    return c.json(await saveExisting(owner, existing, updated));
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.put("/:id/blocks", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    const body = z
      .object({
        blocks: z.array(blockSchema).max(500),
        expectedUpdatedAt: z.iso.datetime({ offset: true }).optional(),
      })
      .parse(await c.req.json());
    // PROJECTS_BLOCKS_CAS_V1 â€” 409 si los bloques cambiaron.
    // Ver: docs/audits/04-multi-usuario-concurrente/miniaudit.md.
    if (body.expectedUpdatedAt !== undefined && existing.updatedAt !== body.expectedUpdatedAt) {
      throw new AppError(
        "Otro usuario ha modificado estos bloques. Recarga y vuelve a intentarlo.",
        409,
      );
    }
    const updated: Project = {
      ...existing,
      blocks: body.blocks,
      updatedAt: new Date().toISOString(),
    };
    return c.json(await saveExisting(owner, existing, updated));
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/:id/link-memory", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    const body = z.object({ memoryId: z.string().min(1).max(200) }).parse(await c.req.json());
    const memory = await db.get<AgentMemory>(owner, "memories", body.memoryId);
    if (!memory) throw new AppError("Memory not found", 404);
    if (!existing.linkedMemoryIds.includes(body.memoryId)) {
      const updated: Project = {
        ...existing,
        linkedMemoryIds: [...existing.linkedMemoryIds, body.memoryId],
        updatedAt: new Date().toISOString(),
      };
      return c.json(await saveExisting(owner, existing, updated));
    }
    return c.json(existing);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/:id/unlink-memory", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    const body = z.object({ memoryId: z.string().min(1).max(200) }).parse(await c.req.json());
    const updated: Project = {
      ...existing,
      linkedMemoryIds: existing.linkedMemoryIds.filter((m) => m !== body.memoryId),
      updatedAt: new Date().toISOString(),
    };
    return c.json(await saveExisting(owner, existing, updated));
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/:id/link-artifact", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    const body = z.object({ artifactId: z.string().min(1).max(200) }).parse(await c.req.json());
    const artifact = await db.get<AgentArtifact>(owner, "agent-artifacts", body.artifactId);
    if (!artifact) throw new AppError("Artifact not found", 404);
    if (!existing.linkedArtifactIds.includes(body.artifactId)) {
      const updated: Project = {
        ...existing,
        linkedArtifactIds: [...existing.linkedArtifactIds, body.artifactId],
        updatedAt: new Date().toISOString(),
      };
      return c.json(await saveExisting(owner, existing, updated));
    }
    return c.json(existing);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/:id/unlink-artifact", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const existing = await db.get<Project>(owner, "projects", id);
    if (!existing) throw new AppError("Project not found", 404);
    const body = z.object({ artifactId: z.string().min(1).max(200) }).parse(await c.req.json());
    const updated: Project = {
      ...existing,
      linkedArtifactIds: existing.linkedArtifactIds.filter((a) => a !== body.artifactId),
      updatedAt: new Date().toISOString(),
    };
    return c.json(await saveExisting(owner, existing, updated));
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/:id", async (c) => {
    const owner = c.get("owner");
    await db.remove(owner, "projects", c.req.param("id"));
    return c.json({ ok: true });
  });

  return app;
}