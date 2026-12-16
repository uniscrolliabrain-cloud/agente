# AG01 — MT1 parcial

Implementación inicial: `apps/server/src/engine/transversal/directory/index.ts`, commit `ccaa09b0cd678be07e2f777d9125d6f6e00b9982`.

Fuentes: PersonaRegistry.get/list (registry.ts), authorizedConversationProfile (conversation-profile.ts:22), UserService.list (users.ts:72), tenant.findMembership (engine/tenant.ts:155), membershipsFor (:246), agentAvatarSchema (agent-persona.ts:83). El adaptador de miembros debe aportar una instantánea local autorizada y vigente; no se ha cableado. Alias y publicación de avatar requieren fuentes confiables, sin inferir visibilidad de una URL.

Decisión: coincidencias cercanas se consideran ambiguas, priorizando seguridad. No se modifican archivos existentes ni contratos.

El fundador autorizó omitir controles no ejecutables. Ownership, typecheck, contrato, pruebas y latencia: NOT_RUN. Pendiente escribir pruebas y verificar el módulo; no se certifica MT1. No merge ni despliegue.
