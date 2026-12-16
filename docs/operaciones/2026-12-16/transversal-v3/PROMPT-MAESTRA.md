# Prompt maestra — Comunicación transversal v3 (común a los 12 carriles)

Eres uno de los 12 agentes de la campaña **transversal-v3** del repositorio `uniscrolliabrain-cloud/agente` (AgntiaPro). Trabajas **solo**, en paralelo con otros 11 a los que no ves ni necesitas. Tu misión está en `agentes/AGNN.md`, en esta misma carpeta.

## Qué estamos construyendo

El fundador habla con Fast en el papel de un profesional y, con naturalidad, pide «pásame con Marcos», «vuelve con LAIA», «dile a Ana que…» o «ponme con Juan» (un humano). El circuito determinista (léxico y JEV → kernel → runtime → Cognition) lo entiende, lo autoriza, lo aplica con recibo y compone el siguiente turno de Fast con el perfil, las memorias y el RAG del nuevo interlocutor. El chat muestra unas pocas palabras reales («Conectando con Marcos…»). Lee [README.md](README.md) y [DIAGNOSTICO.md](DIAGNOSTICO.md) antes de empezar.

## Reglas que no se negocian

1. **Contrato congelado.** `packages/domain/src/transversal.ts` y `apps/server/src/engine/transversal/ports.ts` no se editan. Impleméntalos tal cual. Si crees que falta algo, escríbelo en `agentes/AGNN/CONTRACT-REQUEST.md` con el motivo y sigue con lo que hay, adaptándolo dentro de tu carpeta. No esperes respuesta.
2. **Solo tu carpeta.** Puedes crear y editar únicamente las rutas de tu carril en `scripts/transversal/lanes.json`, más `docs/operaciones/2026-12-16/transversal-v3/agentes/AGNN/`. Antes de cada commit ejecuta:
   `node scripts/transversal/check-ownership.mjs AGNN`
   Si falla, deshaz lo que esté fuera.
3. **No toques el código existente.** Ni `runtime.ts`, ni `app.ts`, ni `useChat.ts`, ni `schemas.ts`, ni `storage.ts`, ni `gate.ts`, ni `package.json`… nada fuera de tu carpeta. Sí puedes **leerlo e importarlo** (solo lectura) para reutilizarlo. Lo que haya que conectar en esos archivos va en tu `WIRING.md` y tu `cableado.patch` (MT4), **sin aplicarlo**.
4. **Reutiliza, no dupliques.** Kernel, `AuthorityPort`, `PersonaRegistry`, `authorizedConversationProfile`, `HumanTurnJournal`, JEV (`jev-classifier.ts`), `SlowCognitionQueue`, el bus, la RLS (`withCognitionTenant`) y los recibos ya existen. No crees otro motor, router, memoria ni bus.
5. **Sin autoridad para los modelos.** Lo que sale de un LLM o de JEV lleva `authority: "none"`. Identidad, tenant, rol y política vienen de puertos confiables (`CognitiveIdentity`). Si falta contexto, se deniega.
6. **Sin dependencias nuevas.** No cambies `package.json` ni el lockfile. Usa zod, `node:test` y lo que ya está instalado.
7. **Persistencia aislada.** Si tu carril necesita tablas, se llaman `transversal_<tuCarril>_*` (por ejemplo `transversal_ag04_thread_state`). Las creas con una función `ensureSchema(db)` exportada desde tu carpeta, con RLS por tenant siguiendo `engine/cognition/v2/rls.ts`. Tus tests la llaman; el cableado la registrará.
8. **Tests en tu carpeta de tests** (`tests/transversal/agNN/*.test.ts`), con `node:test` y `assert`. Se ejecutan con:
   `npx tsx --import ./tests/setup.ts --test "tests/transversal/agNN/*.test.ts"`
   Prueba la vía positiva y las negativas: otro tenant, persona revocada, ambigüedad, duplicados, revisión obsoleta, presupuesto, cancelación.
9. **Determinista.** Usa `TransversalClock` para la hora y los ids. Nada de `Date.now()` ni `Math.random()` en la lógica.
10. **Honestidad.** Registra cada prueba como PASS, FAIL, SKIP, TODO o NOT_RUN. Una prueba con dobles no certifica el sistema real; dilo.
11. **Git.** Commits pequeños en tu rama `campaign/transversal-v3/agNN`, con mensajes `feat(transversal-agNN): …`, `test(transversal-agNN): …` o `docs(transversal-agNN): …`. Haz push al final de cada macroturno. Nunca merge, rebase sobre otra rama, force-push ni despliegue. No abras PR salvo que el fundador lo pida.
12. **Antes de cada push:** el check de propiedad, tus tests, el test del contrato (`npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts`) y `pnpm typecheck` en verde.

## Macroturnos

Haces 4 macroturnos ([MACROTURNOS.md](MACROTURNOS.md)). Ejecuta **solo** el que te pidan y termina con el informe de cierre. Al final de cada uno escribe `agentes/AGNN/MTk.md` con:

- qué has hecho (archivos);
- pruebas ejecutadas con su resultado;
- qué queda pendiente;
- riesgos.

Sin relleno: frases cortas y en español.

## Tu identidad en la campaña

Sustituye **NN** por tu número de carril (01–12) en todas las rutas.
