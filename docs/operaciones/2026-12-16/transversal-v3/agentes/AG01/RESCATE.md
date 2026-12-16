# AG01 — Informe integral de rescate y continuación (16-12-2026)

## Destino y evidencia
Rama inicial común de campaña: campaign/transversal-v3/base (MT00). Base de main documentada: 410be41a. Rama de trabajo: campaign/transversal-v3/ag01. Este informe permite a Claude Code/Codex recuperar el trabajo sin depender de este chat. No es una certificación ni un merge. Revisar también el HEAD actual de ag01, que puede haber avanzado desde esta lectura.

## Inventario de commits confirmados por GitHub
- ccaa09b0cd678be07e2f777d9125d6f6e00b9982: directorio inicial.
- 0fcf8c0aa5b791d16aeec98e4598c63d31d18f78: MT1 parcial.
- e29896c69df36f2aa6915db6ca155a45b9f923c4: pruebas contractuales.
- 7233347de9e83e00252db0fddb641cf7c62fd540: ámbito conversacional, duplicados, ambigüedad.
- 81ee90d9b240600bd266c5d0e0c446c8fc72be42: adaptador de miembros.
- 4b6c255b7e4e5a2229df9c4a31246a898cc4a929: pruebas de revocación y duplicidad.
- f5d118be9cc79a1cbf016110d001d0110f53b116: WIRING.md.
- 165a1340e7a258f99cec11833e51eca015a9ced8: MT2.
- 6a7f7062a0bcf8c7003fc5a187f052ff4ca6196f: MT3.
- 38b2f736fc4eed11b5253e370802625008ac956a: MT4 parcial.
- 1fde46d8abcfba828e8e5c4ff4669eaa9036b580: FINAL.md.
- 02eed6664a881b878ca9dc71407508761130eafd: propuesta de patch.

Recuperar de la rama AG01, no reescribir desde cero:
- apps/server/src/engine/transversal/directory/index.ts (createInterlocutorDirectory, normalizeMention, DirectorySources, LocalHumanMember).
- apps/server/src/engine/transversal/directory/members.ts (prepareMemberSnapshot).
- tests/transversal/ag01/directory.test.ts.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG01/{MT1,MT2,MT3,MT4,WIRING,FINAL}.md y cableado.patch.
No cambios de AG01 en archivos compartidos, contratos congelados, main ni despliegue durante el trabajo original. El fundador autorizó omitir controles no ejecutables; todos esos controles siguen NOT_RUN, no PASS.

## Código nativo recuperable (leído en rama de campaña)
- packages/domain/src/transversal.ts: InterlocutorRef, Candidate, Resolution, Display, presupuestos lexicon 15 ms, jev 1200 ms, connecting 1500 ms; flags TRANSVERSAL_V3 y TRANSVERSAL_V3_TENANTS.
- apps/server/src/engine/transversal/ports.ts: InterlocutorDirectory.list/resolve, TransversalPorts y TransversalOrchestrator. Congelados durante campaña.
- apps/server/src/engine/agents/personas/registry.ts: PersonaRegistry.get/list por tenant; activation; canStartWork verifica enabled, owners y unicidad de identidad gobernada. resolveIdentity verifica revisión y digest. La presencia en caché no acredita publicación durable.
- apps/server/src/engine/agents/personas/conversation-profile.ts: authorizedConversationProfile (línea 22), puerta nativa de selección; conversationProfile y renderConversationProfile. Perfil descriptivo, no permiso de herramientas.
- packages/domain/src/agent-persona.ts: agentAvatarSchema (83), persona displayName, role, avatar, metadata (120–131). No existe campo alias explícito en el perfil conversacional leído; no considerar metadata libre como fuente gobernada. El esquema de avatar no acredita visibilidad pública.
- apps/server/src/users.ts: UserService.list (72) devuelve usuarios globales, getById (77), active, name, id. No devolver email ni registro global al cliente.
- apps/server/src/engine/tenant.ts: TenantService.findMembership (155) sin caché, verifica id/tenant/user/rol; membershipsFor (246); tenantState; revocación. No usar fallback legacy ni caché como autorización.
- apps/server/src/tenant-principal.ts: 117–140, selección de tenant/membresía vigente y errores de DB.
- apps/server/src/engine/agents/personas/organization-instances.ts: readOrganizationInstances valida scope y composición y fija identidad/revisión/digest; no es fuente directa de miembros humanos.
- packages/domain/src/actors/compiler.ts: valida aliases del manifest (localizado por búsqueda en main, no auditado completo). Investigar lectura publicada nativa, no introducir catálogo paralelo.
- apps/server/src/engine/actors/service.ts: actor humano y memberships; no usar caminos de alta automática para enumeración.
- apps/server/src/engine/cognition/v2/runtime.ts: chat(), identidad autenticada y humanText líneas 263–272; personaId y resolveAuthorizedProfile 272–282; reconcilePersonaActivation; readPublishedActorProfessionalContext; digest, assertPersonaCurrent; historial recentCompleted filtrado por persona/digest; prepareProfessionalProjection; revalidación antes del primer token y durante stream. Conservar todas estas garantías.
- docs/operaciones/2026-12-16/transversal-v3/{README,DIAGNOSTICO,CABLEADO,PROMPT-MAESTRA,MACROTURNOS}.md: diagnóstico y orden de integración. DIAGNOSTICO identifica selector manual ya conectado, falta de intención textual y circuito durable; no sustituir la arquitectura por otro motor. HandoffService legacy, Slow proposals, delivery-recovery y notifications-stream son candidatos existentes señalados por documentación, no auditados directamente por AG01.

