# MT02 — Identidad, atribución y autoridad
## Auditoría transversal ChatGPT · macroturno 02

- Repositorio: `uniscrolliabrain-cloud/agente`
- Rama: `audit/chatgpt-coherencia-transversal-mt02-identidad-autoridad`
- Rama documental precedente: `audit/chatgpt-coherencia-transversal`
- Alcance: inspección estática de contratos y código; solo documentación añadida a esta rama.
- Fecha: 2026-12-28
- Tests, ejecución local, worktree y efectos externos: **NO ejecutados**.
- No se modificó código funcional, configuración, producción ni ramas de implementación.

## 1. Resumen ejecutivo

La arquitectura de autoridad está expresada en contratos y varios controles reales: el principal humano se deriva del JWT validado y de membership consultada en servidor; las rutas de propuestas no aceptan tenant ni proponente elegidos por el cliente; la propuesta declara `authority: "none"`; la política pura prioriza deny sobre review y allow, y deniega cuando no hay regla; el runner documenta controles obligatorios en el límite del efecto para operaciones privilegiadas.

Sin embargo, la garantía transversal no puede declararse cerrada. Hay rutas legacy y perfiles explícitos de compatibilidad; no se ha probado que todos los productores de acciones pasen por la misma puerta, ni que cada contexto de actor sobreviva de forma consistente a conversación, jobs, SOP, workers y reintentos. Parte de la observabilidad cognitiva se declara no fatal, por lo que su fallo no debe confundirse con fallo de autoridad, pero sí puede dejar huecos de trazabilidad. Además, el flujo de revisión documentado expone metadatos y declara que el payload propuesto no está disponible en esa vista, lo que puede impedir una aprobación humana suficientemente informada desde ese endpoint.

## 2. Evidencias directas de código

### E01 — Principal humano y tenant desde JWT/membership
Archivo: `apps/server/src/engine/auth/jwt-principal.ts`

- Rechaza claims tenant contradictorios entre `tenant_id` y `app_metadata.tenant_id`.
- Exige claim issuer-controlled, sujeto JWT válido y usuario vinculado a ese `sub`.
- Rechaza usuario inactivo, membership ausente y tenant suspendido.
- Relee usuario y membership tras la consulta asíncrona; comprueba identidad, tenant y roles admitidos antes de construir el `HumanActor`.
- El comentario explicita que seleccionar tenant no concede membership y que autenticación es read-only, sin provisioning incidental.

**Valoración:** control fuerte en esta ruta concreta; no demuestra que todos los endpoints/servicios creen principal usando este resolver ni que una autorización permanezca fresca hasta el instante del efecto.

### E02 — API de propuestas fija tenant y proponente en servidor
Archivo: `apps/server/src/engine/authority/routes.ts`

- Middleware exige owner autenticado y contexto tenant+actor.
- Schema de entrada humano es estricto y no incluye tenantId, proposer, authority ni createdAt.
- El servidor los incorpora desde `ctx`, asigna `authority: "none"` y llama a `gate.authorize`.
- La decisión de revisión recibe revision exacta y approve/reject; el contexto actor/tenant también viene de sesión.

**Valoración:** buena frontera anti-spoofing para esta API. Pendiente comprobar todas las rutas equivalentes, llamadas internas y clientes legacy.

### E03 — Contrato de propuesta limita identidad, evidencia y objetivo
Archivo: `packages/domain/src/operation-proposal.ts`

- Slow, humano y system son proponentes diferenciados por discriminated union.
- Objetivo solo SOP versionado o capability ligada a digest contractual.
- Propuesta marca autoridad none; no es un grant.
- Slow exige evidencia; cada referencia debe pertenecer al mismo tenant.
- System trigger y executorRoleId exigen schemaVersion 2.
- Resultado diferencia accepted+receipt, pending_approval+revision y denied+reason.

**Valoración:** contrato útil para separar propuesta/decisión/ejecución. El schema por sí solo no demuestra que evidencia esté autorizada, que actor siga activo o que cada consumidor vuelva a validar versión y scope.

### E04 — PDP deny-by-default y precedencia conservadora
Archivo: `apps/server/src/engine/authority/policy.ts`

- Matching incluye tenant, proponente, actor, roles, trigger, tipo/id objetivo, tags, riesgo y efectos.
- Deny gana a review; review gana a allow.
- Sin regla coincidente: deny.
- Riesgo inválido, regla inválida o regla de tenant ajeno produce deny.

**Valoración:** semántica conservadora en la función pura. Falta certificar carga, frescura, revocación y uso uniforme del PDP por cada camino de efecto.

### E05 — CapabilityRunner declara gobernanza en el límite del efecto
Archivo: `apps/server/src/engine/execution/capability-runner.ts`

- Comentario de contrato: capabilities con efecto externo o aprobación requieren principal resuelto, rol vigente, PDP y store de claims en cualquier perfil.
- `governed_v2` extiende esa exigencia a lecturas; `legacy_v1` mantiene ruta histórica para operaciones sin efecto ni aprobación.
- Hay registros de claim con fence, attemptId, fases de dispatch, digests y receipt estructurado.
- Existe verificador de generación de conexión vigente; ausencia del verificador implica que un efecto externo no se autoriza según el comentario de diseño.

**Valoración:** defensa significativa, pero el perfil default indicado en constructor es `legacy_v1`. Hay que inventariar los montajes reales y verificar que no haya capabilities de efecto clasificadas erróneamente como inocuas, ni bypasses al runner.

### E06 — SOP abre contexto de kernel con fallback no fatal
Archivo: `apps/server/src/engine/sop-executor.ts`

