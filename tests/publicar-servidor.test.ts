// PUBLICAR_V1 - instala lo nuevo, vuelve atrás si no responde y no repite una versión fallida.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { test } from "node:test";

test("publica, vuelve a la anterior si falla y no la reintenta sola", { timeout: 60_000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "publicar-")), origin = join(dir, "origin"), repo = join(dir, "repo"), releases = join(dir, "v");
  // La app responde según la versión activa, como la de verdad.
  const server = createServer((_, res) => { let ok = false; try { ok = readFileSync(join(releases, "actual", "app"), "utf8").trim() !== "rota"; } catch { /* aún no hay */ } res.writeHead(ok ? 200 : 503).end(); });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
  const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  execFileSync("git", ["init", "-q", "-b", "produccion", origin]);
  const release = (app: string) => { writeFileSync(join(origin, "app"), app); git(origin, "add", "."); git(origin, "commit", "-qm", app); return git(origin, "rev-parse", "HEAD"); };
  const config = join(dir, "publicar.env");
  writeFileSync(config, `REPO=${repo}\nVERSIONES=${releases}\nPREPARAR='test "$(cat app)" != no-compila && touch lista'\nREINICIAR='echo x >> ${dir}/reinicios'\nSALUD=http://127.0.0.1:${(server.address() as AddressInfo).port}/\nESPERA=2\nGUARDAR=2\n`);
  const run = () => new Promise<number | null>((done) => { const env = Object.fromEntries(Object.entries({ ...process.env, PUBLICAR_ENV: config }).filter(([k]) => !/_proxy$/i.test(k)));
    spawn("bash", [resolve("infra/servidor/publicar.sh")], { env, stdio: "ignore" }).on("close", done); });
  const active = () => basename(readlinkSync(join(releases, "actual"))), restarts = () => readFileSync(join(dir, "reinicios"), "utf8").length / 2;

  const one = release("uno"); git(dir, "clone", "-q", origin, repo);
  assert.equal(await run(), 0); assert.equal(active(), one); assert.ok(existsSync(join(releases, one, "lista")));
  assert.equal(await run(), 0); assert.equal(restarts(), 1, "sin cambios no reinicia");
  const two = release("dos"); assert.equal(await run(), 0); assert.equal(active(), two);
  release("no-compila"); assert.equal(await run(), 1); assert.equal(active(), two); assert.equal(restarts(), 2, "si no se prepara, ni se toca lo que funciona");
  release("rota"); assert.equal(await run(), 1); assert.equal(active(), two); assert.equal(restarts(), 4);
  assert.equal(await run(), 0); assert.equal(restarts(), 4, "la fallida no se reintenta sola");
  const three = release("tres"); assert.equal(await run(), 0); assert.equal(active(), three);
  assert.ok(readdirSync(releases).filter((n) => /^[0-9a-f]{40}$/.test(n)).length <= 3);
});
