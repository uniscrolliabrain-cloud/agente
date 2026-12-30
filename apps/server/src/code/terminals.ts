// CODE_TERMINALS_V1 - varias sesiones de terminal reales sobre tmux. Siguen vivas aunque se
// cierre el movil. Este modulo corre como el usuario "terminal" del contenedor, que no puede
// leer /workspace/home (token del puente, clave de OpenRouter).
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { rasterImageType } from "./attachment-vision.ts";

const exec = promisify(execFile);
export const TERMINAL_ID = /^t-[a-f0-9]{8}$/;
export const MAX_TERMINALS = 8;
export const TERMINAL_KEYS = ["Enter", "Escape", "Tab", "Up", "Down", "Left", "Right", "BSpace", "C-c", "C-d"] as const;
export type TerminalKey = (typeof TERMINAL_KEYS)[number];
export type TerminalTarget = "computer" | "server";
/** Los que trabajan por encargo y avisan por su cuenta. */
export const TERMINAL_AGENTS = ["claude", "codex"] as const;
export type TerminalAgent = (typeof TERMINAL_AGENTS)[number];
export const isAgent = (program: string): program is TerminalAgent => (TERMINAL_AGENTS as readonly string[]).includes(program);
/** Lo que se sabe del agente por sus propios avisos, no leyendo la pantalla. */
export type AgentState = "working" | "idle" | "asking";
export interface TerminalInfo {
  id: string; name: string; target: TerminalTarget; cwd: string; repo: string | null; branch: string | null;
  program: string; busy: boolean; agent: AgentState | null; used: boolean; cols: number; rows: number; createdAt: string;
}
export interface TerminalEvent { seq: number; kind: "stop" | "asking" | "prompt" | "end"; message: string; at: string }
export interface TerminalOptions {
  /** Nombre del socket privado de tmux. */
  tmuxSocket: string;
  cwd: string;
  env: NodeJS.ProcessEnv;
  /** Orden fija que abre la pestana del servidor. Con ella, este proceso solo abre esa clase de terminal; sin ella, ninguno. */
  serverCommand?: readonly string[];
}
export class TerminalError extends Error {
  constructor(readonly code: string, readonly status: 400 | 404 | 409 | 503) { super(code); }
}
const shells = new Set(["bash", "sh", "zsh", "dash"]);
const config = fileURLToPath(new URL("./terminal.tmux.conf", import.meta.url));
const SEP = "|~|";
const FIELDS = ["session_name", "@agntia_name", "@agntia_target", "@agntia_used", "pane_current_command", "pane_tty",
  "pane_width", "pane_height", "session_created", "pane_current_path"];
/** Sin controles, para que un texto pegado no pueda salirse del modo de pegado. */
export const pasteable = (text: string) => text.replace(/\r\n?/g, "\n").replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, "").replace(/\n+$/, "");
const unescapeOutput = (value: string) => Buffer.from(value.replace(/\\([0-7]{3})/g, (_, octal: string) => String.fromCharCode(parseInt(octal, 8))), "latin1");

export type StreamMessage =
  | { t: "init"; data: string; cols: number; rows: number }
  | { t: "out"; data: string }
  | { t: "exit" };

