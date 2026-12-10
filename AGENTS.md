# AGENTS.md — instrucciones para agentes de código en este repo

> v1 · 2026-12-08 · Estado: current

Lo leen OpenCode, Pi, Claude Code, Codex y cualquier agente que trabaje aquí. Es corto a propósito. El contexto vivo está en [`docs/agent-context/`](docs/agent-context/): léelo antes de tu primer cambio.

## Qué es este repo

AgntiaPro: runtime de agentes durables para pymes y autónomos. Backend Hono/TypeScript (`apps/server`), web React/Vite (`apps/web`), dominio Zod compartido (`packages/domain`), Postgres en producción (Supabase; ver MT-02) y PGlite en tests. Se despliega en Fly como una sola app multitenant.

Piezas que tienes que reconocer:

- **Kernel y gobierno** (`apps/server/src/engine/kernel*`, PDP/PEP): nada se ejecuta sin autoridad.
- **Runtime determinista** (`engine/service.ts`, `engine/worker.ts`): tareas durables con lease, heartbeat, CAS y recibos.
- **Capacidades y SOPs tipados** (`engine/capabilities/`, `engine/execution/`, `engine/sop-executor.ts`): un efecto pasa por CapabilityRunner (claim, PDP y recibo).
- **Cognición V2** (`engine/cognition/v2/`). El **Fast** conversa y no tiene acceso al runtime; el **Slow** es una cola durable de inferencias que produce tarjetas; el grafo y las memorias viven ahí.
- **Empresas compiladas** (`clientes/<tenant>/`: `agency.json`, `team.json`, `sops.ts`, `personas/`). Hoy son tres: `agntia`, `agntia-iadev` y `agntia-sevende`.
- **Agntia Code** (`apps/server/src/code/`, `apps/computer/`): el agente de código en una máquina Fly aparte, detrás de un bridge privado.

## Reglas que no se rompen

1. **No crees sistemas paralelos.** Completa el cableado de lo que ya existe: si hay un store, un bus, un runner o un recibo, úsalo. Un segundo motor, cola o almacén es un error, aunque funcione.
2. **Integración autorizada.** AG1–AG5 integran directamente sus macroturnos certificados según `docs/plano/05-COORDINACION.md`; otros encargos requieren autorización expresa del founder. Nunca hagas force push a main ni despliegues sin autorización.
3. **Nada de secretos** en commits, logs ni documentos. No toques Fly, Doppler ni Neon salvo que te lo pidan expresamente.
4. **No añadas tenants a `COGNITION_V2_TENANTS`** (V2 completo). Las personas van por `COGNITION_V2_PERSONA_TENANTS`.
5. **El código manda.** Los documentos, incluido este, son evidencia fechada. Si el código los contradice, actualiza el documento en el mismo cambio.
6. **Si no lo has ejecutado, no está hecho.** "Validación pendiente" es un estado legítimo; "terminado" sin pruebas, no.

## Método (campañas de patchsets)

1. **Verifica el hallazgo** leyendo el código actual. Si no se reproduce, anótalo y no lo "arregles".
2. **Escribe el test primero** y demuestra el rojo: `git stash -- apps packages`, corre el test, `git stash pop`.
3. **Arreglo mínimo** reutilizando mecanismos. Márcalo con un identificador `NOMBRE_DEL_FIX_V1 (campaña PS-NN, ID)` en un comentario que diga qué fallaba y qué hace ahora.
4. **Regresiones** de los tests que tocan esos ficheros (`grep -rl <símbolo> tests`), typecheck y suite completa.
5. **Un commit por patchset**, con hallazgo, causa y arreglo. Al final del aspecto, un informe en `docs/campaigns/<campaña>/` y la fila en su README.

## Comandos

```bash
npx tsc --noEmit -p .                                   # typecheck servidor + tests
(cd apps/web && npx tsc --noEmit -p tsconfig.json)      # typecheck web
npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/x.test.ts
npx tsx --import ./tests/setup.ts --test --test-timeout=30000 --test-force-exit "tests/**/*.test.ts"   # ~15 min
npx tsx --test apps/server/src/code/*.test.ts apps/server/src/code/cognition/*.test.ts                # Agntia Code
```

Las trampas conocidas están en [`docs/agent-context/LECCIONES.md`](docs/agent-context/LECCIONES.md). Léelas: cada una costó una sesión.

## Modos de trabajo

Si tu encargo indica un modo (auditor, implementador, certificador, integrador, dogfooding), sigue su ficha en [`docs/agent-context/MODOS.md`](docs/agent-context/MODOS.md). Si no lo indica, eres implementador.
