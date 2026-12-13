# AG1 / MT02 — PDP, roles y permisos
2026-12-13 · REV3 · biopsia-31-ag1 · Estado IMPLEMENTADO PARCIAL, verificado por API; sin certificación.

## Fuentes
Adenda REV3 y propiedad central reconsultadas; MT01 y BIO-02 hallazgos 004–009 contrastados contra fuentes de rama. BIO-22 sigue plantilla; índice de biopsias sin informe arqueológico nuevo localizado. Se conserva revisión transversal previa MT01 (29 informes recuperados, revisión focal, no lectura analítica exhaustiva). CORE02 y CORE13 ya contrastados en MT01; no candidato histórico adicional comprobado compatible para estos cambios. No merge ni cherry-pick.

## Código y commits propios MT02
- f4551a3422eeea4a27fc4691f25b4e525efd6123 PDP: valida actorSchema, tenant, active, human.id/userId, agent.id/runtimeId. Puerto resolveHumanRoles y requireFreshHuman. Permisos vacíos denegados incluso con motor legacy permisivo; role releído tras engine; condiciones sin valor no conceden.
- 1d11cd1cbf8143dec7379914d04e0b821c8a72ba FieldFilter: clasificación explícita, alias de recurso, DTO de listados reales de project/file/task/sop/artifact/action/notification, redacción de desconocidos/secret, PDP por campo incluso internal/public. Contratos verificados por lectura de portfolio-routes, document-read-routes, task-board-read, chat-sop-catalog y shared-projection (estos últimos por búsqueda y lectura selectiva); no certificación de todos DTO.
- c957a99b1083a70a73b4dc42f534bf2d4c2f6364 withWrite: copia de estado antes del callback, binding id/tenant, campos modificados clasificados y autorización por campo, revalidación antes de escritura, CAS por version cuando existe o datos observados, insertIfAbsent para alta. No eliminación implícita de campos por merge JSONB. Parámetro legacy conservado pero no habilita put incondicional. Limitación: Store CAS usa contención JSONB, no igualdad exacta del documento; CAS sin version no demuestra exclusión de cambios aditivos. Requiere revisión de version monotónica en todos escritores, no modificar db.ts (AG5). Callback debe ser puro, no efectuar acciones antes del guard; no certificado.
- 854337a935953cffc747d3e232a96fec6a3a9137 withRead: autoriza antes de lookup; verifica identidad de registro/tenant; filtra y reautoriza antes de callback.
- 9557d648687ccbdb7d409fcf2aa491cd7923f606 PEP: comprueba principal mediante PDP.currentContext.
- 36b417c38a5b57e2afff102e4acfa9ebe64f8a49 policies: retira generación insegura de grants genéricos desde rol específico (función conservada, devuelve vacío; búsqueda no localiza consumidor productivo). Usar PDP live.
- de01b41ceeae52ffab796d0bdf1e072e25064856 human-authority.ts: puerto fresco de cuenta/membership/suspensión; owner, admin→manager, member→employee; fallback legacy explícito sin historial durable.
- 45353c185cb54db2d99ae29973938564654ad5fc 4 pruebas focales nuevas, no ejecutadas.
- 57d455d8b0e71053ca30cd2e2b11b2cb1cf902ff tenant-permissions: rechaza membership malformada y rol inválido, matriz retorna copia.

## Convergencia reservada
app.ts líneas 414–421: incorporar antes de new PDPCtor:
```ts
const { createHumanRoleResolver } = await import("./engine/authz/human-authority.ts");
const resolveHumanRoles = createHumanRoleResolver({
  users, tenants: tenantService,
  legacyFallbackAllowed: compositionMode === "legacy" &&
    (config.mode === "sample" || config.authProvider === "session"),
});
```
Añadir al objeto de opciones de PDPCtor `resolveHumanRoles, requireFreshHuman: true,` conservando getAgentRole existente. Revisar también contextos c.get("ctx") usados directamente por rutas; PEP adjunta authz.ctx verificado, no sustituye automáticamente todos consumidores. No garantizar revocación en todos efectos por PDP. Motor PolicyEngine.can (fuera de propiedad AG1) concede permissions vacío: coordinar cambio para gobernado, y verificar AgentGovernance/fallback callers; no aplicar ciegamente a legacy. El PDP ya deniega localmente. AG10: AssignmentService usa withWrite, sigue pendiente lifecycle y autoridad de delegación; verificar binding de owner físico, status y campos, no crear grant genérico. AG5: CAS por revisión explícita y ownership físico. AG3: Gate activo y OAuth fresco como dependencias, no editar.
 
## Verificación y concurrencia
Compare desde 1503320444545a5d2dad64af80efbfbcea3f316c: 10 commits, 10 archivos; nueve commits propios MT02 listados y un cambio concurrente no creado en este turno en engine/auth/jwt.ts, constatado por lectura remota: ahora exige instanceof JwtMembershipActorResolver o 503 JWT_RESOLVER_NOT_WIRED. No revertir. Esto evita alta implícita pero bloquea autenticación Supabase mientras app.ts siga montando ActorService. Aplicar hunk MT01 prioritariamente; revisar compatibilidad de test doubles. HEAD verificado 57d455d8b0e71053ca30cd2e2b11b2cb1cf902ff. No main, merge, despliegue. Pruebas y typecheck no ejecutados (API GitHub). Validar regresiones legacy y DTO de tipos antes de integrar; lectura de usuarios/membresías repetida por campo puede necesitar presupuesto sin perder revocación.

## Próximo MT
MT03 pruebas de fronteras y revocación, consolidar wiring mediante hunks, verificar compatibilidad y residuos de sesiones, altas y policy. No certificar cierre global.
