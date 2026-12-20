# Ensayo privado OPPO — pendiente de certificación
Ejecutar desde el checkout de la rama, con dependencias instaladas y .env local intacto. No copiar secretos al chat. Node nativo, sin Docker ni PRoot.
## 016
```sh
node --env-file=.env --import tsx scripts/termux-preflight.ts
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health-deep
```
No ejecutar --activar ni modificar Widget. Comprobar localmente hash de .env antes/después, sin compartirlo. Verificar socket, versión y herramientas. NOT_RUN en OPPO.

## 017
Ejecutar `node --env-file=.env --import tsx scripts/termux-budget.ts` dos veces en reposo y antes/después de un chat corto autorizado. Comparar deltas de contadores, conexiones y RAM; no atribuir contadores globales exclusivamente al chat. Cronometrar primera respuesta desde UI. No cambiar pool ni flags sin medición. NOT_RUN.

## 018
Con founder: detener API, workers y Widget sin detener PostgreSQL. Confirmar ausencia de escritores; no matar procesos desconocidos. Ejecutar preflight. Elegir destino privado nuevo con espacio suficiente, fuera de DATA_DIR y Descargas:
```sh
umask 077
mkdir -p "$HOME/agntia-recovery"
BACKUP="$HOME/agntia-recovery/backup-$(date +%Y%m%d-%H%M%S)"
node --env-file=.env --import tsx scripts/backup.ts --maintenance --out "$BACKUP"
node --import tsx scripts/termux-verify-copy.ts "$BACKUP"
``
Guardar copia cifrada fuera del móvil y material de recuperación (.env y claves necesarias) por canal privado controlado por founder; no subir a GitHub. Reanudar Widget y verificar health. Si falla, conservar origen y no avanzar. NOT_RUN.

## 019
Solo después de certificar 015 y 018. Crear una DB vacía con nombre agntia_restore_* en el mismo socket y puerto, usando credenciales locales; no usar DROP ni --clean. Preparar RESTORE_DATABASE_URL local sin mostrarla, conservando el usuario y socket de DATABASE_URL. Elegir TARGET nuevo fuera de DATA_DIR y backup. Ejecutar:
```sh
node --env-file=.env --import tsx scripts/restore.ts --from "$BACKUP" --target-data-dir "$TARGET" --plan
node --env-file=.env --import tsx scripts/restore.ts --from "$BACKUP" --target-data-dir "$TARGET" --execute
node --import tsx scripts/termux-inspect-copy.ts "$TARGET"
``
No arrancar API ni workers. Verificar recibos y conteos agregados; founder contrasta identidad, hilo y archivo localmente. Mantener egress bloqueado para ensayo. Comprobar Widget habitual. NOT_RUN.

## 020
Gate manual: 015 certificado, 018 y 019 PASS, aislamiento de red y composición de ensayo acreditados. No arrancar runtime ordinario sobre copia real mientras este gate esté abierto. Preparar checkout y .env privados separados con DATA_DIR y DATABASE_URL de ensayo, sin copiar conexiones externas ni rotar claves del perfil habitual. Si se autoriza montaje seguro, alternar puertos loopback con Widget habitual detenido; usar lanzador personal existente sin --activar. Verificar conversación recuperada. Solo tras acreditar contención, permitir OpenRouter dev exclusivamente y enviar mensaje sintético a LAIA. Reiniciar ensayo y verificar persistencia. Detener ensayo y volver al Widget habitual, verificar health y conversación original. Registrar PASS/FAIL/NOT_RUN por cada gate. No borrar destinos ni promover a main automáticamente. NOT_RUN.
