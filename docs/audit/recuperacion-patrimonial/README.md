# Recuperación patrimonial: censo de ramas y activos (dogfooding)

Inventario generado por scripts, **no** a partir de la documentación. Las instrucciones de reproducción están al final.

- Base: `origin/main` en `26594acd1`, con el clon completo (sin `--depth`).
- Primer pase descartado: hice un primer censo sobre un clon superficial de 819 commits y daba 291 ramas falsas "sin merge-base". Los datos de esta carpeta son los del clon completo.
- Ejecución: solo lectura de Git. No se ha accedido a bases de datos, secretos ni infraestructura.

## Método (contra falsos "perdidos")
1. `census-branches.sh`. Para cada una de las 517 ramas remotas calcula:
   - `ahead`: commits fuera de main.
   - `git cherry`: separa las patches equivalentes (`-`) de las no equivalentes (`+`).
   - Archivos pendientes: los que la rama tocó desde el merge-base **y** que siguen siendo distintos en main. Esto descarta lo ya integrado por squash o cherry-pick, aunque el SHA cambie.
2. `content-check.sh`. Para cada archivo pendiente comprueba si su blob ya existe en **toda** la historia de main. Si existe, se clasifica `contenido-ya-en-main`: está movido o integrado, no perdido. Además distingue `borrado-en-rama` de `contenido-unico`.
3. `census-unrelated.sh`. Compara por contenido las ramas sin historia común; solo hay una, `origin/observatorio`.
4. `business-inventory.sh`. Clasifica los archivos por categoría empresarial y localiza en main los mecanismos de seed, bootstrap, backup y restore.

## Cifras
| Concepto | Valor |
|---|---|
| Ramas remotas | 517 |
| Con commits fuera de main | 228 |
| Todo equivalente en main (solo SHAs distintos) | 11 |
| Con archivos aún distintos de main | 223 |
| Pares rama/archivo `contenido-ya-en-main` (no perdidos) | 8260 |
| Pares rama/archivo `borrado-en-rama` (la rama borró algo que main conserva) | 3122 |
| Pares rama/archivo `contenido-unico` | 6116 (en su mayoría docs, informes y código de campañas) |
| **Activos empresariales únicos, rutas sin duplicar** | **114** (44 empleados, 24 RAG, 15 configuración, 10 SOPs, 10 semillas, 6 memorias, 5 prompts) |

Atención: "contenido único" significa que ese blob exacto no existe en main. No significa que la capacidad falte: puede haber una versión distinta y más moderna en main. Cada fila se revisa antes de recuperarla.

## Datos recuperables desde Git y datos que solo existían en la base de datos
**En main y recuperables desde Git (fuente de verdad versionada):**
- `clientes/agntia/`: `agency.json`, `team.json`, `sops.ts`, `communication-cards.json`, `company-notebook-answers.json` y `personas/` (los 7 empleados).
- Arranque automático: `apps/server/src/kernel/personas-bootstrap.ts` y `engine/agents/personas/bootstrap.ts`, más `engine/capabilities/bootstrap.ts` y `sales-bootstrap.ts`.
- Semillas: `apps/server/src/agntia-notebook-seed.ts`, `maitreya-seed.ts` y `packages/domain/src/ontology-seed.ts`.
- Scripts de semillas en `scripts/`:
  - `seed-acme.ts`: negocio y conocimiento.
  - `seed-demo.ts`: memorias y registros.
  - `seed-agency.ts`, `seed-sops-agency.ts`, `seed-business-schema.ts`.
  - `bootstrap-agency.ts` (usa `lib/agency-bootstrap.ts`).
- Backup y restauración: `scripts/backup.ts`, `scripts/backup-tenant.ts`, `scripts/restore.ts`, y en el servidor `apps/server/src/backup.ts` y `backup-tenant.ts`. Hay un programador de backups por tenant en `apps/server/src/index.ts` (`BACKUP_TENANT_SCHEDULER_V1`). Las pruebas son `tests/backup-restore.test.ts` y `tests/trans04-tenant-backup.test.ts`.
- Migraciones: `scripts/migrate-tenant-*.ts` y `migrate-vertical-slice-records.ts`.

**Solo en las bases antiguas (Supabase y bases previas), no recuperables desde Git:**
- Hilos de chat y mensajes, memorias generadas en uso, y tareas, objetivos, monitores e ideas.
- Documentos RAG subidos y sus embeddings.
- Publicaciones y activaciones de personas con sus recibos.
- Ediciones de SOPs y de configuración hechas en la UI.
- Notificaciones, journal y eventos, y artefactos del agente.

Solo se recuperan si existe un volcado de `scripts/backup.ts` o `backup-tenant.ts`, o acceso a la base Supabase cuando levanten la cuota. **No verificado**: esta auditoría no accede a bases ni a almacenamiento de backups. Hay que comprobar dónde escribe el programador de backups (`BACKUP_*` en la configuración) y si hay volcados.

## Archivos de datos (en `data/`)
| Archivo | Columnas |
|---|---|
| `branches.tsv` | rama, sha, fecha, ahead, cherry+, cherry−, archivos pendientes |
| `pending-files.tsv` | rama, archivo, categoría |
| `pending-files-content.tsv` | rama, archivo, categoría, blob, estado (`contenido-unico`, `contenido-ya-en-main`, `borrado-en-rama`) |
| `business-unique.tsv` | **inventario de activos empresariales únicos que hay que revisar** |
| `business-assets.tsv` | vista por ruta: categoría, ruta, en main sí o no, número de ramas, tipo, ramas |
| `branches-by-business-assets.txt` | ramas ordenadas por activos empresariales |
| `main-data-mechanisms.txt`, `main-data-files.txt` | mecanismos de seed, backup, restore y migración en main |
| `unrelated-unique-files.tsv` | contenido único de la rama sin historia común |

