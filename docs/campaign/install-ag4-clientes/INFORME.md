# AG4-CLIENTES — informe acumulado

Destino: rama campaign/install-ag4-clientes de agente; integración por PR a biopsia-33-convergencia y main tras gates.

## Evidencia previa
Hijo: fc8d2e5 bridge, 992da96 pruebas, af5655e guía, 9598215 preparación, 9f75bba migración, 80dea6a persistencia, 2ea8218 servicio, 0364990 exports.
Padre: 46f4d7f informe inicial, f7a3a88 adaptador lectura, 64ad730 pruebas, e323b12 apertura, aaaa301 pruebas.
Todas son implementaciones sin certificación ejecutada en esta sesión.

## Rectificación
Convergencia: 243 commits sobre main al consultar. Bootstrap real: apps/server/src/engine/service.ts construye registry, toolExecutors y CapabilityRunner; app.ts comprueba bundles publicados después de construir AgentService. El montaje debe preceder dicha comprobación, con pins confiables y sin autorización implícita. No activar el adaptador sobre el package-tools antiguo que confirma resultados sin evidencia.

Bloqueos: no se dispone todavía del tarball compilado, lockfile actualizado, binding de identidad ni vertical ejecutada. El entorno de esta sesión no tiene checkout autenticado del repositorio ni pnpm disponible en PATH. No declarar DONE. No ampliar capacidades del hijo. Priorizar una capacidad madura y pruebas reales sin comunicaciones.
