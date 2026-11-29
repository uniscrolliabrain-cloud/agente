# Gates y comandos verificados
package.json observado: Node >=22.6.0, pnpm@11.19.0. No se ejecutaron en fase documental. Revisar scripts y setup antes de correrlos; entorno desechable sin credenciales reales ni egress de proveedores. No usar .env productivo. No ejecutar provision:slice, migrations, backup restore, connections:probe o smoke:deploy contra infraestructura real.
## G0 baseline
git status --short; git rev-parse HEAD; git log -10 --oneline; node --version; pnpm --version; pnpm install --frozen-lockfile. Registrar lockfile y entorno DB. Capturar fallos preexistentes, no ocultarlos.
## G1 contratos y pruebas focales
pnpm typecheck
pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=30000 tests/auth-me-tenant.test.ts tests/vertical-slice-provision.test.ts tests/event-bus.test.ts tests/views-route.test.ts
pnpm test:cognition-v2
Seleccionar archivos existentes para cada patchset; añadir negativos y concurrencia. Verificar tests/setup.ts y aislamiento antes de ejecución. No asumir que todos los tests son offline sin inspección.
## G2 build y composición
pnpm build:server
pnpm --filter @agente/web build (confirmar script workspace antes de ejecutar)
Localizar package.json UI Lab y su script build; no inventar nombre de filtro. Smoke de dist con DB temporal y configuración fake; comprobar import dinámico scripts/lib/viva-actor-activation.ts.
## G3 invariantes y auditorías
pnpm audit:contracts
pnpm audit:idempotency
pnpm audit:anchors
pnpm audit:tenant-default
pnpm audit:coherence
pnpm audit:layers
pnpm audit:bridges
pnpm audit:console
pnpm infra:readiness
pnpm gate:cognition-v2
## G4 integración
pnpm test
pnpm gate
pnpm verify:slice
verify:slice está descrito como arranque+HTTP autenticado sin proveedores reales; inspeccionar implementación antes de correr. Ampliar slice si no cubre C10-H02/H03. Gate report escribe artifacts/gate/. Guardar resultado real, no reutilizar gate histórico.
## G5 certificación
Registrar por comando SHA, fecha, versión Node/pnpm, DB, exit code, PASS/FAIL/SKIP/TODO, duración, ruta log, limitaciones. Skips/TODO críticos bloquean. Un gate verde no sustituye pruebas de invariantes. Exigir trazabilidad de todos los 53 IDs y matriz negativa. Estado IMPLEMENTATION_COMPLETE solo si código y wiring completos; CERTIFIED_OFFLINE solo si evidencia offline completa; GO operativo requiere autorización owner y evidencia del entorno objetivo, fuera de esta campaña. NO_GO por defecto.
