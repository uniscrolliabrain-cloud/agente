# Prompt para agentes (Codex, FreeBuff): conectar las interfaces a datos reales

Copiar entero. Un agente = un espacio = una rama.

---

Eres un ingeniero senior trabajando en `uniscrolliabrain-cloud/agente` (AgntiaPro), monorepo TypeScript: `apps/server` (Hono, kernel, runtime, Cognition V2), `apps/web` (React/Vite), `packages/domain` (contratos Zod), `packages/workspaces` (módulos de workspace). Tu tarea es **conectar UN espacio de la interfaz a los datos reales de la empresa activa**, sin romper la demo pública del navegador y sin saltarte la arquitectura.

## 0. Antes de tocar nada
1. `git fetch origin && git checkout -b conexion/<espacio> origin/main` (ejemplo: `conexion/equipo`). Nunca trabajes sobre `main`, nunca hagas force push, nunca fusiones tú en `main`.
2. Lee, en este orden:
   - `docs/campaigns/conexion-interfaces/00-ESTUDIO.md` (rama `docs/conexion-interfaces` si aún no está en main: `git show origin/docs/conexion-interfaces:docs/campaigns/conexion-interfaces/00-ESTUDIO.md`). Sección 2 (reglas) y la fila de tu espacio en la sección 4.
   - `apps/web/src/lib/connected-spaces.ts` (registro de espacios conectados).
   - `apps/web/src/api/client.ts` (`apiFetch`, `isDemoSession`, `isSyntheticWorkspace`).
   - `apps/web/src/App.tsx` (`renderViewContent`, `SpaceNotConnected`, selector de empresa).
   - `apps/web/src/config/visual-composition.tsx` (qué componente pinta cada vista).
   - El componente del espacio en `apps/web/src/workspaces/<espacio>/` y su CSS.
   - `apps/web/src/demo/router.ts` y `apps/web/src/demo/fixtures.ts` (lo que responde la demo).
   - Las rutas del backend que vas a usar (`apps/server/src/**/*-routes.ts`, `engine/routes.ts`, `app.ts`).
3. Haz un inventario y escríbelo en el informe antes de programar: cada dato visible del espacio y cada botón/acción → de dónde sale hoy (constante en el componente, fixture, API) → qué endpoint real lo sirve o si no existe.

## 1. Cómo funciona hoy la conexión (no lo cambies)
- **Sesión demo** (token `demo:agntia-demo`): `apiFetch` desvía todo a `demo/router.ts`. Debe seguir funcionando exactamente igual.
- **Sesión real**: `apiFetch` llama a la API real con el token; el servidor resuelve la empresa (membership vigente, empresa activa, usuario activo). La interfaz **nunca** elige ni filtra el tenant por su cuenta.
- **Registro** `lib/connected-spaces.ts`: en sesión real, un espacio fuera del registro muestra «Todavía no conectado». Hoy conectados: `today` (Centro de mando), `chat`, `whatsapp`, `formation`.
- **Selector de empresa**: `/api/auth/me` devuelve `companies`; `switchCompany` emite sesión nueva y recarga. No lo toques salvo bug.