export class TerminalManager {
  private readonly agents = new Map<string, AgentState>();
  private readonly events = new Map<string, TerminalEvent[]>();
  private readonly streams = new Map<string, Set<() => void>>();
  private readonly git = new Map<string, { at: number; repo: string | null; branch: string | null }>();
  private seq = 0;
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private readonly options: TerminalOptions) {}

  private base() { return ["-u", "-L", this.options.tmuxSocket, "-f", config]; }
  private async tmux(args: string[], input?: string) {
    const running = exec("tmux", [...this.base(), ...args], { env: this.options.env, timeout: 5000, maxBuffer: 8 * 1024 * 1024 });
    if (input !== undefined) { running.child.stdin?.on("error", () => {}); running.child.stdin?.end(input); }
    return (await running).stdout;
  }
  private serial<T>(work: () => Promise<T>): Promise<T> {
    const next = this.queue.then(work, work);
    this.queue = next.catch(() => {});
    return next;
  }

  async list(): Promise<TerminalInfo[]> {
    let raw: string;
    try { raw = await this.tmux(["list-panes", "-a", "-F", FIELDS.map((field) => `#{${field}}`).join(SEP)]); }
    catch (error) {
      if (/no server running|no sessions|no current|error connecting|failed to connect/i.test(String((error as { stderr?: string }).stderr ?? ""))) return [];
      throw error;
    }
    const rows = raw.split("\n").filter(Boolean).map((line) => line.split(SEP)).filter((row) => TERMINAL_ID.test(row[0] ?? ""));
    const list = await Promise.all(rows.map(async (row): Promise<TerminalInfo> => {
      const [id, name, target, used, command, tty, cols, rowsCount, created] = row as [string, string, string, string, string, string, string, string, string];
      const cwd = row.slice(9).join(SEP);
      const program = target === "server" ? "servidor" : await this.program(command, tty);
      // Codex no avisa al cerrarse: si ya esta el shell delante, lo que se sabia no vale.
      if (shells.has(program)) this.agents.delete(id);
      const agent = isAgent(program) ? this.agents.get(id) ?? null : null;
      return {
        id, name, target: target === "server" ? "server" : "computer", cwd, ...(target === "server" ? { repo: null, branch: null } : await this.repository(cwd)),
        program, busy: agent ? agent === "working" : !isAgent(program) && program !== "servidor" && !shells.has(program), agent, used: used === "1",
        cols: Number(cols), rows: Number(rowsCount), createdAt: new Date(Number(created) * 1000).toISOString(),
      };
    }));
    return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || Number(a.name.match(/\d+$/)?.[0] ?? 0) - Number(b.name.match(/\d+$/)?.[0] ?? 0));
  }
  /** Claude puede aparecer como "node": se mira la orden que ocupa el terminal. */
  private async program(raw: string, tty: string) {
    const command = raw.replace(/^-/, "").split("/").at(-1) ?? "";
    if (command !== "node" || !/^\/dev\/[a-z0-9/]+$/.test(tty)) return command || "bash";
    const out = await exec("ps", ["-t", tty.slice(5), "-o", "stat=,args="], { timeout: 2000 }).then((r) => r.stdout, () => "");
    return out.split("\n").some((line) => /^\S*\+/.test(line.trim()) && /(?:^|[/\s])claude(?:[\s/]|$)/.test(line)) ? "claude" : command;
  }
  private async repository(cwd: string) {
    const known = this.git.get(cwd);
    if (known && Date.now() - known.at < 5000) return { repo: known.repo, branch: known.branch };
    const out = await exec("git", ["-C", cwd, "rev-parse", "--show-toplevel", "--abbrev-ref", "HEAD"], { env: this.options.env, timeout: 2000 }).then((r) => r.stdout.trim().split("\n"), () => []);
    const value = { repo: out[0]?.split("/").at(-1) ?? null, branch: out[1] ?? null };
    if (this.git.size > 50) this.git.clear();
    this.git.set(cwd, { at: Date.now(), ...value });
    return value;
  }
  async get(id: string): Promise<TerminalInfo> {
    const found = TERMINAL_ID.test(id) ? (await this.list()).find((item) => item.id === id) : undefined;
    if (!found) throw new TerminalError("terminal_closed", 404);
    return found;
  }
  get hasServer() { return Boolean(this.options.serverCommand?.length); }

  create(input: { target: TerminalTarget; cols: number; rows: number }) {
    return this.serial(async () => {
      const current = await this.list();
      if (current.length >= MAX_TERMINALS) throw new TerminalError("terminal_limit", 409);
      if ((input.target === "server") !== this.hasServer) throw new TerminalError(this.hasServer ? "terminal_server_only" : "terminal_server_unavailable", 409);
      const id = "t-" + randomBytes(4).toString("hex");
      const taken = new Set(current.map((item) => item.name));
      let n = 1;
      const label = input.target === "server" ? "Servidor" : "Terminal";
      while (taken.has(`${label} ${n}`)) n += 1;
      const command = input.target === "server" ? this.options.serverCommand! : ["bash", "-l"];
      await this.tmux(["new-session", "-d", "-s", id, "-x", String(input.cols), "-y", String(input.rows), "-c", this.options.cwd,
        "-e", "AGNTIA_TERMINAL_ID=" + id, "-e", "COLORTERM=truecolor",
        // Un paginador deja el terminal esperando una tecla que desde el movil no se ve venir.
        "-e", "PAGER=cat", "-e", "GIT_PAGER=cat", "-e", "GH_PAGER=cat", "--", ...command,
        ";", "set-option", "-t", id, "@agntia_name", `${label} ${n}`, ";", "set-option", "-t", id, "@agntia_target", input.target,
        // Como opcion global tumba el servidor de tmux 3.4; por ventana, no.
        ";", "resize-window", "-t", id + ":", "-x", String(input.cols), "-y", String(input.rows)]);
      return this.get(id);
    });
  }
  /** Teclas del fundador, tal cual salen de xterm.js. */
  async input(id: string, data: string) {
    const bytes = [...Buffer.from(data, "utf8")].map((byte) => byte.toString(16).padStart(2, "0"));
    if (!bytes.length) return;
    await this.serial(async () => {
      for (let i = 0; i < bytes.length; i += 512) await this.onSession(id, ["send-keys", "-t", id + ":", "-H", ...bytes.slice(i, i + 512)]);
      await this.touched(id);
    });
  }
  async key(id: string, key: TerminalKey) {
    await this.serial(async () => { await this.onSession(id, ["send-keys", "-t", id + ":", key]); await this.touched(id); });
  }
  /** Deja una foto donde el programa del terminal la pueda abrir y escribe su ruta, sin Enter. */
  async photo(id: string, name: string, bytes: Uint8Array) {
    const kind = rasterImageType(bytes);
    if (!kind) throw new TerminalError("terminal_not_a_photo", 400);
    if ((await this.get(id)).target === "server") throw new TerminalError("terminal_photo_here_only", 409);
    const dir = join(this.options.env.HOME ?? this.options.cwd, "fotos"), clean = name.normalize("NFD").replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "foto";
    const path = join(dir, `${clean}-${randomBytes(3).toString("hex")}.${kind.slice(6).replace("jpeg", "jpg")}`);
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await writeFile(path, bytes, { flag: "wx", mode: 0o600 });
    await this.paste(id, path + " ");
    return { path };
  }
  /** En bloque y sin Enter: varias lineas no se ejecutan solas. */
  async paste(id: string, raw: string) {
    const text = pasteable(raw);
    if (!text) return;
    await this.serial(async () => {
      await this.get(id);
      const buffer = "agntia-" + randomBytes(4).toString("hex");
      await this.tmux(["load-buffer", "-b", buffer, "-"], text);
      await this.onSession(id, ["paste-buffer", "-p", "-d", "-b", buffer, "-t", id + ":"]);
      await this.touched(id);
    });
  }
  /**
   * ASISTENTE_VOZ_V1 - lo dicho en voz alta, escrito y enviado a un agente. Se comprueba aqui, justo antes de
   * escribir: si ya no esta delante, el texto acabaria en el shell; si pide permiso, un Enter lo concederia.
   */
  async say(id: string, agent: TerminalAgent, raw: string) {
    // Un signo delante es una orden para el programa, no una frase.
    const text = pasteable(raw).replace(/\s+/g, " ").replace(/^[\s!/#@$&]+/, "").trim();
    if (!text) throw new TerminalError("terminal_nothing_said", 400);
    const check = async () => {
      const now = await this.get(id);
      if (now.program !== agent) throw new TerminalError("terminal_agent_gone", 409);
      if (now.agent === "asking") throw new TerminalError("terminal_agent_asking", 409);
    };
    await check();
    const seq = this.seq;
    await this.paste(id, text);
    // Un Enter pegado al texto se toma por otra linea.
    await new Promise((done) => setTimeout(done, 350));
    await check();
    await this.key(id, "Enter");
    return { seq };
  }
  private async onSession(id: string, args: string[]) {
    if (!TERMINAL_ID.test(id)) throw new TerminalError("terminal_closed", 404);
    try { return await this.tmux(args); }
    catch (error) {
      if (/can't find|no server running|no such|no sessions|no current|error connecting/i.test(String((error as { stderr?: string }).stderr ?? ""))) throw new TerminalError("terminal_closed", 404);
      throw error;
    }
  }
  private async touched(id: string) {
    if (this.agents.get(id) === "asking") this.agents.set(id, "working");
    await this.onSession(id, ["set-option", "-t", id, "@agntia_used", "1"]);
  }
  async resize(id: string, cols: number, rows: number) {
    await this.onSession(id, ["resize-window", "-t", id + ":", "-x", String(cols), "-y", String(rows)]);
    for (const sync of this.streams.get(id) ?? []) sync();
  }
  async close(id: string) {
    await this.onSession(id, ["kill-session", "-t", "=" + id]);
    this.agents.delete(id);
    this.events.delete(id);
  }
  /** `position` cuenta lineas desde el principio: pedirlo despues devuelve solo lo nuevo. */
  async read(id: string, options: { lines: number; after?: number }) {
    const [history, cursor] = (await this.onSession(id, ["display-message", "-p", "-t", id + ":", "#{history_size} #{cursor_y}"])).trim().split(" ").map(Number) as [number, number];
    const start = options.after === undefined ? -Math.max(0, options.lines) : Math.max(options.after - history, -history);
    const text = await this.onSession(id, ["capture-pane", "-p", "-J", "-t", id + ":", "-S", String(start)]);
    const lines = text.split("\n").map((line) => line.trimEnd());
    while (lines.length && !lines.at(-1)) lines.pop();
    return { text: lines.slice(-Math.max(1, options.lines)).join("\n"), position: history + cursor };
  }
  /** Aviso de los hooks de Claude Code. Es informacion: nunca concede permisos. */
  notify(id: string, kind: TerminalEvent["kind"], message: string) {
    if (!TERMINAL_ID.test(id)) throw new TerminalError("terminal_closed", 404);
    if (kind === "end") this.agents.delete(id);
    else this.agents.set(id, kind === "prompt" ? "working" : kind === "stop" ? "idle" : "asking");
    const list = this.events.get(id) ?? [];
    list.push({ seq: ++this.seq, kind, message: message.slice(0, kind === "stop" ? 12_000 : 2000), at: new Date().toISOString() });
    this.events.set(id, list.slice(-50));
  }
  eventsAfter(id: string, after: number) {
    return { seq: this.seq, events: (this.events.get(id) ?? []).filter((event) => event.seq > after) };
  }

  /**
   * Pantalla en directo. El modo de control de tmux entrega los bytes del programa y las respuestas
   * en orden, asi que la foto inicial y lo que llega despues encajan sin perder ni repetir nada.
   */
  stream(id: string, onMessage: (message: StreamMessage) => void): () => void {
    if (!TERMINAL_ID.test(id)) throw new TerminalError("terminal_closed", 404);
    const child = spawn("tmux", [...this.base(), "-C", "attach-session", "-f", "ignore-size", "-t", "=" + id], { env: this.options.env, stdio: ["pipe", "pipe", "ignore"] });
    child.stdin.on("error", () => {});
    const command = (line: string) => { if (!child.stdin.destroyed) child.stdin.write(line + "\n"); };
    const target = id + ":";
    let closed = false, block: string[] | null = null, live = false, resync = false;
    // Una respuesta por orden enviada; la primera es la del propio attach.
    let expected: ((lines: string[]) => void)[] = [() => sync()];
    let screen: string[] = [], held: Buffer[] = [], pending: Buffer[] = [], timer: ReturnType<typeof setTimeout> | undefined;
    const flush = () => {
      timer = undefined;
      if (pending.length) { const data = Buffer.concat(pending); pending = []; onMessage({ t: "out", data: data.toString("base64") }); }
    };
    const sync = () => {
      if (closed) return;
      if (expected.length) { resync = true; return; }
      expected.push(([alternate]) => {
        expected.push((lines) => { screen = lines; held = []; live = false; });
        expected.push(([state = ""]) => {
          const [x, y, cols, rows, cursor, application, keypad] = state.split(" ").map(Number) as [number, number, number, number, number, number, number];
          const data = (alternate === "1" ? "\x1b[?1049h\x1b[H" : "") + Buffer.from(screen.join("\r\n"), "latin1").toString("utf8") +
            `\x1b[0m\x1b[${y + 1};${x + 1}H` + (application ? "\x1b[?1h" : "") + (keypad ? "\x1b=" : "") + (cursor ? "" : "\x1b[?25l");
          if (timer) { clearTimeout(timer); timer = undefined; }
          pending = [];
          onMessage({ t: "init", data: Buffer.from(data).toString("base64"), cols, rows });
          live = true;
          for (const chunk of held.splice(0)) emit(chunk);
          if (resync) { resync = false; queueMicrotask(sync); }
        });
        command(`capture-pane -p -e -J -t ${target}${alternate === "1" ? "" : " -S -2000"}`);
        command(`display-message -p -t ${target} "#{cursor_x} #{cursor_y} #{pane_width} #{pane_height} #{cursor_flag} #{keypad_cursor_flag} #{keypad_flag}"`);
      });
      command(`display-message -p -t ${target} "#{alternate_on}"`);
    };
    const emit = (chunk: Buffer) => { pending.push(chunk); timer ??= setTimeout(flush, 12); };
    const stop = () => {
      if (closed) return;
      closed = true;
      if (timer) clearTimeout(timer);
      this.streams.get(id)?.delete(sync);
      child.kill("SIGTERM");
    };
    // latin1 conserva cada byte: un caracter UTF-8 partido lo recompone xterm.js.
    const decoder = new StringDecoder("latin1");
    let rest = "";
    child.stdout.on("data", (chunk: Buffer) => {
      const lines = (rest + decoder.write(chunk)).split("\n");
      rest = lines.pop()!;
      for (const line of lines) {
        if (block) {
          if (/^%(?:end|error) \d+ \d+ \d+$/.test(line)) { const done = block; block = null; expected.shift()?.(done); }
          else block.push(line);
        } else if (/^%begin \d+ \d+ \d+$/.test(line)) block = [];
        else if (line.startsWith("%output ")) {
          const data = unescapeOutput(line.slice(line.indexOf(" ", 8) + 1));
          if (live) emit(data); else held.push(data);
        } else if (line.startsWith("%exit")) child.kill("SIGTERM");
      }
    });
    child.once("error", () => finish());
    child.once("close", () => finish());
    const finish = () => { if (closed) return; flush(); stop(); onMessage({ t: "exit" }); };
    const group = this.streams.get(id) ?? new Set();
    group.add(sync);
    this.streams.set(id, group);
    return stop;
  }
  /** Solo para pruebas y apagado ordenado. */
  async shutdown() { await this.tmux(["kill-server"]).catch(() => {}); }
}
