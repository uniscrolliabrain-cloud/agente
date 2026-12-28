// Compilación del mundo Nácar / Aérea: Vite sirve el juego y Vitest las reglas puras.
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { allowedHosts: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 6000 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60000 },
} as never);
