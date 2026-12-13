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

## Observabilidad

Correlacionar intención, contexto, decisión de autoridad, operación, paso, claim, resultado y acontecimiento. Registrar tiempos, estado, versión y clase de error sin exponer secretos ni contenidos innecesarios. Los módulos `engine/observability`, `engine/events`, `engine/observer`, `metrics` y `log.ts` son puntos de referencia. Los resultados inciertos deben permanecer visibles hasta reconciliación; una observación no debe producir efectos.

La evolución de observabilidad puede incorporar proyecciones múltiples y relaciones de grafo, manteniendo el acontecimiento de origen y su identidad. No se prescribe aquí una implementación experimental concreta.

## Despliegue y recuperación

Dockerfile, configuraciones Fly, scripts de build, procesos API/worker y frontend definen el empaquetado. No asumir que una rama está desplegada. Verificar release, secretos, migraciones, compatibilidad de datos, health checks y estrategia de rollback. Existen comandos de backup y restore; confirmar alcance, credenciales, objetivo y pruebas de restauración antes de usar. Nunca restaurar o migrar producción como prueba ordinaria.

## Interpretación de evidencia

| Nivel | Qué permite concluir |
|---|---|
| Inspección estática | Existencia y relaciones observadas en código |
| Prueba focal | Comportamiento bajo las condiciones de la prueba |
| Integración | Cooperación de componentes en el entorno ensayado |
| Persistencia real | Comportamiento del motor y permisos ensayados |
| Dogfooding | Utilidad y limitaciones en un recorrido de trabajo real |

No sumar pruebas de versiones distintas como certificación. Registrar fallos y omisiones, no solamente éxitos. La observabilidad debe permitir recorrer causalidad sin convertir los registros en autoridad ni exponer datos de otra empresa. Para cualquier nueva representación, conservar identidad y procedencia del evento original.

Véase [Configuración](06-CONFIGURACION.md), [Seguridad](../SECURITY.md) y [Contribuir](../CONTRIBUTING.md).
