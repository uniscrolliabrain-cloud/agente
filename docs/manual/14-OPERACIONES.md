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

Dockerfile, configuraciones Fly, scripts de build, procesos API/worker y frontend definen el empaquetado. No asumir que una rama está desplegada. Verificar release, secretos, migraciones, compatibilidad de datos, health checks y estrategia de rollback. Existen comandos de backup y restore; confirmar alcance, credenciales, objetivo y pruebas de restauración antes de usar. Nunca restaurar o migrar producción como prueba ordinaria.

### Publicación automática en el servidor propio

Al llegar un cambio a `main`, la [CI](../../.github/workflows/ci.yml) pasa las pruebas y, si son correctas, adelanta la rama `produccion`. El servidor mira esa rama cada minuto con [publicar.sh](../../infra/servidor/publicar.sh): prepara la versión en una carpeta nueva, cambia el enlace `actual`, reinicia y comprueba la salud. Si no responde, vuelve a la anterior y no reintenta esa versión. GitHub no guarda llaves del servidor y nadie escribe a mano en `produccion`. La base de datos y los secretos quedan fuera de las versiones; volver atrás no deshace cambios de datos. La configuración parte de [publicar.env.example](../../infra/servidor/publicar.env.example).

### Antesala

`antesala` es el próximo `main`, ya funcionando en internet. Un PR a `antesala` pasa la CI; al entrar, la CI comprueba que ese contenido exacto ya las pasó (si no, las hace), adelanta `antesala-lista` y marca el commit con el estado `antesala/probada`. El servidor recoge esa rama con el mismo [publicar.sh](../../infra/servidor/publicar.sh) y [otra configuración](../../infra/servidor/antesala/publicar.env.example).

El PR `antesala` → `main` lleva un [informe](../../scripts/antesala/informe.mjs) con lo que entra y las zonas delicadas. El [control](../../.github/workflows/antesala.yml) falla si el PR viene de otra rama o si `main` quedaría distinto de lo auditado; en ese caso se lleva `main` a `antesala` y se prueba otra vez. Se une con merge commit: con squash las dos ramas se separan. Pasa todo o nada: lo que no guste se revierte antes en `antesala`.

Cada contenido se prueba entero una sola vez: la suite completa, sin red y con red, en cuatro partes a la vez. Al aprobar, la CI sella la huella de ese contenido (`probado/<huella>`), y [sello.mjs](../../scripts/ci/sello.mjs) evita repetirlo al entrar en `antesala` y en `main`. Si cambia un archivo, si dos cambios se cruzan o si el sello no se puede leer, se prueba todo. Lanzar la CI a mano prueba siempre.

El control solo bloquea si `main` está protegida en GitHub exigiendo PR y los checks `solo desde antesala` y `antesala/probada`, sin excepciones para administradores. Quien use la cuenta del responsable puede aprobar como él. Mientras no exista la rama `antesala`, el control no actúa. Crear la rama con commits que ya estaban en GitHub no lanza la CI; empieza con el primer commit nuevo.

**Interruptor.** En Ajustes, quien fundó la empresa la enciende o la apaga. La app escribe `antesala-interruptor` en su carpeta de datos y [un servicio aparte](../../infra/servidor/antesala/interruptor.sh) para o arranca la antesala y su base, sin borrar nada. GitHub pregunta a `/api/antesala`: apagada, acepta ramas propias directas a `main` y es la CI quien pone `antesala/probada`. Si la app no contesta, cuenta como encendida.

La antesala puede usar las claves reales, pero trabaja sobre una copia de la base, nunca sobre la misma: dos versiones compartirían cola de tareas y esquema, y volver atrás no deshace datos. Sus tareas de fondo quedan [apagadas](../../infra/servidor/antesala/app.env.example), porque la copia trae pendientes que se ejecutarían dos veces. Con claves reales, un envío hecho a mano desde la antesala llega a su destinatario. Los webhooks externos siguen llegando a producción.

## Copias globales y restauración de ensayo

`pnpm backup:create --out RUTA_NUEVA` usa el `DATA_DIR` y la conexión de la aplicación.
Con PostgreSQL, también por socket o en la misma máquina, necesita `pg_dump` y
`pg_restore` de la misma versión mayor entre sí y compatibles con el servidor.
Si el volcado falla, el comando termina con error y no publica la copia. La
copia por empresa contiene archivos. El volcado global puede contener datos
de todas las empresas y se guarda en una carpeta privada.

Para recuperar una copia, crea una base vacía de ensayo llamada
`agntia_restore_...` y facilita su conexión mediante `RESTORE_DATABASE_URL` en
el entorno privado. Ejecuta `pnpm backup:restore --from COPIA --to DATOS_NUEVOS`.
La carpeta debe ser nueva. La restauración rechaza la base original y las
bases con objetos o conexiones activas. Con PGlite deja
`RESTORE_DATABASE_URL` sin configurar. Conserva aparte las claves de cifrado
de la instalación y las extensiones y roles necesarios del servidor.

Para una copia coordinada de SQL y archivos, hazla con los procesos que
escriben parados. Antes de arrancar la restauración, separa sus claves
y su entorno y revisa las acciones pendientes. La orden de restauración
solo recupera datos. No arranca la aplicación ni sus workers.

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
