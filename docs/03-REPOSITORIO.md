# Mapa del repositorio

Monorepo privado de producto, versión 0.2.0-beta.1; Node >=22.6, pnpm 11.19.0, TypeScript ~5.9, Python en computer. Hono, Zod, React/Vite, PostgreSQL/PGlite, RxJS, AG-UI/CopilotKit, Playwright. Confirmar las versiones exactas en package.json y lockfile del candidato.

| Ruta | Responsabilidad |
|---|---|
| apps/server | API, kernel, engine, cognition, runtime, approvals, persistencia, rutas y workers del servidor |
| apps/server/src/engine | Conversación, personas, capacidades, SOP, memoria, RAG, eventos y vistas; localizar símbolos reales antes de editar |
| apps/web | Aplicación empresarial real; presentación y consumo de contratos |
| apps/ui-lab | Laboratorio UX, componentes, demos, datasets sintéticos y referencia visual |
| apps/worker | Automatización browser/Playwright |
| apps/computer | Puente de ejecución computer/Python |
| packages | Contratos de dominio, integraciones y backends compartidos |
| clientes | Perfiles, datos y configuraciones de empresas; no archivar como documentación indiscriminadamente |
| scripts, tests | Verificación, auditorías, provisioning, migración y pruebas |
| infra, .github, fly*.toml | Operación, CI y despliegue |
| vendor | Distribuciones fijadas; ciberseguridad 0.1.0-alpha.2 tgz en main |
| docs | Guía vigente; legacy conserva fuentes anteriores |

## Fuente de verdad

Código y schemas gobiernan comportamiento; los ledgers fijados gobiernan la evidencia histórica; docs explican decisiones y próximos pasos. main no contiene todo el trabajo en ramas. No deducir una ausencia a partir de una ruta antigua 404. Para cada intervención: localizar ruta, símbolo, tests, dependencia, consumidor y propietario de campaña. No editar código, prompts de producto, fixtures, runbooks locales ni manifests como parte de una limpieza documental.
