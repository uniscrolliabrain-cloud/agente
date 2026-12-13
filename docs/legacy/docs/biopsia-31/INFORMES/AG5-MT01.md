# AG5 / MT01

**PARCIAL** — base bd700a7e8e11d633ae3eaada9eca62ca020fcc6d; rama biopsia-31-ag5; final MT01 cfdc6c6a2ee99e3eb9dd06750fe5798e7637a098. Informe publicado retrospectivamente al inicio de MT02 porque quedó pendiente en MT01.

## Evidencia y cambios
BIO-29-001: purga scoped sin RLS podía borrar filas de otros tenants. db.ts/purgeOlderThan valida días, scope, prefijo y aplica predicado físico; db-tenant.ts propaga scope y mantenimiento por tenant. Commits [8615d4a6](https://github.com/uniscrolliabrain-cloud/agente/commit/8615d4a6f3d0d9ffdae289757096b9903b913a8a), [8bc4fa78](https://github.com/uniscrolliabrain-cloud/agente/commit/8bc4fa781b925cd75ae2bae7a409971f007345e6). Retención de system-events intacta. BIO-29-002: [7fbabcd9](https://github.com/uniscrolliabrain-cloud/agente/commit/7fbabcd9cc0168f5728bbf4ae4f2d831a36a965d) verifica trigger, roles y coincidencia de predicados USING/WITH CHECK; no valida aún equivalencia completa con política esperada. BIO-29-005: [03df8090](https://github.com/uniscrolliabrain-cloud/agente/commit/03df80903ce2b940f36ac8bd19135a2d45304771) añade microsegundos y desempate físico; [cfdc6c6a](https://github.com/uniscrolliabrain-cloud/agente/commit/cfdc6c6a2ee99e3eb9dd06750fe5798e7637a098) expone scanByStatusWithTenantCursor. Consumidores antiguos conservan cursor de dos componentes: pendiente migración coordinada service.ts (2956,3000) y preservar tenant/owner del resultado. No afirmar cierre total.

## Fuentes y arqueología
BIO-29 completo; consultas parciales BIO-02/04/09/11/30; intento de lectura masiva excedió límite de herramientas, no se afirma lectura de 30. Mapa central, reconciliación/anexo/plan arqueológico consultados; C05 54f7fbfe storage.ts (blob 8beea773) comparado con versión actual: mecanismos de journal y cursor presentes, esquema antiguo no importado; ADAPTACIÓN innecesaria en MT01. BIO-22 plantilla.

## Validación y residual
Commits API GitHub, no terminal de pruebas del repositorio disponible; sin CI ni PG real ejecutados. Residuales: CAS, fallback scans y verificación exacta RLS; pruebas con tenants A/B, empates timestamp/id y roles restringidos. Solo tres archivos propios; sin merge ni despliegue.