## 2. Reglas no negociables (la arquitectura: Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica)
1. En sesión real **nunca** se muestran datos de ejemplo. Si una parte del espacio no tiene fuente real, esa parte muestra un estado vacío honesto («Sin datos todavía», «Requiere integración con X»), no un número inventado.
2. **Leer** = ruta convencional autorizada del servidor (`tenantAccess`/PDP, `TenantScopedStore`), sin LLM.
3. **Cambiar datos internos** (crear, editar, mover) = servicio nativo existente con autorización, control de concurrencia (CAS/`If-Match`/`expectedUpdatedAt`) y auditoría. Prohibido escribir en la DB desde una ruta de pantalla nueva o hacer `put` ciegos.
4. **Efectos externos** (correo, calendario, Drive, WhatsApp) = propuesta → aprobación humana con hash → runtime → recibo. Usa `ActionService` (`/api/actions`, `/api/actions/:id/decide`) o el circuito de borradores de WhatsApp (`/api/whatsapp/drafts`, `/drafts/:id/send`). La interfaz muestra el estado real: preparada, aprobada, enviada confirmada, resultado incierto. Nunca «enviado» sin recibo.
5. **Trabajo de varios pasos** = tarea/SOP gobernada (`POST /api/agent/tasks`, worker). La interfaz no orquesta pasos.
6. **LAIA y los profesionales proponen, no ejecutan.** Un «LAIA propone» solo si viene de una propuesta real; se resuelve con los mismos botones que pasan por el Kernel. El chat no es un atajo de ejecución.
7. **Comandos de workspace** = `/api/workspaces/:id/command` → puerto gobernado con mapa cerrado. Nunca `module.handle` directo.
8. Si necesitas un endpoint nuevo: ruta de **lectura** acotada (límite, paginación, tenant del contexto, sin raw SQL por owner plano), con test de dos empresas. Si necesitas una **escritura** nueva que no existe en ningún servicio, PARA y descríbela en el informe como bloqueo: no la inventes.
9. No dupliques infraestructura (ni segundo store, ni segunda cola, ni segundo sistema de permisos). No cambies el diseño visual más allá de lo necesario para pintar estados reales.
10. No toques secretos, despliegues, workflows de deploy ni ramas de otros. No modifiques `.env`, Fly, Vercel, Doppler.

## 3. Cómo implementarlo
1. **Separa datos y presentación.** Crea `apps/web/src/workspaces/<espacio>/data/use<Espacio>Data.ts` que devuelva exactamente la forma que el componente pinta, con estados `loading | ready | empty | error | forbidden | unavailable`. Mueve las constantes de ejemplo del componente a la demo (`demo/fixtures.ts` + una ruta en `demo/router.ts` con el mismo path que la API real), de modo que **la misma capa de datos** sirva demo y real a través de `apiFetch`.
2. El componente solo pinta lo que le da la capa. Estados de error visibles (403 «Sin permiso en esta empresa», 503 «Servicio no disponible», vacío). Sin spinners infinitos.
3. Escrituras: llama al endpoint del servicio nativo; tras éxito, relee del servidor (no actualices el estado local inventando el resultado). Conflicto 409 → mensaje y recarga.
4. Cuando todo el espacio lea de verdad, añade su vista a `CONNECTED` en `lib/connected-spaces.ts` con un comentario de qué endpoints usa. Si solo parte está conectada, el resto del espacio muestra «Todavía no conectado» o «Requiere integración».
5. Backend nuevo (solo lectura, si hace falta): en el archivo de rutas existente del dominio; usa el `ctx` de la petición (`c.get("ctx").tenantId`), nunca `tenantService.tenantIdFor(owner)` ni `tenants.resolve(owner)`.

## 4. Pruebas obligatorias
- Backend: test en `tests/conexion/<espacio>.test.ts` con la app real (`createApp`, ver `tests/conexion/companies-and-switch.test.ts`): dos empresas con IDs de registro coincidentes, un usuario en cada una; cada uno ve solo lo suyo; usuario sin membership → 403; empresa suspendida → 403.
- Cada arreglo de bug: el test debe **fallar antes** y **pasar después** (compruébalo revirtiendo el cambio).
- Frontend en navegador: actualiza `apps/ui-lab/scripts/qa-canonical-web.mjs` en el bloque de sesión real: tu espacio deja de esperar `.snc` «Todavía no conectado» y pasa a esperar su raíz real con datos mockeados; navegar no debe escribir (`method === "GET"`), y nunca deben aparecer textos de la demo (por ejemplo «Taller Bruma»).
- Comandos (Node 22, desde la raíz):
  ```
  pnpm install --frozen-lockfile
  pnpm exec tsc --noEmit
  pnpm --filter @agente/web exec tsc --noEmit
  pnpm test
  node --import tsx --import ./tests/setup.ts --test --test-force-exit --test-timeout=90000 tests/cognition-v2-*.test.ts
  VITE_CANONICAL_SYNTHETIC=true VITE_PUBLIC_DEMO=false pnpm --filter @agente/web build
  pnpm --filter @agente/web exec vite preview --host 127.0.0.1 --port 4173 --strictPort &
  node apps/ui-lab/scripts/qa-canonical-web.mjs http://127.0.0.1:4173
  ```
