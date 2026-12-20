# Backup y ensayo en el OPPO A40

La base habitual es `agntia_local`, con PostgreSQL 18 por socket privado (puerto 55433). Los comandos se ejecutan en Termux. El teléfono conserva los archivos y las claves. Detente ante cualquier salida inesperada. Conserva los destinos fallidos para inspección.

## 1. Actualizar y comprobar la instalación

```sh
cd ~/agente
git fetch origin main campaign/persistencia-termux
git switch campaign/persistencia-termux || git switch --track origin/campaign/persistencia-termux
git pull --ff-only origin campaign/persistencia-termux
pnpm --config.pmOnFail=ignore install --frozen-lockfile
node --env-file=.env --import tsx scripts/termux-preflight.ts
node --env-file=.env --import tsx scripts/termux-budget.ts
```

La instalación conserva `.env`, PostgreSQL y el Widget. Si tu instalación habitual todavía no usa el guard de backup, añade la variable una vez y reinicia con el Widget para que los procesos ya existentes se registren. El comando usa el parser de Node y respeta un valor preexistente.

```sh
node -e 'const fs=require("node:fs"), u=require("node:util"); const p=".env"; const t=u.parseEnv(fs.readFileSync(p,"utf8")); if (t.TERMUX_BACKUP_GUARD === undefined) fs.appendFileSync(p,"\nTERMUX_BACKUP_GUARD=1\n"); else if(t.TERMUX_BACKUP_GUARD!=="1") process.exit(1);'
```

Detén y vuelve a arrancar con el Widget. Comprueba los dos health y, si vas a medir, captura el presupuesto en reposo y después de un chat corto. Los deltas de SQL son de la base, no se atribuyen exclusivamente al chat.

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/api/health-deep
node --env-file=.env --import tsx scripts/termux-budget.ts
```

## 2. Copia privada

Detén el Widget y cualquier worker lanzado aparte. Mantén PostgreSQL mediante el preparador habitual. Comprueba que la API habitual ya no responde y que el preflight ve el socket. Si quedan marcadores de un proceso terminado de forma abrupta, verifica su PID y el estado del servicio antes de decidir cómo recuperarlo. El backup rehusará ejecutarse ante registros o sesiones activas.

```sh
cd ~/agente
node ~/termux-agntiapro/preparar-termux.mjs --start-db
node --env-file=.env --import tsx scripts/termux-preflight.ts
umask 077
mkdir -p "$HOME/agntia-recovery"
RECOVERY_ID="$(date +%Y%m%d_%H%M%S)"
BACKUP="$HOME/agntia-recovery/backup-$RECOVERY_ID"
TARGET="$HOME/agntia-recovery/restore-$RECOVERY_ID"
RECOVERY_NAME="agntia_restore_$RECOVERY_ID"
node --env-file=.env --import tsx scripts/backup.ts --maintenance --out "$BACKUP"
node --import tsx scripts/termux-verify-copy.ts "$BACKUP"
```

Custodia una copia cifrada fuera del teléfono, incluyendo el material local necesario para recuperar credenciales cifradas. Conserva la clave de cifrado por separado, bajo tu control. No subas el dump ni el `.env` a GitHub ni a Descargas. El manifiesto declara la consistencia conjunta pendiente de certificación en el teléfono.

## 3. Restaurar en paralelo

Usa el mismo terminal para conservar las variables anteriores. `createdb` solo abre una base nueva por el socket privado. La variable de conexión se genera en memoria, sin imprimirla.

```sh
createdb -h "$HOME/.agntiapro-termux/socket" -p 55433 "$RECOVERY_NAME"
RESTORE_DATABASE_URL="$(node --env-file=.env -e 'const u=new URL(process.env.DATABASE_URL); const n=process.argv[1]; if(!/^agntia_restore_[0-9_]+$/.test(n)||u.pathname!=="/agntia_local")process.exit(1); u.pathname="/"+n; process.stdout.write(u.href);' "$RECOVERY_NAME")"
export RESTORE_DATABASE_URL
node --env-file=.env --import tsx scripts/restore.ts --from "$BACKUP" --target-data-dir "$TARGET" --plan
node --env-file=.env --import tsx scripts/restore.ts --from "$BACKUP" --target-data-dir "$TARGET" --execute
node --import tsx scripts/termux-inspect-copy.ts "$TARGET"
```

Verifica los conteos de usuarios, membresías, empleados, conversaciones, memoria y documentos y los estados pendientes. Contrasta con tu conocimiento de la instalación. Una copia que falla se conserva y un reintento requiere otra base vacía y otro directorio. En esta fase deben permanecer detenidos los entrypoints normales.

## 4. Entrar al ensayo offline y volver

Apaga datos móviles y Wi-Fi. El ensayo usa el mismo frontend, el puerto local 8787, la cuenta restaurada y un backend de muestra con rutas acotadas. El helper bloquea fetch en el proceso, descarta credenciales de proveedores, no usa el arranque normal y admite únicamente el mensaje sintético `Hello`. No incorpora un firewall a nivel de Android.

En el primer terminal:

```sh
cd ~/agente
node --import tsx scripts/termux-rehearse.ts "$TARGET"
```

En un segundo terminal, si Vite está detenido:

```sh
cd ~/agente
pnpm --config.pmOnFail=ignore --filter @agente/web dev --host 127.0.0.1 --strictPort
```

Desde el Widget de apertura, o desde otro terminal:

```sh
node ~/agente/scripts/termux-personal.mjs
```

Abre un hilo recuperado, comprueba los datos visibles y utiliza **un chat nuevo** para enviar `Hello`. Detén el backend de ensayo con Ctrl+C, repite el comando de inicio y comprueba que ese mensaje persistió. Conserva el ensayo offline. Una conversación con OpenRouter exige verificar primero un mecanismo de egress de Android que permita únicamente el destino y credencial de desarrollo, y usar contenido de prueba. El lanzador actual no habilita OpenRouter para la copia.

Detén el backend y Vite del ensayo con Ctrl+C. Reactiva la red, arranca con el Widget habitual y comprueba sus dos endpoints de health y que conserva el hilo habitual. Si cambias de cuenta o empresa, vuelve a abrir con el lanzador habitual. No borres la base de ensayo durante esta comprobación.

**Evidencia OPPO:** 016, 017, 018, 019 y 020 pendientes de ejecución en el dispositivo. La CI descrita en [ESTADO](ESTADO.md) usa exclusivamente datos sintéticos.
