// CODE_TERMINALS_V1 - los terminales reales, vistos desde el navegador. Mismo origen, misma sesion
// y mismas comprobaciones que el resto de Agentia Code.
import { txt } from "../../../i18n";
import { ApiError, apiFetch, captureSession, handleUnauthorized } from "../../../api/client";

export type TerminalTarget = "computer" | "server";
export interface CodeTerminal {
  id: string; name: string; target: TerminalTarget; cwd: string; repo: string | null; branch: string | null; program: string;
  busy: boolean; agent: "working" | "idle" | "asking" | null; used: boolean; cols: number; rows: number; createdAt: string;
}
export interface TerminalList { enabled: boolean; server: boolean; max: number; terminals: CodeTerminal[] }
export type TerminalMessage = { t: "init"; data: string; cols: number; rows: number } | { t: "out"; data: string } | { t: "exit" } | { t: "ping" };
const call = <T,>(path: string, body?: unknown) => apiFetch<T>("/api/code/terminals" + path, {
  realCode: true, method: body === undefined ? "GET" : "POST", signal: AbortSignal.timeout(20_000), ...(body === undefined ? {} : { body }),
});
export const listTerminals = () => call<TerminalList>("");
export const createTerminal = (target: TerminalTarget, cols: number, rows: number) => call<CodeTerminal>("", { target, cols, rows });
export const closeTerminal = (id: string) => call(`/${id}/close`, {});
export const pasteInTerminal = (id: string, text: string) => call(`/${id}/paste`, { text });
/** Una foto ya subida, al terminal: llega como archivo y se escribe su ruta. */
export const photoToTerminal = (id: string, archivo: string) => call<{ path: string }>(`/${id}/photo`, { archivo });
export const resizeTerminal = (id: string, cols: number, rows: number) => call(`/${id}/resize`, { cols, rows });
/** ASISTENTE_VOZ_V1 - escrito y enviado de una vez, solo si ese agente sigue delante y no pide permiso. */
export const sayInTerminal = (id: string, agent: "claude" | "codex", text: string) => call<{ seq: number }>(`/${id}/say`, { agent, text });
export interface TerminalEvent { seq: number; kind: "stop" | "asking" | "prompt" | "end"; message: string; at: string }
export const terminalEvents = (id: string, after: number) => call<{ seq: number; events: TerminalEvent[] }>(`/${id}/events?after=${after}`);
export const typeInTerminal = (id: string, data: string) => call(`/${id}/input`, { data });

export const terminalProgram = (terminal: CodeTerminal) => terminal.program === "claude" ? "Claude" : terminal.program === "codex" ? "Codex" : terminal.target === "server" ? "servidor" : terminal.program;
/** «Terminal 2 · Claude · agente» */
export const terminalLabel = (terminal: CodeTerminal) => [terminal.name, ...(terminal.target === "server" ? [] : [terminalProgram(terminal)]), terminal.repo].filter(Boolean).join(" · ");

/** Teclas en orden y de una en una: lo que se escribe mientras viaja un envio sale junto en el siguiente. */
export function createTypist(id: string, onFail: () => void, send: (id: string, data: string) => Promise<unknown> = typeInTerminal) {
  let waiting = "", sending = false;
  async function flush() {
    if (sending) return;
    sending = true;
    try {
      while (waiting) {
        const data = waiting.slice(0, 4000);
        waiting = waiting.slice(data.length);
        await send(id, data);
      }
    } catch {
      // No se sabe si llego: repetirlo podria ejecutar algo dos veces.
      waiting = "";
      onFail();
    } finally { sending = false; }
  }
  return (data: string) => { waiting += data; void flush(); };
}

export const decodeBytes = (data: string) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));

/** Pantalla en directo. Se vuelve a conectar sola; cada conexion empieza con la foto completa. */
export function watchTerminal(id: string, on: { message: (message: TerminalMessage) => void; online: (online: boolean) => void; closed: () => void }) {
  let stopped = false, current: AbortController | undefined, retry: number | undefined, wait = 500, heard = 0;
  async function connect() {
    if (stopped) return;
    window.clearTimeout(retry);
    current?.abort();
    const cut = current = new AbortController();
    heard = Date.now();
    try {
      const { session, assertCurrent } = captureSession();
      if (!session?.tenantId) throw new ApiError(403, txt("Sin sesión"));
      const response = await fetch(`/api/code/terminals/${id}/stream`, {
        headers: { Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId, Accept: "text/event-stream" },
        signal: cut.signal, cache: "no-store", redirect: "error",
      });
      assertCurrent();
      if (response.status === 401) { stopped = true; handleUnauthorized(); return; }
      if (response.status === 404) { stopped = true; on.closed(); return; }
      if (!response.ok || !response.body || response.headers.get("X-Tenant-Id") !== session.tenantId) throw new ApiError(response.status, "stream");
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done || cut.signal.aborted) break;
        assertCurrent();
        heard = Date.now();
        const blocks = (rest + value).split("\n\n");
        rest = blocks.pop()!;
        for (const block of blocks) {
          if (!block.startsWith("data: ")) continue;
          const message = JSON.parse(block.slice(6)) as TerminalMessage;
          if (message.t === "init") { wait = 500; on.online(true); }
          if (message.t === "exit") { stopped = true; on.closed(); return; }
          on.message(message);
        }
      }
    } catch { /* se reintenta abajo */ }
    if (stopped || current !== cut) return;
    on.online(false);
    retry = window.setTimeout(() => void connect(), wait);
    wait = Math.min(wait * 2, 5000);
  }
  const back = () => { if (document.visibilityState === "visible" && Date.now() - heard > 20_000) void connect(); };
  // El servidor late cada 15 s: un silencio largo es una conexion muerta aunque el movil no lo sepa.
  const pulse = window.setInterval(() => { if (document.visibilityState === "visible" && Date.now() - heard > 40_000) void connect(); }, 10_000);
  document.addEventListener("visibilitychange", back);
  window.addEventListener("online", back);
  void connect();
  return () => {
    stopped = true;
    window.clearTimeout(retry);
    window.clearInterval(pulse);
    document.removeEventListener("visibilitychange", back);
    window.removeEventListener("online", back);
    current?.abort();
  };
}
