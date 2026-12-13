# Pendientes diagnosticados (fuera del PMV; decisión de core)

| # | Pendiente | Dónde | Diagnóstico |
|---|---|---|---|
| P1 | Memoria por agente: hoy las 5 memorias V2 son del humano y las ven todos los agentes | `cognition/v2/memory.ts` (`FiveMemories.propose`), `context.ts#getSnapshot` | Haría falta un discriminador de persona en el registro o la visibilidad, filtrado en el snapshot y una política PDP. Cambia el schema de `cognition-v2.ts` |
| P2 | Los turnos de chat no generan memoria episódica | `human-turns.ts`, `memory.ts#fromEvent` | Definir qué evento de turno origina memoria episódica y con qué consentimiento |
| P3 | Las `*Refs` profesionales están vacías | `actor/professional.json`, `actor/cognition.json` | Rellenarlas con IDs reales del catálogo (por ejemplo, los SOPs de `clientes/agntia/sops.ts`) cuando proceda; no inventarlas |
| P4 | Revisión 2 de un actor sin borrar la base | `scripts/lib/viva-actor-publication.ts` | El arnés solo publica la revisión 1 |
| P5 | Chat web con `state.personaId` | `engine/conversation.ts:148`, `apps/web` | Sin verificar |
| P6 | System prompt v0.1 íntegro de LAIA | `conversation-profile.ts` | Ahora va destilado en 10 pautas (el perfil está limitado a 8 KB). Si se quiere íntegro, debería ser un artefacto versionado de clase canon, no un system prompt libre |
| P7 | Doble identidad de LAIA y Marcos: operativa en el tenant `agntia` (`persona.json`, SOPs) y gobernada `agntia-*` en el PMV | `clientes/agntia/personas/{laia,marcos}` | Cuando el compilador empresarial publique identidades gobernadas en `agntia`, unificar con `identityId`, sin fusionar por nombre |
| P8 | Error de typecheck en `main` (`chat-history.ts:87`) | arreglo en `core-01` (`2194aa37`) | Llega con el merge de core-01 |
| P9 | Ana (RRHH) queda fuera del roster de 5 | `founder-organization.ts` | Sería una sexta posición |