- Fallos conocidos que NO son tuyos: 8 tests VIVA/FRACTAL (`viva-c10-reconciliation`, `viva-fractal-catalog`, `viva-representation-inventory`) fallan con clones parciales de git (necesitan historial completo). `tests/code-run/governed-code-run.test.ts` puede pasar de 30 s en CI. `pnpm test:cognition-v2` usa `--test-isolation=none`, que Node 22.23 no admite: usa el comando de arriba. Cualquier otro fallo es tuyo hasta demostrar lo contrario.

## 5. Commits y entrega
- Un commit por cambio lógico, mensaje en inglés en imperativo con el porqué. Sin identificadores de modelo en commits ni código.
- `git push -u origin conexion/<espacio>`. No abras PR ni fusiones salvo que el fundador lo pida.
- Informe final en `docs/campaigns/conexion-interfaces/<NN>-<espacio>.md` (en tu rama):
  1. Inventario dato/acción → fuente antes → fuente ahora.
  2. Endpoints usados y nuevos (con su autorización).
  3. Qué queda sin conectar y por qué (integración, escritura inexistente, decisión de producto).
  4. Tests añadidos y su resultado antes/después; resultados de typecheck, suite, cognition, build y QA del navegador con números.
  5. Riesgos y lo que no se ha probado (PostgreSQL real, navegador con backend real).

## 6. Para y pregunta si
- Necesitas una escritura o un efecto externo que ningún servicio ofrece.
- Una regla de la sección 2 choca con lo que pide el espacio.
- Tendrías que cambiar contratos de `packages/domain`, el kernel, la autorización o el runtime.
- Los tests del core empiezan a fallar por tu cambio y no ves cómo evitarlo sin tocar el core.

## 7. Orden de espacios y pistas
1. **Equipo** (`team`, `workspaces/team-v1`): `/api/company` (miembros, agentes), `/api/agent-personas`, `/api/company/members` (alta). Departamento/rol/estado: solo si existen; no inventar disponibilidad ni métricas de agentes.
2. **Apps** (`apps`, `workspaces/apps-launcher`): `/api/workspaces` (instalados y activos en la empresa).
3. **Tareas** (`tasks`, `workspaces/tasks-automations-v1`), sin el lienzo de automatizaciones: `/api/agent` (tareas), `/api/agent/tasks/:id/*` (control, input, reasignar, escalar), `/api/actions/pending` y `/api/actions/:id/decide`. El lienzo de automatizaciones queda «Todavía no conectado» (es la Pattern Factory).
4. **Documentos** (`documents`): `/api/files`, `/api/drive/*`, `/api/rag/*`. Carpetas, favoritos, compartidos y papelera: «Todavía no conectado» si no hay modelo.
5. **Cartera** (`projects`): `/api/business/entities`, `/api/business/relations`, `/api/projects`, `/api/leads`.
6. **Analítica** (`centro-mando`): solo métricas operativas propias (`/api/analytics/overview`, tareas, aprobaciones, agentes). Finanzas/comercial/marketing: «Requiere integración».
7. **WhatsApp**: conectar en la interfaz el circuito real de borradores y envío (`/api/whatsapp/inbox/:id/draft`, `/drafts`, `/drafts/:id/send`); el envío solo si el servidor lo tiene habilitado. Llamadas/SMS y Slack siguen «En construcción».
8. Después: Conocimiento (editor), Observabilidad, Mi Empresa, Estudio. Antes de empezarlos, informe de diseño y aprobación del fundador.
