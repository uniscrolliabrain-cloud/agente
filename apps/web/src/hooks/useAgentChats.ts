// Un chat por agente en la web: quién aparece en «Chats», cuál está abierto y cómo se pasa de uno a otro.
//
// UN_CHAT_POR_AGENTE_V1 - sustituye a la lista de conversaciones sueltas; estas se leen en la línea del tiempo de cada agente.
import { useCallback, useEffect, useMemo, useState } from "react";
import { AGENT_NAMES, CHAT_AGENTS, type AgentLine, type ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import { apiFetch, captureSession, isDemoSession } from "../api/client";
import { listAgentLines, type Thread } from "../api/threads";
import { professionalOf } from "../workspaces/agenda-v1/model";
import type { useThreads } from "./useThreads";

const LAST = "agntia.ultimo-agente";
/** El agente de una identidad publicada o de su nombre de trabajo. Sin nadie elegido, LAIA. */
export const agentOf = (id?: string | null): ChatAgent => CHAT_AGENTS.find((a) => a === (id ? professionalOf(id)?.id : "laia")) ?? "laia";
const last = (): ChatAgent | null => { try { return CHAT_AGENTS.find((a) => a === localStorage.getItem(LAST)) ?? null; } catch { return null; } };

export function useAgentChats(threads: ReturnType<typeof useThreads>, scope: string | null) {
  const [lines, setLines] = useState<{ scope: string; agents: AgentLine[] } | null>(null);
  const [able, setAble] = useState<{ scope: string; agents: ChatAgent[] } | null>(null);
  const active = threads.threads.find((t) => t.id === threads.activeId), agent = active?.agent ?? null;
  const version = threads.threads.map((t) => `${t.id}${t.updatedAt}`).join();

  useEffect(() => {
    if (!scope || !threads.loaded) return;
    const session = captureSession();
    // Al escribir no se pide en cada cambio: la lista solo enseña quién y cuándo.
    const timer = setTimeout(() => void listAgentLines().then(({ agents }) => { if (session.isCurrent()) setLines({ scope, agents }); }, () => undefined), 150);
    return () => clearTimeout(timer);
  }, [scope, threads.loaded, version]);
  useEffect(() => {
    if (!scope) return;
    if (isDemoSession()) { setAble({ scope, agents: [...CHAT_AGENTS] }); return; }
    const session = captureSession();
    void apiFetch<{ personas?: { personaId: string; chatSelectable?: boolean }[] }>("/api/agent-personas").then(({ personas = [] }) => {
      if (session.isCurrent()) setAble({ scope, agents: personas.filter((p) => p.chatSelectable).map((p) => agentOf(p.personaId)) });
    }, () => undefined);
  }, [scope]);
  useEffect(() => { if (agent) try { localStorage.setItem(LAST, agent); } catch { /* sin almacenamiento se abre LAIA */ } }, [agent]);

  const { open: openThread, loaded } = threads;
  const open = useCallback((who: ChatAgent, fresh = false) => openThread(who, fresh), [openThread]);
  /** Filas para «Chats»: un agente, una fila. LAIA siempre; los demás, si se puede hablar con ellos o ya hay algo hablado. */
  const rows = useMemo<Thread[]>(() => CHAT_AGENTS.map((id) => {
    const line = lines?.scope === scope ? lines?.agents.find((a) => a.agent === id) : undefined;
    return { id, title: AGENT_NAMES[id], createdAt: "", updatedAt: line?.updatedAt ?? "", messageCount: line?.pieces ?? 0, agent: id };
  }).filter((row) => row.id === "laia" || row.id === agent || row.messageCount > 0 || (able?.scope === scope && able?.agents.includes(row.id as ChatAgent)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [lines, able, scope, agent]);
  /** Con quién deja hablar el servidor a esta persona. */
  const disponibles = useMemo<readonly ChatAgent[]>(() => (able?.scope === scope ? able?.agents : undefined) ?? [], [able, scope]);
  return { rows, agent, loaded, open, last, disponibles };
}
