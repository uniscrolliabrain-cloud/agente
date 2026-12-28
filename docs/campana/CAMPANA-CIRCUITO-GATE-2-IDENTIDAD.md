# Gate 2 — Identidad resuelta y fail-closed

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.

## Diagnóstico a revalidar

La auditoría de Muse identificó fallbacks de tenant/persona/owner en servicios, conversación, runtime, Code y audit trail. Son rutas reportadas por una inspección anterior; Freebuf debe confirmar si siguen activas y qué entradas las alcanzan en el HEAD de ejecución.

## Contrato

1. Resolver identidad en una frontera común por tipo de entrada: tenant, actor, persona opcional, owner/subject, fuente y motivo de resolución.
2. Tenant, actor, persona, owner y rol son dimensiones diferentes. Persona puede ser null; nunca rellenar con Laia.
3. Sin tenant/actor válido para una operación empresarial: rechazar con error tipado o depositar en bandeja de no resueltos. Cero efectos y cero escrituras de memoria atribuida.
4. Entradas de sistema (cron, webhook, workers) usan identidad de servicio explícita y limitada; no se hacen pasar por owner humano.
5. Agntia Code y Gonzo/juego conservan sus propios registros y principales; no se fuerzan a tenant/persona de empresa.
6. Auditoría puede registrar intento sin identidad resuelta, usando contexto mínimo y motivo; no inventa tenant.
7. Los fallbacks legacy no se borran en esta campaña: quedan fuera del camino canónico, observados y cubiertos por pruebas negativas. Su retirada se decide después mediante auditoría cruzada.
8. Los registros históricos con tenant/persona ambiguos se inventarían y marcan unknown/orphaned; no reasignar automáticamente.

## Patchset a estudiar

- Mapear todos los entrypoints y sus resolvers reales.
- Elegir/adaptar resolución canónica reutilizando TenantService/tenant principal existentes.
- Recablear entradas una por una y preservar contratos legacy.
- Añadir bandeja de no resueltos donde tenga sentido operativo.
- No crear una segunda identidad paralela ni un nuevo servicio de tenant.

## Puertas

- Cada entrada sin identidad válida falla cerrado y no ejecuta.
- Cron/worker usa principal de servicio explícito y limitado.
- Ningún fallback inventa tenant/persona/owner en el camino canónico.
- Tests negativos prueban que rutas legacy no son alcanzadas desde entradas actuales.
- Los datos ambiguos permanecen identificados como tales y se pueden revisar.

## No hacer

No borrar fallbacks, no reasignar datos, no rotar secretos ni purgar historia sin aprobación de Alfonso; no convertir la identidad de sistema en identidad humana.

**Cierre:** toda operación nueva tiene identidad real y auditable o no ocurre.
