# AG01 FINAL — R3
5/5 macroturnos documentados, misión PARCIAL/BLOQUEADA, no terminada según R3.
# AG01 MT05 — cierre parcial y corrección de compatibilidad
Base campaña/candidato 849e1383f81d502411ae35a72a9a66781a822d09; base MT05 0a7cfbd516bae43bd3d0e0a33f0eb575793afc02; HEAD 1de7312249480e370c8a8165ae135e5692e4e11f. PR acumulado https://github.com/uniscrolliabrain-cloud/agente/pull/127 hacia candidato, abierto draft no merge.
## Regresión real
CI MT04 49696035469 FAIL, job 153081402429: TS2345 en representation-selection.ts:67, runtime.ts:128 y :277, por cambio de tipo de puerto AG01. Worker/web PASS; pruebas unitarias no alcanzadas. Se corrige en e7095e80b13b0999e40a5f34b0ddf6a627f590ba conversation-profile.ts: compatibilidad estructural con get, canStartWork opcional; identidad gobernada sin capacidad de verificación de unicidad se deniega, no se confía en caché reducida. 1de7312249480e370c8a8165ae135e5692e4e11f tests/agntes-conversation-profile.test.ts cubre puerto reducido. No se toca runtime ni representation-selection. No afirmar compatibilidad conductual de todos los fixtures hasta CI; si hay adaptadores reducidos gobernados deben proporcionar verificador con dueño AG12/10. Revisar montaje real y coaceptar.
## Perfil y representación
conversation-profile.ts renderConversationProfile distingue Fast/Slow, authority none; actor-knowledge.ts readPublishedActorProfessionalContext verifica publicación y recibos, runtime.ts consume antes y después; representation-selection.ts readActor consume ambos y revalida mediante proveedor, PDP, digest. Equivalencia parcial por pruebas pendientes, no duplicar. Compiler y publishActorIdentity conservados. PMV tres componentes JSON, no incorporar MASTER-PROMPT arbitrario ni afirmar retrato/voz publicado. Fuentes durables organización/posición/rol y conocimiento autorizado AG11/12/02 pendientes; no nuevo store, grants o efectos externos.
## Gates
MT01 49686683143 SUCCESS; MT02 49695121557 in_progress, MT03 49695716919 in_progress al consultar; MT04 49696035469 FAILURE; MT05 CI no listado aún en consulta inicial. Local NOT_RUN. Comandos pnpm typecheck; pnpm exec tsx --import ./tests/setup.ts --test tests/agntes-conversation-profile.test.ts tests/ag01-persona-selection-r3.test.ts tests/viva-actor-knowledge.test.ts tests/persona-chat-web-hybrid.test.ts tests/agntes-organization-instances.test.ts tests/ag12-professional-projection.test.ts. No integración en candidato ni coaceptación bilateral. Lectura histórica íntegra pendiente. No cierre de circuito.
## Handoff
AG02/12 perfil y representación; AG08/09 selección y continuidad; AG11/12 fuente durable C05; AG08/09 C11 humano. AG-CONVERGENCIA no debe fusionar PR hasta nuevo CI y verificación de consumidores, ni absorber desarrollo funcional faltante. Mantener PR122, no main/deploy. Reabrir AG01 si falla prueba o falta conexión de su ámbito. Estado PARCIAL/BLOQUEADO, no GO global.

## Ledger
MT01 42dea3c289ef19cdd6103e841389df2ad6c08d73 / 61d67542db534f305d6217fae82487b61e20d25c; recibo 7121f76dbcbbdd7afa0518d3fb65c72ad7ab6199.
MT02 323f9386e51788e2cb7d260df26db756c108e8be / 803dbf514b5aa93c1ea1b40611d02707460abb1d; recibo 7094dd072eb870f4f0f3930ac15f588bbbbe9884.
MT03 26e529d0f3cfaed90a16f484301f5a15cd8bb857 / 46df4d30a622cd6f93422d9d73e9dd58b6c706f2; recibo 5a78bf3652f3363542ef9e5edb948ebda2c82641.
MT04 3a38b292f3ceda54918511a1d6960a7209ad8c30 / 0a7cfbd516bae43bd3d0e0a33f0eb575793afc02; recibo bda9c43d98f00abcd12c7090bda4f9c7ed637b11.
MT05 e7095e80b13b0999e40a5f34b0ddf6a627f590ba / 1de7312249480e370c8a8165ae135e5692e4e11f; recibo b5e233f47c5bd32cd17dc00441fa2117ddc890e3.
C01 parcial perfil publicado, C02 parcial selección, C05 bloqueado fuente durable, C11 bloqueado integración humana, C14 pendiente gate candidato. No afirmar efectos externos ni certificación. Rollback: revertir deltas propios en orden inverso mediante integrador, no force push; mantener autoridad vigente.
