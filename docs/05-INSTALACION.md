# Instalación

## Desarrollo local

Requisitos declarados: Node.js >=22.6.0 y pnpm 11.19.0. Docker y Python son necesarios para determinados recorridos de Computer, no para leer el código ni para todas las pruebas de unidad.

```sh
git clone https://github.com/uniscrolliabrain-cloud/agente.git
cd agente
corepack enable
pnpm install --frozen-lockfile
pnpm typecheck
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

## Extensiones

Un paquete hijo requiere artefacto verificable, contrato compatible, pin confiable, composición del registry y ejecutores, bundle de empresa y autorización. Instalar una dependencia no habilita automáticamente su uso. Sigue [Capacidades](11-CAPACIDADES.md) y verifica el checkout limpio con lockfile congelado. Conserva una estrategia de retirada que no deje operaciones pendientes sin ejecutor.

Los comandos anteriores se han contrastado con manifiestos, no ejecutado para esta edición. Las guías de producción requieren un entorno autorizado y validación específica.
