// TURN_PORTS_V1 - qué tiene abierto la persona cuando habla: ejercicio del cuaderno,
// proyecto o memoria. La web propone referencias; aquí se resuelven contra el registro
// real, con los permisos vigentes. Nada de esto concede autoridad ni escribe.
import type { Store } from "../../../db.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import { withTenantRls } from "../../../db-rls.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { companyCategories } from "../../../../../../packages/domain/src/company-exercises.ts";
import { ConfirmedMethodStore } from "./longitudinal/method-store.ts";
import { notebookMethodSource } from "./longitudinal/notebook-method-source.ts";
import { notebookMethodKey, isNotebookMethodPurpose } from "./longitudinal/notebook-method-key.ts";
import type { TurnNavigation } from "./context.ts";
import type { TurnPromptPorts, TurnPromptSource } from "./professional-prompt.ts";
import type { CognitionV2Runtime } from "./runtime.ts";
import { digest } from "./storage.ts";

const SURFACES: Record<string, string> = {
  today: "Centro de mando", chat: "Chat", tasks: "Tareas", documents: "Documentos", projects: "Cartera de proyectos", "control-center": "Centro de control",
  memory: "Conocimiento", users: "Usuarios", team: "Equipo", workspace: "Workspaces", "centro-mando": "Analítica", whatsapp: "WhatsApp", operations: "Operaciones",
  "command-studio": "Estudio", apps: "Apps", formation: "Formación", company: "Mi Empresa", code: "Code", observability: "Observabilidad",
};
const exercises = new Map(companyCategories.flatMap(category => category.exercises.map(exercise => [exercise.id as string, { category, exercise }] as const)));

/** Screen and exercise in words, from the product's own catalogue. Null: not one of our screens. */
export function describeNavigation(navigation: Pick<TurnNavigation, "surfaceId" | "sectionId" | "exerciseId">): string | null {
  const surface = Object.hasOwn(SURFACES, navigation.surfaceId) ? SURFACES[navigation.surfaceId] : undefined;
  if (!surface) return null;
  const open = navigation.surfaceId === "company" && navigation.exerciseId ? exercises.get(navigation.exerciseId) : undefined;
  if (navigation.exerciseId && (!open || open.category.id !== navigation.sectionId)) return null;
  return open ? `${surface}, sección ${open.category.label}, ejercicio «${open.exercise.title}»` : surface;
}

type Project = { id: string; name: string; status?: string; description?: string; updatedAt: string; blocks?: { text?: string }[] };
export interface TurnPortsDependencies {
  db: Store;
  records: TenantScopedStore;
  cognition: CognitionV2Runtime;
  /** Current owner of the company: the only reader of its notebook. */
  isOwner(identity: CognitiveIdentity): Promise<boolean>;
}

