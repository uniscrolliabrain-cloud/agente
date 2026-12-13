# AG6 / MT02 — Replay, recibos y auditoría
Estado: implementación parcial, no certificada. Rama biopsia-31-ag6.
## Cambios y evidencia
- b46d670f64f89c8b14be919edde7d72cb7e3e8b7: BIO-30-002, log.ts: profundidad fail-closed, strings con patrones comunes de credenciales, bigint serializable, campos base protegidos. No garantiza eliminar secretos arbitrarios en texto libre.
- 43176a515d5cf2866ac50eefb2027324cd7b7645: BIO-30-003/004, StoreAuditStore: partición explícita y scope, comprobación del anchor antes/después de recorrer páginas, reintento de verificación concurrente, verifyAndAppend con lock de anchor y comprobación de cabeza verificada. Histórico pre-anchor sigue necesitando revisión.
- d364fca30d6b6c7c8acb06a10cfda4b1862d8fc6: BIO-30-005, fallback aggregate rechaza cobertura desconocida al alcanzar límite, no devuelve conteos engañosos.
- 07d771b211b5c94d225d523cdfedecf9902f43a3: timeline aplica ventana antes de límite; API replay legacy declara orden temporal, cobertura acotada y posible truncamiento; valida tipos.
- 1cbff9a764221ea8af2f545a23ea3dca8f8468a1: RLS fail closed hasta migración explícita de cadena audit. No activar sin coordinación AG5; marcador audit-migration/partition-v1 bajo owner tenant:tenant, payload {id:"partition-v1",tenantId,version:1}. Solo coordinador autorizado después de copiar/validar cadena histórica o certificar tenant nuevo; no crear automáticamente ni habilitar escritura pública del marcador.
## Integración reservada
BIO-30-001: apps/server/src/middleware/request-logger.ts fuera de propiedad. Hunk para coordinador:
```diff
-import { withLogContext, logInfo, logWarn, logContext } from "../log.ts";
+import { withLogContext, logInfo, logWarn, logError, logContext } from "../log.ts";
-const emit = level === "warn" ? logWarn : logInfo;
+const emit = level === "error" ? logError : level === "warn" ? logWarn : logInfo;
```
Revisar también ruta excepcional y métricas sin doble conteo. AG5: migración RLS y verificación de políticas de escritura; conservar cadena y hashes, no reinicializar. Sin migración, perfil RLS rechaza operaciones audit deliberadamente.
## Límites
BIO-22 reconsultado: plantilla. Adenda sin cambio. Lectura integral de todos los informes sigue incompleta; contraste focal de BIO-30 y código actual. C05 cursor como referencia, sin copiar storage/observación ajenos. Arqueología reciente no recuperada en este turno. API GitHub solamente: cinco commits y blobs comprobados, sin pruebas ejecutadas/typecheck/CI. No se afirma cierre completo de recibos ni replay durable HTTP. Probar concurrencia, migración, rotación de anchor, redacción anidada, fallback y compatibilidad cliente. Verificación audit sigue cargando cadena completa; revisión de históricos y cobertura real del fallback pendiente. Sin merge ni despliegue.
## Próximo MT
Convergencia causal, consumidores, ACK y evidencia operacional; corregir residuales MT01/02 dentro del perímetro y preparar hunks de wiring.
