// WEB_COMERCIAL_V1 - la web de www.agntiapro.com se construye aparte de la aplicación y queda
// en dist/sitio. Las fotos no se duplican: son las de dist/landing.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: here("./sitio"),
  base: "/sitio/",
  publicDir: false,
  plugins: [react()],
  resolve: { alias: { "@agente/domain": here("../../packages/domain/src") } },
  css: { postcss: here(".") },
  build: { outDir: here("./dist/sitio"), emptyOutDir: true },
});