export function createTurnPorts({ db, records, cognition, isOwner }: TurnPortsDependencies): { ports: TurnPromptPorts; methods: ConfirmedMethodStore } {
  const reader = {
    authorizeOwner: isOwner,
    readCurrent: async (identity: CognitiveIdentity, exerciseId: string) => {
      if (!exercises.has(exerciseId) || !await isOwner(identity)) return null;
      const page = await withTenantRls(db, identity.tenantId, () => db.get<{ id: string; tenantId: string; version: number; blocks: { id: string; text: string }[] }>(
        `${identity.tenantId}:${identity.tenantId}`, "company-notebook-pages", exerciseId));
      return page && page.id === exerciseId && page.tenantId === identity.tenantId && Number.isSafeInteger(page.version) && page.version > 0 && Array.isArray(page.blocks) ? page : null;
    },
  };
  const authorizeMethod = async (identity: CognitiveIdentity, purpose: string) => isNotebookMethodPurpose(purpose) && await isOwner(identity);
  const exact = notebookMethodSource(db, isOwner);
  const methods = new ConfirmedMethodStore(db, {
    authorizeFounder: authorizeMethod, authorizeRead: authorizeMethod,
    resolveSource: async (identity, request) => {
      const key = notebookMethodKey(request.documentId);
      if (key.methodId !== request.methodId || key.purpose !== request.purpose) return null;
      return exact(identity, { tenantId: identity.tenantId, documentId: request.documentId, revision: request.sourceRevision, blockId: request.blockId });
    },
    // Writing in another block saves a new page version. The method still stands while its own text does.
    readCurrentSource: notebookMethodSource(db, isOwner, { laterRevisions: true }),
  });

  const projectSource = async (identity: CognitiveIdentity, resource: { id: string; revision: string }): Promise<TurnPromptSource | null> => {
    const project = await records.get<Project>(identity.owner, "projects", resource.id);
    if (!project || project.id !== resource.id || project.updatedAt !== resource.revision) return null;
    const text = [`Proyecto: ${project.name}`, project.status ? `Estado: ${project.status}` : "", project.description ?? "", ...(project.blocks ?? []).map(b => b.text ?? "")].filter(Boolean).join("\n").slice(0, 4000);
    return { kind: "project", documentId: project.id, revision: project.updatedAt, fragmentId: "resumen", text, digest: digest([identity.tenantId, project.id, project.updatedAt, text]) };
  };
  const memorySource = async (identity: CognitiveIdentity, resource: { id: string; revision: string }): Promise<TurnPromptSource | null> => {
    const revision = Number(resource.revision);
    if (!Number.isSafeInteger(revision) || revision < 1) return null;
    const record = await cognition.context.resolve(identity, resource.id, revision);
    if (record?.kind !== "memory" || !record.body.trim()) return null;
    const text = `${record.title}\n${record.body}`.slice(0, 4000);
    return { kind: "cognitive-record", documentId: record.id, revision, fragmentId: "registro", text, digest: digest([identity.tenantId, record.id, revision, text]) };
  };
  const pageSources = async (identity: CognitiveIdentity, exerciseId: string, revision: number, blocks?: readonly string[]) =>
    (await cognition.preparedRag?.notebookPage(identity, { exerciseId, revision, ...(blocks ? { blocks } : {}) }, reader)) ?? [];

  const ports: TurnPromptPorts = {
    describe: describeNavigation,
    location: { resolve: async (identity, proposal) => {
      if (!describeNavigation(proposal) || proposal.workspaceId !== undefined) return null;
      const { surfaceId, sectionId, exerciseId, resource } = proposal;
      const located = { surfaceId, ...(sectionId ? { sectionId } : {}), ...(exerciseId ? { exerciseId } : {}), ...(resource ? { resource } : {}) };
      if (surfaceId === "company") {
        if (!exerciseId) return resource ? null : located;
        if (!await isOwner(identity)) return null;
        if (!resource) return located;
        const page = resource.id === exerciseId ? await reader.readCurrent(identity, exerciseId) : null;
        return page && String(page.version) === resource.revision ? located : null;
      }
      if (!resource) return located;
      if (surfaceId === "projects") return await projectSource(identity, resource) ? located : null;
      if (surfaceId === "memory") return await memorySource(identity, resource) ? located : null;
      return null;
    } },
    readMethod: async (identity, location) => {
      if (location.surfaceId !== "company" || !location.exerciseId) return null;
      const method = await methods.readCurrent(identity, notebookMethodKey(location.exerciseId));
      if (!method || method.source.documentId !== location.exerciseId) return null;
      return { methodId: method.methodId, purpose: method.purpose, revision: method.revision, documentId: method.source.documentId,
        sourceRevision: method.source.revision, fragmentId: method.source.blockId, sourceDigest: method.sourceDigest, text: method.text };
    },
    readSources: async (identity, navigation) => {
      const omitted = navigation.pinnedSources?.length ?? 0, { resource, selection } = navigation;
      let sources: TurnPromptSource[] = [];
      if (navigation.surfaceId === "company" && navigation.exerciseId && (selection || resource))
        sources = selection ? await pageSources(identity, navigation.exerciseId, Number(selection.revision), [selection.blockId]) : await pageSources(identity, navigation.exerciseId, Number(resource!.revision));
      else if (resource) { const one = navigation.surfaceId === "projects" ? await projectSource(identity, resource) : navigation.surfaceId === "memory" ? await memorySource(identity, resource) : null; if (one) sources = [one]; }
      return { sources, omitted: omitted + (selection && !sources.length ? 1 : 0) };
    },
    sourceCurrent: async (identity, source) => {
      const again = source.kind === "company-notebook" ? (await pageSources(identity, source.documentId, Number(source.revision), [source.fragmentId]))[0]
        : source.kind === "project" ? await projectSource(identity, { id: source.documentId, revision: String(source.revision) })
          : source.kind === "cognitive-record" ? await memorySource(identity, { id: source.documentId, revision: String(source.revision) }) : null;
      return again?.digest === source.digest;
    },
    sourcesCurrent: async (identity, sources) => {
      const pages = sources.filter(s => s.kind === "company-notebook"), first = pages[0];
      if (first) {
        // One open page per turn: one read proves all of its fragments.
        if (pages.some(s => s.documentId !== first.documentId || s.revision !== first.revision)) return false;
        const now = new Set((await pageSources(identity, first.documentId, Number(first.revision), pages.map(s => s.fragmentId))).map(s => s.digest));
        if (!pages.every(s => now.has(s.digest))) return false;
      }
      for (const source of sources) if (source.kind !== "company-notebook" && !await ports.sourceCurrent(identity, source)) return false;
      return true;
    },
  };
  return { ports, methods };
}
