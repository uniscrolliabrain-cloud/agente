# Bloque 2 · Backup comprobable

## 006 · Clasificar el motor que usa el Store

- **Lee** `apps/server/src/backup.ts`, `apps/server/src/db.ts`, el rojo del 003 y los consumidores de `databaseMode()`.
- **Edita** la clasificación existente. Distingue el motor (PGlite o PostgreSQL nativo), el transporte cuando se conozca (socket o TCP) y la cobertura real del backup. Un DSN presente y válido selecciona PostgreSQL aunque el URL diga localhost. Un DSN no válido falla explícitamente. Confirma los consumidores del manifiesto antes de evolucionar sus campos.
- **Comprueba** que el rojo del 003 pasa y queda integrado al gate ordinario. Añade regresión de manifiesto sin dump que declara la cobertura insuficiente. Mantén usable la vía de backup filesystem existente.
- **Entrega** matriz de casos y prueba focal. Siguiente 007.

## 007 · Resolver las rutas efectivas

- **Lee** `scripts/backup.ts`, `scripts/restore.ts`, `scripts/backup-tenant.ts`, `apps/server/src/config.ts`, `apps/server/src/index.ts` y `apps/server/src/files.ts`.
- **Edita** herramientas de esta campaña y API de backup solo donde haga falta. Usa `readConfig().dataDir` y la misma composición que el arranque. Distingue `DATA_DIR/postgres` de PGlite del socket y clúster nativos. Resuelve destino y fuentes absolutos, detecta coincidencia o solapamiento peligroso y conserva la compatibilidad con los formatos previos. La restauración nativa queda pendiente del 011.
- **Comprueba** desde un directorio diferente y con `DATA_DIR` personalizado. El diagnóstico y backup deben señalar las mismas raíces sin mostrar rutas privadas en CI. Incluye una comprobación contra backup recursivo.
- **Entrega** reglas de rutas y tests. Siguiente 008.

## 008 · Generar un dump lógico de PostgreSQL

- **Lee** `apps/server/src/backup.ts`, `scripts/backup.ts` y los fixtures PG17/18. Reutiliza `pnpm backup:create` o extiende su contrato sin añadir un segundo backup.
- **Edita** soporte de `pg_dump` en la vía explícita del CLI. Usa `spawn` con argumentos separados y formato custom para la base completa. Pasa los parámetros de conexión con mecanismo libpq privado, sin contraseña en argumentos ni salida. Comprueba versión de herramientas, timeout razonable, código de salida, archivo presente y legible por `pg_restore --list`. Restringe borrado automático al material temporal de la ejecución. El backup periódico no empieza a ejecutar dumps pesados en cada arranque.
- **Comprueba** catálogo, tabla y datos sintéticos en ambos jobs, con cliente de la misma versión mayor o compatible. Usa cliente dentro del servicio o herramientas del runner, documentando cómo accede a la ruta temporal. Prueba fallo de herramienta y fallo de autenticación sin revelar la cadena.
- **Entrega** dump restaurable del fixture, comprobado dentro del job y descartado al terminar. Siguiente 009.

## 009 · Incluir documentos y manifiesto de integridad

- **Lee** `apps/server/src/backup.ts`, `apps/server/src/backup-tenant.ts`, `apps/server/src/files.ts` y el rojo del 004.
- **Edita** el backup global para incluir las raíces vigentes de documentos de todas las empresas y conservar las raíces legacy que tengan consumidores. Registra versión del formato, SHA cuando esté disponible, motor, versiones, incidencias, y tamaño y SHA256 de cada archivo y dump. Valida rutas relativas y rechaza enlaces que salgan del ámbito. Usa directorios privados y archivos con permisos restrictivos. Registra qué material local se necesita para descifrar después sin meter valores en el manifiesto.
- **Comprueba** el rojo del 004 ya verde, dos empresas y una raíz legacy, archivo ausente y manipulación de un byte. El manifiesto antiguo conserva su interpretación histórica y no adquiere cobertura SQL por defecto.
- **Entrega** contrato de manifiesto verificable y ruta de archivos probada. Siguiente 010.

## 010 · Coordinar backup SQL y archivos

- **Lee** `apps/server/src/index.ts`, `worker-entry.ts`, `cognition-worker-entry.ts`, `scripts/backup.ts` y la composición de los servicios del preparador y Widget que usa el founder.
- **Edita** el CLI y las pruebas para respaldos explícitos. El primer recorrido requiere parar los escritores de AgntiaPro, mantener PostgreSQL disponible y comprobar el estado de mantenimiento. Si la parada verificada no puede acreditarse, el backup no se marca consistente. Construye en una carpeta temporal privada, comprueba los resultados y publica el manifiesto solo al completar el conjunto. Una ejecución fallida preserva el último backup válido.
- **Comprueba** exclusión mutua, interrupción entre dump y archivos y reintento sin corromper la copia anterior. Prueba con un backend de fixture separado. La coordinación del Widget real se verifica en 016.
- **Corte Codex** 006–010. Validar tests de backup y tenant, ambos jobs PG, manifiesto, redacción y conservación ante fallos. Revisar también el coste de disco y la ruta periódica existente. Después de certificar el corte, continuar al 011.