## Prioridad: ramas con más activos empresariales únicos
| Prioridad | Rama | SHA | Fecha | Activos únicos | Foco |
|---|---|---|---|---|---|
| P1 | `plano/convergencia-core-codex` | c6c6ad2ca | 12-13 | 24 | engine (RAG, prompts, memorias) |
| P1 | `campaign/rescate/core12` | 9cb987d1f | 12-16 | 20 | RLS, fixtures, semillas |
| P1 | `campaign/dogfooding-01/ag12` | 1230d5bf7 | 12-15 | 13 | dogfooding |
| P1 | `campaign/rescate/direccion-sistemica` y `direccion-sistemica-entrega` | 71424beb7 / bc54d8bce | 12-16 / 12-14 | 12 cada una | dirección sistémica |
| P2 | `plano/convergencia-p03-final`, `p03-ag2-cognicion`, `ag2-cierre-final-cognicion` | b8e366d4e / d99e4b9f7 / 9da24f605 | 12-12 | 16 / 11 / 10 | cognición |
| P2 | `biopsia-30` | 2a0ca60f6 | 12-13 | 16 | |
| P2 | `campaign/founder-identities` | 21e103173 | 12-05 | 8 | identidades de empleados |
| P2 | `campaign/core-11-rag-atencion`, `core-12-compilador`, `core-13-organizacion` | eb89f0c5e / 0fcc43fc7 / c67fb91bc | 12-08 | 5 cada una | RAG y organización |
| P3 | `plan/agntia-code-manager` | 9347c1440 | 12-18 | 11 | Agntia Code (no tocar sin el responsable) |
| P3 | `docs/archivo-20261204`, `docs/legacy-curation-20261216` | 00219a546 / 707b0c19e | | | documentación histórica |

Lista completa: `data/branches-by-business-assets.txt`.

## Minicampañas de recuperación (independientes, en este orden)
1. **R0: Backups.** Localizar los volcados del programador `backupAllTenants` y de `scripts/backup*.ts`, en Fly, en el almacenamiento configurado o en local. Probar `scripts/restore.ts` sobre la Postgres de Termux. Acabado cuando haya un inventario de volcados con fecha y tenant. Si no hay volcados, los datos que solo vivían en la base quedan como irrecuperables hasta que Supabase vuelva.
2. **R1: Base empresarial desde Git.** En una Postgres limpia (Termux), arrancar con `personas-bootstrap`, `bootstrap-agency` y los seeds de `clientes/agntia`. Verificar los 7 empleados publicados, los SOPs y el cuaderno de empresa. Acabado cuando el chat responde con LAIA y "pásame con Pedro" funciona sin datos heredados.
3. **R2: Empleados y prompts.** Revisar las filas `empleados` y `prompts` de `business-unique.tsv`, con `founder-identities` y `clientes/agntia/personas/{laia,carla}` en primer lugar, contra la versión de main. Integrar solo lo que sea más nuevo o falte.
4. **R3: RAG.** Revisar las 24 filas de RAG (`apps/server/src/engine`, `apps/web/src/workspaces`, `core-11-rag-atencion`, `convergencia-core-codex`). Comprobar la ingesta y la búsqueda sobre la nueva base. Acabado cuando `tests/cognition-v2-rag.test.ts` pasa.
5. **R4: SOPs y memorias.** Revisar las filas `sops` y `memorias` (`packages/domain/src/sop.ts`, `chat-sop-catalog-routes.ts`, `skills/`).
6. **R5: Semillas, fixtures y RLS.** Revisar `scripts/fixtures/core12-rls/*.sql` y `scripts/lib` de `campaign/rescate/core12`. Decidir si la RLS aplica en Termux.
7. **R6: Configuración local (Termux) y worker.** Mover el worker a Termux con `PROCESS_ROLE=worker` (comprobar el nombre real de la variable) y dejar el Computer de Agntia Code en remoto. Revisar las 15 filas de configuración: `fly.toml`, `capacitor.config.json` y `tenant-capability-routes.ts`.
8. **R7: Ramas de cognición (P2) por capacidad.** Revisar `git cherry` de cada rama y portar las capacidades que falten. No hacer merges completos.
9. **R8: Documentación histórica.** Mover lo de valor a `docs/legacy/`. No va al manual canónico.

## Reproducir
```bash
git fetch --unshallow origin 2>/dev/null || git fetch origin   # imprescindible: clon completo
scripts/audit/census-branches.sh origin/main docs/audit/recuperacion-patrimonial/data
cat docs/audit/recuperacion-patrimonial/data/pf.* | sort > docs/audit/recuperacion-patrimonial/data/pending-files.tsv; rm -f docs/audit/recuperacion-patrimonial/data/pf.*
scripts/audit/census-unrelated.sh && scripts/audit/content-check.sh && scripts/audit/business-inventory.sh
```

## Limitaciones
- La clasificación por categoría usa expresiones regulares sobre la ruta y puede tener falsos positivos y negativos. Hay unas 10 filas mal leídas por rutas con comillas o tabuladores.
- No se ha comprobado el estado de las bases ni de los backups.
- Un "contenido único" puede estar superado por otra versión en main: requiere revisión humana antes de recuperarlo.
