import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
export default defineConfig({ root: "campus-local", base: "./", resolve: { alias: { "@agente/domain": fileURLToPath(new URL("../../../packages/domain/src", import.meta.url)) } }, build: { outDir: process.env.SALIDA, emptyOutDir: true, minify: true, chunkSizeWarningLimit: 9000, reportCompressedSize: false } });
