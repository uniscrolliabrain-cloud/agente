# Operaciones, observabilidad y calidad

## Validación

```sh
pnpm typecheck
pnpm --filter @agente/web typecheck
pnpm test:capacidades
pnpm test:arquitectura
pnpm test:cognition-v2
pnpm test
pnpm gate
pnpm verify:server-dist
```

Según alcance, revisar `pnpm test:code-pmv`, `pnpm test:computer`, `pnpm test:browser` y `pnpm verify:slice`. Confirmar requisitos de cada comando antes de ejecutarlo. La CI se define en `.github/workflows`. Registrar SHA, entorno, comandos, resultados, omisiones y errores. PostgreSQL con RLS, proveedores reales y navegador requieren pruebas separadas y autorizadas.

## Evidencia reproducible del gate

El [script gate-report.ts](../../scripts/gate-report.ts) genera artifacts/gate/report.json, summary.txt, logs por paso e informes de auditoría. Admite selección explícita de pasos, por ejemplo `pnpm gate --only=audit:contracts`. Un subconjunto no equivale al gate completo. La evidencia incluye comandos, códigos de salida, duración y vínculo al entorno y lockfile; preservar los artefactos asociados al SHA probado. No publicar logs con datos sensibles.

## Observabilidad

Correlacionar intención, contexto, decisión de autoridad, operación, paso, claim, resultado y acontecimiento. Registrar tiempos, estado, versión y clase de error sin exponer secretos ni contenidos innecesarios. Los módulos `engine/observability`, `engine/events`, `engine/observer`, `metrics` y `log.ts` son puntos de referencia. Los resultados inciertos deben permanecer visibles hasta reconciliación; una observación no debe producir efectos.

La evolución de observabilidad puede incorporar proyecciones múltiples y relaciones de grafo, manteniendo el acontecimiento de origen y su identidad. No se prescribe aquí una implementación experimental concreta.

## Despliegue y recuperación

Dockerfile, configuraciones Fly, scripts de build, procesos API/worker y frontend definen el empaquetado. No asumir que una rama está desplegada. Verificar release, secretos, migraciones, compatibilidad de datos, health checks y estrategia de rollback. Existen comandos de backup y restore; confirmar alcance, credenciales, objetivo y pruebas de restauración antes de usar. El manifiesto de backup filesystem distingue PGlite (`embedded`) de PostgreSQL nativo (`external`, incluso en localhost o socket Unix). `database.coverage=none` indica ausencia de datos SQL; `filesystem_copy` identifica bytes copiados de PGlite, no una restauración certificada. `dumpIncluded=false` no acredita un dump. La copia filesystem no sustituye al respaldo independiente de PostgreSQL. El CLI explícito `pnpm backup:create` genera `database.dump` en formato custom para PostgreSQL nativo, con `coverage=logical_dump` y catálogo validado; el scheduler conserva su comportamiento filesystem. El dump no certifica por sí solo restauración ni consistencia conjunta. `--maintenance` exige guard local opt-in `TERMUX_BACKUP_GUARD=1`, escritores detenidos y censo SQL sin sesiones ajenas. La coordinación real del lanzador debe verificarse antes de certificar consistencia. El backup global usa staging privado, verificación y publicación por rename; conserva los destinos existentes. El scheduler guarda sus copias filesystem en `DATA_DIR/backups/automatic` y aplica `BACKUP_RETENTION_DAYS` exclusivamente a copias antiguas de ese scheduler. Preserva las copias manuales, los dumps lógicos y la última copia publicada. `GLOBAL_BACKUP_V2` incluye documentos por tenant, raíces legacy e inventario SHA-256 de archivos y dump; el restore filesystem verifica dicho inventario antes de modificar el destino. Los manifiestos anteriores siguen siendo históricos, no certificados. Conservar `TOKEN_ENCRYPTION_KEY` original fuera del backup si se usa. Los CLI de backup y restore resuelven `DATA_DIR` con `readConfig()`. El restore filesystem requiere una copia fuera de la raíz activa (incluidos backups guardados dentro de ella); se rechazan solapamientos y la restauración de PostgreSQL nativo aún no está habilitada. Nunca restaurar o migrar producción como prueba ordinaria.

## Interpretación de evidencia

| Nivel | Qué permite concluir |
|---|---|
| Inspección estática | Existencia y relaciones observadas en código |
| Prueba focal | Comportamiento bajo las condiciones de la prueba |
| Integración | Cooperación de componentes en el entorno ensayado |
| Persistencia real | Comportamiento del motor y permisos ensayados |
| Dogfooding | Utilidad y limitaciones en un recorrido de trabajo real |

No sumar pruebas de versiones distintas como certificación. Registrar fallos y omisiones, no solamente éxitos. La observabilidad debe permitir recorrer causalidad sin convertir los registros en autoridad ni exponer datos de otra empresa. Para cualquier nueva representación, conservar identidad y procedencia del evento original.

Véase [Configuración](06-CONFIGURACION.md), [Seguridad](../../SECURITY.md) y [Contribuir](../../CONTRIBUTING.md).

## Subsistema de informes y métricas

El código de observación se organiza en `apps/server/src/engine/observation/`: censo, catálogo de preguntas y lentes, ejecuciones persistidas, tarjetas y programación. Las rutas administrativas de la empresa activa incluyen censo e informes; ver [API](13-API.md). Los informes pueden proponer una tarjeta privada cuando está disponible Cognition V2; no se garantiza que toda generación produzca una tarjeta. La programación de informes utiliza `OBSERVATION_DAILY_REPORTS` en el worker.

La infraestructura documenta tres capas: informes de observación, métricas Prometheus/OTLP y errores Sentry. El dashboard Grafana está en `infra/observability/grafana/agntia-observabilidad.json`. Los exportadores opcionales requieren configuración autorizada (`AGENTE_OTEL_ENABLED`, `AGENTE_SENTRY_ENABLED`, endpoints y credenciales correspondientes). El workflow `observe-code.yml` ofrece informes de desarrollo del código. La presencia de estos componentes no demuestra que los exportadores estén activos en un despliegue. Véase [guía operativa de observabilidad](../../infra/observability/README.md).

### Restauración nativa aislada

Con `DATABASE_URL` y `DATA_DIR` activos, proporcionar `RESTORE_DATABASE_URL` por entorno privado para una base local vacía denominada `agntia_restore_*`. Ejecutar `pnpm exec tsx scripts/restore.ts --from DIR --target-data-dir NEW_DIR --plan`; solo si el plan es válido, repetir con `--execute`. No se usa `--clean` ni `--create`. Un destino fallido queda reservado para revisión y no se arranca automáticamente. La recuperación de efectos y la consistencia del dispositivo aún requieren pruebas.

Un restore fallido conserva `.restore-incomplete` y, si el directorio reservado sigue siendo el mismo, `.restore-failed` con fase y estado SQL. No reutilizar automáticamente: crear otra base vacía y otro directorio. Un destino desplazado requiere inspección manual. No arrancar una recuperación que carezca de `.restore-ready`.

### Inspección de efectos antes de arrancar una recuperación

No arrancar index.ts, worker-entry.ts ni cognition-worker-entry.ts sobre una copia real: TASK_WORKER_ENABLED=false no desactiva recoverInterruptedActions, recoverInterruptedTasks, deferred.tick y otros consumidores. Inspección inicial con transacción SQL read-only y censo de acciones, intentos, aprobaciones y tareas; no requeue automático. El ensayo sintético 015 usa únicamente el puerto de reconciliación con proveedor espía. La prueba real necesita contención de red del entorno y autorización específica antes de arrancar rutas o workers.
