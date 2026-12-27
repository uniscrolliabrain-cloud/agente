# AG10 — MT1
## Entrega
- humans/index.ts: esqueleto HumanChannel, disponibilidad y dependencias inyectadas.
- tests/transversal/ag10/human-channel.test.ts: tres casos activos y seis TODO; dobles locales.
## Reutilización
- apps/server/src/users.ts:72-83, UserService.list/getById; comprobar active además de membresía durable.
- apps/server/src/tenant-principal.ts:60-61,117-137: membershipsFor y selección de tenant.
- apps/server/src/engine/presence.ts: PresenceService.query (solo recurso, ausencia no equivale a offline).
- apps/server/src/db.ts: Store, rawQuery, transaction, afterCommit.
- apps/server/src/engine/cognition/v2/rls.ts: withCognitionTenant e instalación RLS.
- ports.ts y transversal.ts congelados, no modificados.
## Verificación
Founder autoriza explícitamente continuar sin controles locales no disponibles. Ownership ejecutable, typecheck, contrato y tests: NOT_RUN. Revisión manual de rutas: dentro del perímetro. No equivale a certificación.
## Pendiente
MT2: tablas, persistencia, idempotencia, inbox, eventos postcommit y tests createStore. Adaptador de membresía real compartiendo fuente con AG01 en cableado; sin asumir que un usuario activo es miembro. RLS por actor y tenant; no declarar entrega o lectura sin evidencia. MT3: negativos, concurrencia, Postgres condicionado; MT4: rutas Hono y patch de montaje. No esperar a otros carriles.
