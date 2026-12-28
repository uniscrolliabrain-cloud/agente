// NACAR_V1 - el mundo Nácar / Aérea se construye aparte de la aplicación y queda en dist/nacar. Sus piezas son las de esta app.
import { createRequire } from "node:module";
import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url)), from = createRequire(import.meta.url);
const piece = (name: string) => { const file = from.resolve(name), root = file.slice(0, file.lastIndexOf(`/${name}/`) + name.length + 1); return root; };

export default defineConfig({
  root: here("../../juego/nacar-aerea/mundo"),
  base: "/nacar/",
  resolve: { alias: Object.fromEntries(["playcanvas", "nipplejs", "simplex-noise"].map((name) => [name, piece(name)])) },
  build: { outDir: here("./dist/nacar"), emptyOutDir: true, target: "es2022", chunkSizeWarningLimit: 6000 },
});
