// BUG04_VITE_ALIAS_V1 - alias @agente/domain/* al paquete local.
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

import { legalPages } from "./src/config/publicSite";

const allowedHosts = process.env.VITE_ALLOWED_HOSTS
  ? process.env.VITE_ALLOWED_HOSTS.split(",")
      .map((host) => host.trim())
      .filter(Boolean)
  : undefined;

function publicLegalPages(): Plugin {
  const files = new Set<string>(Object.values(legalPages));
  const read = (file: string) => readFileSync(new URL(`../site/${file}`, import.meta.url));

  return {
    name: "public-legal-pages",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = request.url?.split("?")[0].slice(1);
        if (!file || !files.has(file)) return next();
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(read(file));
      });
    },
    generateBundle() {
      files.forEach((file) => this.emitFile({ type: "asset", fileName: file, source: read(file) }));
    },
  };
}

/* WeLabs dentro de la propia web en desarrollo: el laboratorio (apps/ui-lab) se sirve en
   /welabs/ desde este mismo servidor, sin un segundo puerto. Solo existe en `vite dev`. */
function weLabsSameOrigin(): Plugin {
  return {
    name: "welabs-same-origin",
    apply: "serve",
    async configureServer(server) {
      const { createServer } = await import("vite");
      const lab = await createServer({
        configFile: fileURLToPath(new URL("../ui-lab/vite.config.ts", import.meta.url)),
        root: fileURLToPath(new URL("../ui-lab", import.meta.url)),
        base: "/welabs/",
        // El refresco en vivo del laboratorio comparte el servidor de la web (ruta /welabs/).
        server: { middlewareMode: true, hmr: server.httpServer ? { server: server.httpServer } : false },
      });
      server.httpServer?.once("close", () => void lab.close());
      server.middlewares.use((request, response, next) =>
        request.url === "/welabs" || request.url?.startsWith("/welabs/") || request.url?.startsWith("/welabs?")
          ? lab.middlewares(request, response, next)
          : next(),
      );
    },
  };
}

// Explicitly enabled only by the personal Termux launcher.
function localRefresh(): Plugin {
  return {
    name: "termux-local-refresh",
    apply: "serve",
    configureServer(server) {
      if (process.env.AGNTIA_TERMUX_REFRESH !== "1" || server.config.server.host !== "127.0.0.1") return;
      const root = fileURLToPath(new URL("../../", import.meta.url));
      let busy = false;
      server.middlewares.use("/__termux_refresh", (req, res) => {
        const reply = (status: number, message: string) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(JSON.stringify({ message }));
        };
        if (req.method !== "POST" || req.headers.host !== "127.0.0.1:5173" ||
            req.headers.origin !== "http://127.0.0.1:5173" ||
            req.headers["x-agntia-refresh"] !== "1" ||
            !["127.0.0.1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "")) {
          reply(403, "Actualización local no autorizada."); return;
        }
        if (busy) { reply(409, "Actualización en curso."); return; }
        busy = true;
        execFile("bash", ["scripts/termux-sync.sh", "--strict"], { cwd: root, timeout: 300000 }, (error) => {
          busy = false;
          reply(error ? 500 : 200, error ? "No se pudo actualizar. Consulta Termux." : "Actualizado.");
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), publicLegalPages(), weLabsSameOrigin(), localRefresh()],
  resolve: {
    alias: {
      "@agente/domain": fileURLToPath(new URL("../../packages/domain/src", import.meta.url)),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    // CLOUD_PREVIEW_HOST_V1 - el preview usa un hostname dinamico; se permite
    // solo el host exacto que llega por entorno, nunca un comodin.
    allowedHosts,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
  preview: {
    // El preview de este chat se sirve por un hostname dinámico *.style.dev.
    // Solo se permite el host exacto que llega por entorno, nunca un comodín.
    allowedHosts,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
  },
});