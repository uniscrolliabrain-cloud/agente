# MT12 — Matriz de integración selectiva
Main observado: 2a8feb920ecb1358cc28881b927afe2b9bddae53. No modificar backend ni conectar puertos en este MT.

| Miniapp | Patrimonio real comprobado | Brecha | Orden |
|---|---|---|---|
| Conversaciones | apps/web/src/api/threads.ts: listThreads, getThread, createThread, appendThreadMessages; chat canónico | Adaptar al useChat existente, no crear un segundo envío ni simular mensajes del modelo. Contexto Git aún no verificado. | 1 |
| Ejecuciones | apps/web/src/api/codeWork.ts: listCodeWork, delegateCodeWork, decideCodeWork; engine/execution/code-run.ts: executor, bridge, recibos | Conectar primero lectura y estados; delegateCodeWork admite prompt y requestKey, no es terminal arbitraria ni prueba de revisión exacta. | 2 |
| Campañas | recovery/agntia-code-governed: engine/code-campaign-store.ts y rutas de campaña | Recuperación no fusionada. Conciliar proyecto, repositoryId, versión, atribución de tarea y validación de HEAD. | 3 |
| Repositorios | code/tool-gateway.ts: github.repo.read, github.branches.read, github.prs.read | Operaciones fijas al repo agente, no catálogo multitenant ni SHA por rama. No exponer gateway directamente; obtener catálogo autorizado de repositorios y verificación de identidad Git. | 4 |
| Modelos y permisos | code/providers.ts, code/tool-gateway.ts, CodeBridgePort; UI histórica CodePermissions | Catálogo y permisos históricos no son autoridad del Kernel. Integrar lectura y propuestas versionadas, no restaurar proxy retirado. | 5 |
| Editor | code-run y Computer; editor local ya comparte borradores | No se ha demostrado una API canónica de listado/lectura/edición exacta por repo y revisión. No confundir prompt del coder con escritura de archivo confirmada. | 6 |
| Revisión y entrega | gateway github.prs.read fijo; recovery conserva preparación de ramas | Falta comprobar operaciones gobernadas de commit/push/PR y recibos verificables por SHA, rama, actor y tenant. Merge separado. | 7 |

## Defectos transversales observados
- Contratos studio-ports.ts son propuestas de presentación, no implementación ni API definitiva. Adaptar al sistema real.
- Las siete miniapps están montadas únicamente en preview. No hay certificación de uso autenticado Founder/Maitreya.
- Borradores locales no sobreviven al desmontaje del shell; no son persistencia.
- El contexto seleccionado no equivale a autorización. El SHA introducido no equivale a una revisión comprobada.
- CI anterior: web y worker typecheck verdes; unit bloqueado por TS2835 en tests/centro-mando-espacial.test.ts. Run siguiente 49911719694 fallido, requiere diagnóstico separado. QA navegador no demostrado.

## Primera conexión recomendada
Reutilizar el contrato y hook de conversaciones canónico, primero lectura y recuperación de hilos en sesión autenticada, conservando el shell. Ningún acceso a /api/code. No abrir todos los puertos a la vez. Aceptación: mismo hilo canónico, tenant correcto, borrador aislado, ningún envío duplicado, errores explícitos y QA real.
