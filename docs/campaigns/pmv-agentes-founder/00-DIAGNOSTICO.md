# Diagnóstico

## Fuentes

- **Roster:** `docs/agntes/DOGFOODING-FOUNDER.md` y `packages/domain/src/actors/founder-organization.ts` (`founderDigitalPositions`): LAIA, Marcos, Pedro, Antonio y Juan (gestoría).
- **Oferta y discurso:** `clientes/agntia/agency.json` y "Estrategia comercial - Auditor e implementador IA.md" (ambos @ `6773bbd`).
- **LAIA:** system prompt v0.1 (rama `LAIA`, `docs/LAIA/system-prompt-v0.1.md`) y la reunión de creación (`clientes/agntia/personas/laia/training/meetings/001-…`), destilados en pautas.
- **Dossiers editoriales:** `clientes/agntia/personas/*/editorial`. Son finos y en parte reflejan roles antiguos; prevalecen la decisión del 2026-12-01 y `6773bbd`.

## Camino real de un agente conversacional

1. `compileActor` (`packages/domain/src/actors/compiler.ts`): manifiesto `reviewed` con procedencia commit+blob y componentes identity, professional y cognition con sha256.
2. `applyProvision` (`scripts/provision-vertical-slice.ts` → `lib/viva-actor-publication.ts`): instancia, publicación y contexto profesional, todo deshabilitado.
3. `POST /api/actor-activation/{requests,decisions,apply}`: activación con `owners=[founder]`, con recibo y evento.
4. `CognitionV2Runtime.chat` con `state.personaId` compone el prompt Fast a partir del perfil (`renderConversationProfile`), los `topics` del contexto profesional (`readPublishedActorProfessionalContext`), el snapshot de memorias autorizadas y las reglas de no afirmar sin recibo. El modelo no recibe herramientas.

Referencia probada: `tests/viva-c10-positive-slice.test.ts`.

## Hallazgos

| # | Hallazgo | Decisión |
|---|---|---|
| H1 | `clientes/agntia/personas/{laia,marcos}/persona.json` son personas operativas de `agntia` desde `6773bbd` | No se tocan; fuente propia en `actor/identity.json` |
| H2 | La plantilla `_template` crea instancias genéricas `laia`/`marcos` en cada alta → `ACTOR_PERSONA_ALREADY_INSTALLED` | `personaId` = `identityId` (`agntia-laia`, …) y alias cortos en el chat |
| H3 | Sin activación con el humano en `owners`, el runtime deniega (`PERSONA_CONVERSATION_DENIED`) | Activación gobernada por HTTP |
| H4 | `approvalId` de activación debe cumplir `^actor-activation:[a-zA-Z0-9_-]{1,80}$` | `actor-activation:pmv-<id>-<ts>` |
| H5 | El bundle exige al menos una conexión | Conexión `postgres/dataset` declarativa |
| H6 | La procedencia exige bytes de un commit | El arnés lee con `git cat-file` en `HEAD` y se niega con cambios sin commit |
| H7 | Las memorias V2 son del humano: los 5 agentes ven las mismas memorias del founder | Documentado (`PENDIENTES.md` P1) |
| H8 | `/api/cognition-v2/working` fija TTL de 5 min; `FiveMemories.working` admite hasta 1 h | El arnés usa 1 h |
| H9 | `scripts/` no entra en `tsconfig.json` | `tsconfig.pmv.json` aislado |
| H10 | Límites de schema: `tone` ≤120, `traits` ≤20×80, `quirks` ≤20×300, `topics` ≤50×200; perfil y contexto ≤8 KB cada uno; prompt + mensajes ≤32 KB | El generador lo valida; los prompts quedan entre 5,5 y 6,8 KB |
| H11 | El sandbox no tiene red a proveedores de LLM | Modelo simulado para verificar el pipeline; LLM real en la ola 3 |