- `openSopTurn` crea KernelContext con tenant, owner, role agent, requestId y correlationId.
- Si falta kernel o falla el setup, devuelve undefined y el SOP continúa (`KERNEL_NONFATAL`).
- Escritura de Thoughts por paso se describe como no capaz de romper el SOP; fallos se ignoran.

**Valoración:** el SOP operativo no depende de la observación cognitiva para continuar. Esto puede ser correcto por disponibilidad, pero requiere separar claramente receipt operacional de telemetría/Thoughts y asegurar que la trazabilidad obligatoria de acciones no quede confundida con este canal best-effort.

### E07 — API review limita la información disponible
Archivos: `packages/domain/src/operation-proposal.ts`, `docs/manual/13-API.md`

- La vista de revisión declara `payloadAvailable: false`, presenta capability, operación, rol, principal, digest y conexión, pero no el input.
- Manual afirma que GET de reviews devuelve metadatos y no incluye la entrada propuesta; no basta por sí solo para aprobar de forma informada.
- La decisión está ligada a revision/hash exacto.

**Valoración:** posible bloqueo funcional/de seguridad del consentimiento informado: un aprobador no debe aprobar una acción que no puede inspeccionar en contexto seguro. Confirmar si otra UI/API autorizada entrega payload íntegro y digest-bound antes de aprobar.

## 3. Hallazgos / riesgos por cerrar

| ID | Hallazgo | Estado | Riesgo / siguiente evidencia |
|---|---|---|---|
| MT02-F01 | Resolver JWT y membership robusto en la ruta examinada | Confirmado en código | Seguir call graph de middleware y comprobar cobertura en todas las rutas privilegiadas |
| MT02-F02 | API de operación deriva actor/tenant desde sesión | Confirmado en código | Buscar rutas internas/legacy que acepten owner, actor o tenant desde payload |
| MT02-F03 | Propuesta no concede autoridad y PDP deniega por defecto | Confirmado en contratos/función pura | Verificar Gate, carga de policy, freshness, revocación y llamadas de todos los efectos |
| MT02-F04 | Runner tiene perfil legacy por defecto | Riesgo de configuración/compatibilidad | Inventariar composición real y asegurar efectos siempre gobernados; comprobar clasificación y bypass |
| MT02-F05 | Contexto SOP puede caer a ejecución sin kernel/Thoughts | Confirmado como fallback | Asegurar receipts y audit trail independientes, obligatorios y no best-effort para efectos |
| MT02-F06 | Vista de review no contiene input de propuesta | Confirmado en contrato/manual | Verificar experiencia de aprobación con payload protegido, versión y digest exactos |
| MT02-F07 | Ledger histórico registra retirada de persona/roleId de kernel personaId en ConversationAgent legacy; perfil profesional persistente y prompt registry aún pendientes, tests NOT_RUN | Evidencia documental histórica; no revalidada aquí | Trazar código actual de ConversationAgent y comparar V1/V2, evitando asumir que ledger describe HEAD actual |
| MT02-F08 | Pruebas adversariales transversales no ejecutadas | No probado | Tests tenant spoof, actor inactive/revoked, role stale, capability disabled, approval replay/hash stale, connection rotation, retry/fence race y cross-tenant evidence |

## 4. Invariantes que deben comprobarse end-to-end

1. Actor y tenant se derivan de una sesión/principal autenticado o de un trigger de sistema registrado; nunca de texto LLM ni de campos libres del cliente.
2. La identidad incluye actor, tenant, sesión/thread, correlation/request, proponente y executorRole; se preserva al encolar, reintentar, delegar y recuperar.
3. Todo efecto externo pasa por una autoridad única y fresca justo antes del dispatch; no basta una aprobación o policy snapshot antiguo.
4. La revocación de usuario, membership, rol, capability, conexión o tenant suspenso bloquea acciones nuevas y reintentos.
5. Propuesta, aprobación, dispatch, resultado confirmado y receipt son estados distintos; accepted no prueba que el efecto externo sucedió.
6. La aprobación humana inspecciona el payload real, destino, cuenta/conexión, riesgo y versión; la aprobación está ligada a digest/revision y no puede reutilizarse con input cambiado.
7. Receipts y audit trail críticos no dependen de la escritura best-effort de Thoughts o telemetría.
8. Una acción incierta tras timeout/reinicio se reconcilia antes de repetir; dedupe de evento no equivale a idempotencia de efecto.

## 5. Próximo trabajo de auditoría

- MT03: Runtime, efectos y receipts. Reconstruir cada call path de dispatch y probar en lectura qué caminos producen receipt, cuáles confirman efecto y cuáles pueden quedar en outcome_unknown.
- Después: Event Bus/consumers/replay; ficha y conocimiento empresarial; Cognición/memoria; workers/composición/flags; alarmas/reinicios; integraciones; backup/restore; E2E; matriz final de convergencia.
- No cerrar MT02 hasta contrastar el ledger histórico con el código actual y obtener pruebas ejecutadas de las invariantes anteriores.

## 6. Fuentes inspeccionadas

- `apps/server/src/engine/auth/jwt-principal.ts`
- `apps/server/src/engine/authority/routes.ts`
- `apps/server/src/engine/authority/policy.ts`
- `packages/domain/src/operation-proposal.ts`
- `apps/server/src/engine/execution/capability-runner.ts`
- `apps/server/src/engine/sop-executor.ts`
- `docs/manual/13-API.md`
- `docs/legacy/docs/agntes/IMPLEMENTATION-LEDGER.md` (evidencia histórica, requiere revalidación)

## 7. Limitaciones

GitHub code search y fetch de archivos usados como inspección estática. No se descargó ni ejecutó el repo, no se levantaron servicios, no se corrieron tests, no se verificó despliegue ni se hicieron efectos con proveedores. Las conclusiones son sobre los archivos examinados, no una certificación exhaustiva de todas las rutas del sistema.
