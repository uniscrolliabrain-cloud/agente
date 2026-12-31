// Dentro de la caja de un juego: une a Codex con el único enchufe que hay, el del modelo, y arranca Codex.
import { spawn } from "node:child_process";
import { connect, createServer } from "node:net";

const [programa, ...resto] = process.argv.slice(2);
if (!programa) throw Error("Falta el programa");
const servidor = createServer((dentro) => {
  const fuera = connect("/run/modelo/modelo.sock");
  dentro.on("error", () => fuera.destroy()); fuera.on("error", () => dentro.destroy());
  dentro.pipe(fuera).pipe(dentro);
});
servidor.listen(8791, "127.0.0.1", () => {
  const hijo = spawn(programa, resto, { stdio: "inherit" });
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => hijo.kill(s));
  hijo.on("error", () => process.exit(127));
  hijo.on("exit", (codigo, senal) => process.exit(codigo ?? (senal ? 143 : 1)));
});
