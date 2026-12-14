// OBSERVATORIO_V1 - los treinta dominios de la Biopsia-30 (docs/legacy/docs/biopsia-30/INDICE.md)
// mapeados a rutas de codigo. Un fichero puede pertenecer a varios dominios. Ajustar aqui
// cuando el codigo se mueva: el informe avisa de los ficheros que no caen en ningun dominio.
export interface Domain { id: string; title: string; agent: string; paths: RegExp[] }
const S = "apps/server/src/", E = S + "engine/", W = "apps/web/src/";
const p = (...xs: string[]) => xs.map((x) => new RegExp("^" + x.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")));
export const DOMAINS: Domain[] = [
  { id: "01", agent: "AG1", title: "Kernel axiomático e invariantes", paths: p(S + "kernel/", S + "kernel-routes.ts", "packages/domain/src/kernel") },
  { id: "02", agent: "AG1", title: "Identidad, autenticación, autoridad y PDP", paths: p(E + "authz/", E + "auth/", S + "auth", S + "oauth-login.ts", S + "tenant-principal.ts", S + "middleware/", E + "security-v2/") },
  { id: "03", agent: "AG1", title: "Propuestas, decisiones, aprobaciones y recibos", paths: p(E + "authority/", S + "actions", "packages/domain/src/operation-", E + "provenance.ts", E + "audit-trail/") },
  { id: "04", agent: "AG2", title: "Runtime, jobs, ejecución durable y recuperación", paths: p(E + "worker.ts", E + "execution/", E + "dead-letter.ts", E + "retry.ts", E + "idempotency.ts", E + "circuit-breaker.ts", S + "worker-entry.ts", E + "transaction.ts", E + "state-machines.ts") },
  { id: "05", agent: "AG2", title: "Bus de eventos, causalidad y comunicación", paths: p(E + "events/", S + "events-routes.ts", E + "reactions/") },
  { id: "06", agent: "AG2", title: "Fast, conversación y continuidad", paths: p(E + "conversation.ts", E + "cognition/v2/runtime.ts", E + "cognition/v2/chat-agent.ts", E + "cognition/v2/human-turns.ts", E + "cognition/v2/presenter.ts", S + "threads-routes.ts", W + "components/chat") },
  { id: "07", agent: "AG3", title: "Slow, deliberación y propuestas cognitivas", paths: p(E + "cognition/v2/slow", E + "cognition/v2/workers.ts", E + "authority/slow-proposals.ts", S + "cognition-worker-entry.ts") },
  { id: "08", agent: "AG3", title: "JEV, metacognición y habilidades cognitivas", paths: p(E + "cognition/v2/jev-", E + "cognition/v2/experience.ts", E + "cognition/v2/meta-receipt.ts") },
  { id: "09", agent: "AG3", title: "Memorias, memoria longitudinal y aprendizaje", paths: p(E + "memory.ts", E + "cognition/v2/memory.ts", E + "cognition/v2/longitudinal/", E + "cognition/v2/receipt-memory.ts", E + "learning", E + "feedback/") },
  { id: "10", agent: "AG4", title: "Global Attention Workspace y contexto", paths: p(E + "context/", E + "cognition/v2/attention.ts", E + "cognition/v2/context.ts", S + "kernel/context/") },
  { id: "11", agent: "AG4", title: "RAG, embeddings, ingesta y recuperación", paths: p(E + "rag.ts", E + "embeddings.ts", E + "cognition/v2/rag.ts", S + "rag-routes.ts", S + "files.ts", S + "document-read-routes.ts") },
  { id: "12", agent: "AG4", title: "Grafo polimórfico y propagación", paths: p(E + "cognition/v2/graph", S + "kernel/graph/", E + "business/graph.ts", E + "cognition/v2/projector.ts") },
  { id: "13", agent: "AG5", title: "Observer, feedback y MetaHints", paths: p(E + "observer/", E + "learning/observer.ts", E + "context/meta-hints-prompt.ts") },
  { id: "14", agent: "AG5", title: "Pattern Factory y aprendizaje procedimental", paths: p(E + "execution/pattern-", E + "learning.ts") },
  { id: "15", agent: "AG5", title: "Representaciones, intención y selección contextual", paths: p(E + "cognition/v2/representation-", E + "cognition/v2/professional-prompt.ts", E + "cognition/v2/prompts.ts") },
  { id: "16", agent: "AG6", title: "Compilador empresarial, C9 y BuildApplier", paths: p(E + "build-applier.ts", E + "capabilities/domain-publication.ts", E + "business/company-schema", S + "company-routes.ts") },
  { id: "17", agent: "AG6", title: "FRACTAL, AGNTES e identidades profesionales", paths: p(E + "actors/", E + "agents/", E + "capabilities/professional-", S + "kernel/personas-bootstrap.ts", E + "assignments/") },
  { id: "18", agent: "AG6", title: "Objetivos, planificación y replanificación", paths: p(E + "planner/", E + "orchestrator/", E + "task-plans.ts") },
  { id: "19", agent: "AG7", title: "Agenda, scheduler, recurrencias y disparadores", paths: p(E + "sop-triggers.ts", E + "automation-thread.ts", E + "workspace/", S + "workspace.ts") },
  { id: "20", agent: "AG7", title: "Mi Empresa, documentos y estado empresarial", paths: p(E + "business", S + "business-routes.ts", W + "workspaces/company-v2/", W + "workspaces/documents-explorer/", E + "tenant-records.ts") },
  { id: "21", agent: "AG7", title: "SOPs, intérprete de procedimientos y pipelines", paths: p(E + "sop-executor.ts", E + "authority/procedure.ts", E + "execution/sop-fence.ts", S + "chat-sop-catalog-routes.ts", E + "capabilities/professional-sops.ts") },
  { id: "22", agent: "AG8", title: "Skills, registro de capacidades y CapabilityRunner", paths: p(E + "capabilities/registry.ts", E + "capabilities/package-", E + "execution/capability-", E + "skills/", S + "skills/", "packages/domain/src/capability") },
  { id: "23", agent: "AG8", title: "Repos hijos, SDK, paquetes y autoinstalación", paths: p(S + "capability-installations.ts", E + "capabilities/bootstrap.ts", E + "capabilities/child-", E + "capabilities/", "scripts/capability-pins.ts") },
  { id: "24", agent: "AG8", title: "Conectores, APIs, MCP, Composio y OAuth", paths: p("packages/integrations/", S + "google-auth.ts", S + "gmb-routes.ts", E + "whatsapp", S + "whatsapp-routes.ts", "packages/workspaces/") },
  { id: "25", agent: "AG9", title: "Computer, sandboxes y ejecución remota", paths: p(S + "computer", S + "browser", "apps/computer/", "apps/worker/") },
  { id: "26", agent: "AG9", title: "Agntia Code y motores de programación", paths: p(S + "code/", E + "execution/code-run.ts", E + "cognition/v2/code-work.ts", W + "workspaces/code-v1/") },
  { id: "27", agent: "AG9", title: "Chat universal, voz, avatar y canales", paths: p(E + "voice-v2/", S + "voice-routes.ts", W + "workspaces/chat-transversal-v3/", W + "workspaces/comunicaciones/", S + "notifications-stream.ts") },
  { id: "28", agent: "AG10", title: "Superficies, workspaces y aplicaciones", paths: p(W + "workspaces/", W + "components/", E + "views/", E + "workspaces/") },
  { id: "29", agent: "AG10", title: "Persistencia, multitenancy y RLS", paths: p(S + "db", S + "tenant-scope.ts", E + "tenant.ts", S + "kernel/tenancy/", E + "cognition/v2/rls.ts", E + "cognition/v2/storage.ts", S + "backup", S + "rollback.ts") },
  { id: "30", agent: "AG10", title: "Observabilidad, telemetría y supervisión", paths: p(E + "observation/", E + "observability/", E + "metrics/", S + "metrics", S + "log.ts", S + "alerts/", W + "workspaces/observability-v1/", "scripts/observe/") },
];
export const domainsOf = (file: string) => DOMAINS.filter((d) => d.paths.some((r) => r.test(file)));