## Revisión cruzada
AG11: leído apps/server/src/engine/transversal/orchestrator/index.ts en campaign/transversal-v3/ag11 (blob d61331b5cf15052f39422dfcba165ef1a687eae1). Consume directory.list y resolve, trata ambiguity/not_found, llama authority.decide y comprueba proposalId; usa thread apply/read, bridge y presenter. Para humanos envía solicitud durable, no confirma que se hayan conectado. Defecto relevante: solo pasa displayName al clasificador, omite roles y aliases. Probar AG02 con «ventas», «la publicista», alias y selector manual. El selector manual actual también pasa por resolve libre, podría encontrar homónimos; conviene resolver ID exacto desde lista autorizada para selección explícita sin romper semántica de texto libre. No auditados otros carriles ni se afirma estado global. AG11 acumula presentations y las devuelve al final; comprobar emisión real de connecting antes de operaciones lentas. No asumir que bridge o recibos funcionan por lectura estática.

## Defectos y limitaciones del propio código AG01
- No se ejecutó typecheck, ownership, tests, contrato ni latencia; no hay certificación. Revisar imports relativos, firmas, configuración TS, schemas y errores de compilación.
- members.ts prepara snapshot por turno con UserService.list global y findMembership secuencial por usuario; coste O(n) global y consultas DB. Sustituir por lectura tenant-scoped nativa autorizada si existe; medir presupuesto global. Nunca cachear entre turnos sin evidencia de revocación. Snapshot puede quedar obsoleto incluso durante turno; AG03 y runtime deben revalidar actor y target antes de aplicar y antes de emitir. No confundir snapshot con permiso.
- visible es callback inyectado sin política real conectada; aliases/publicAvatar también son callbacks sin fuente gobernada cableada. No devolver datos sin evidencia. Evitar convertir roles de membresía en profesiones humanas si no hay fuente.
- El algoritmo considera coincidencias de primer nombre y margen 0.160001 ambiguas, incluidas id/name/alias/role; revisar falsos positivos, normalización, duplicados y selector manual. No resolver ambiguos por orden. list devuelve score 1/matchedBy id como metadato descriptivo, no autoridad.
- Las pruebas usan dobles de registry, no registry real. Añadir tests nativos con personas gobernadas, autorización revocada, snapshot fallido, política visibility, alias/avatar reales, duplicados, latencia, integración AG02/03/11. El test de 50 no certifica Postgres ni tiempo global.
- El patch documental es propuesta parcial de helper directory-wiring.ts, no generado mediante git diff real ni aplicado. Revisar con git apply --check y regenerar al integrar; no tratarlo como patch de runtime completo. La factory transversal aún no existía en la base leída. WIRING.md y FINAL.md declaran pendientes.
- El informe MT1 original quedó parcial y MT4 no certificado. Los porcentajes del chat fueron estimaciones, no métricas de completitud.

## Orden de rescate recomendado
1. Fetch de base y 12 ramas; inventario de commits reales y diferencias; conservar trabajo, comprobar si existen entregas posteriores.
2. Integrar de forma controlada los archivos disjuntos; este informe es adicional en base, no código. Revisar ownership y contratos. No sobrescribir main entero.
3. Ejecutar node scripts/transversal/check-ownership.mjs AG01 en su rama; npx tsx --import ./tests/setup.ts --test "tests/transversal/ag01/*.test.ts"; test contractual tests/transversal/contract.test.ts; pnpm typecheck. Registrar salida real. Corregir fallos.
4. Construir puertos reales en engine/transversal/index.ts, con composición por turno tras identidad y flags, reconciliación de activaciones y política autorizada. Coordinar con factory AG11; un único orquestador. No ejecutar preparación cuando bandera apagada.
5. Conservar autoridad nativa y revalidación. Integrar runtime y web conforme a CABLEADO.md. Medir tanto resolución local como preparación global y latencia hasta connecting.
6. Ejecutar escenarios AG12 con puertos reales, dos tenants, revocación, homónimos, transferencia a Marcos y vuelta a LAIA, contexto RAG autorizado, encargos y entrega asíncrona, humanos y recarga. Verificar en entorno real antes de afirmar éxito.

Objetivo del fundador: hablar naturalmente con Fast y que el runtime/kernel/cognición cambien de interlocutor real, con system prompt, contexto y RAG pertinentes, mostrando «Conectando con Marcos…». Marcos equivale a Ventas y LAIA a Manager; no crear agentes residentes ni entidades duplicadas. El directorio solo resuelve; no decide ni ejecuta transferencias.
