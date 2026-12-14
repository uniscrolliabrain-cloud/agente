# Instalación

## Desarrollo local

Requisitos declarados: Node.js >=22.6.0 y pnpm 11.19.0. Docker y Python son necesarios para determinados recorridos de Computer, no para leer el código ni para todas las pruebas de unidad.

```sh
git clone https://github.com/uniscrolliabrain-cloud/agente.git
cd agente
corepack enable
pnpm install --frozen-lockfile
pnpm typecheck
pnpm --filter @agente/web typecheck
pnpm dev:all
```

En una instalación privada, utiliza acceso autorizado al repositorio. El modo sample es el valor por defecto de configuración. No suministres credenciales productivas para un entorno local. Consulta `.env.example` y [Configuración](06-CONFIGURACION.md). El servidor utiliza por defecto 127.0.0.1:8787; Vite indica su URL en la terminal.

## Compilación

```sh
pnpm build:server
pnpm --filter @agente/web build
pnpm verify:server-dist
```

Para ejecutar el servidor compilado existe `pnpm start`. El worker dispone de `pnpm dev:worker` y `pnpm start:worker`; el navegador es un proceso separado. Configura únicamente los procesos que correspondan al entorno.

## Procesos locales y separados

El [manifiesto web](../../apps/web/package.json) declara los comandos dev, build, preview y typecheck. El typecheck raíz incluye el worker de navegador pero no sustituye al de web; ejecutar también `pnpm --filter @agente/web typecheck`.

El [worker de tareas](../../apps/server/src/worker-entry.ts) y el [worker cognitivo](../../apps/server/src/cognition-worker-entry.ts) requieren DATABASE_URL cuando se ejecutan como procesos separados. PGlite embebido pertenece al proceso API. El worker cognitivo se inicia con `pnpm dev:cognition-worker` y exige configuración cognitiva autorizada. No activar tenants para completar una instalación de desarrollo.

## Extensiones

Un paquete hijo requiere artefacto verificable, contrato compatible, pin confiable, composición del registry y ejecutores, bundle de empresa y autorización. Instalar una dependencia no habilita automáticamente su uso. Sigue [Capacidades](11-CAPACIDADES.md) y verifica el checkout limpio con lockfile congelado. Conserva una estrategia de retirada que no deje operaciones pendientes sin ejecutor.

Los comandos anteriores se han contrastado con manifiestos, no ejecutado para esta edición. Las guías de producción requieren un entorno autorizado y validación específica.

## Verificación y diagnóstico

Si la instalación congelada falla, comprueba primero las versiones de Node y pnpm, la disponibilidad de los artefactos vendor y la coherencia del lockfile. No regenerar dependencias automáticamente para ocultar el error. Si el servidor no arranca, comprueba configuración, puerto y dependencias del modo elegido. Si la interfaz funciona en demo pero no en live, revisa identidad, conexión y montaje del backend antes de atribuirlo a un fallo visual.

Para comprobar una instalación de desarrollo, registra el SHA, instalación congelada, typecheck y prueba focal pertinente. El arranque local no certifica el despliegue. Consulta [Operaciones](14-OPERACIONES.md) para gates adicionales.
