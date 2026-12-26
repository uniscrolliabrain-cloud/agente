# Persistencia de AgntiaPro en Termux

Base comprobada `main@65e8d748b23c938147676e5b98e1b1fdef03a213`. Rama acumulativa `campaign/persistencia-termux`.

El objetivo es poder respaldar el AgntiaPro que ya corre en el OPPO A40, recuperar una copia en una instalación aislada y volver a entrar y conversar. La instalación usa PostgreSQL 18 nativo por socket Unix y conserva su usuario, empresas, documentos y claves locales. GitHub ejecuta CI con datos sintéticos. El OPPO prueba almacenamiento, socket, Widget y consumo reales cuando el founder dispone del dispositivo.

| Bloque | Pasos | Corte de Codex |
|---|---|---|
| [Pruebas y diagnóstico](01-PRUEBAS-Y-DIAGNOSTICO.md) | 001–005 | PG17 y PG18; defectos demostrados; diagnóstico de lectura |
| [Backup comprobable](02-BACKUP.md) | 006–010 | Dump y archivos íntegros, manifiesto y parada coordinada |
| [Restauración aislada](03-RESTAURACION.md) | 011–015 | Identidad, empresa, conversación, archivo, Cognition y efectos controlados |
| [Verificación en Android](04-TERMUX.md) | 016–020 | Restore real aislado, acceso personal, respuesta de LAIA y reinicio |

## Ejecución con GPT y GitHub

1. Leer [AGENTS.md](../../../AGENTS.md), [instalación](../../manual/05-INSTALACION.md), [configuración](../../manual/06-CONFIGURACION.md), [operaciones](../../manual/14-OPERACIONES.md) y el encargo de un paso. Los archivos que figuran como nuevos se crean solo en su paso.
2. Trabajar en esta rama, en orden, conservando el trabajo concurrente. Un commit de entrega por paso. Actualizar [ESTADO.md](ESTADO.md) en el mismo commit con archivos, pruebas y enlace/identificador cuando exista. Si el GPT solo tiene el conector y no puede ejecutar una orden, anotar `NOT_RUN`. El corte distingue implementación, evidencia sintética y evidencia del móvil.
3. Al cerrar 005, 010, 015 o 020, pasar a Codex el SHA exacto. Codex ejecuta o consulta CI para ese SHA, comprueba los gates de ese corte y registra el resultado. Una regresión se corrige en la misma rama. Los pasos de caracterización 003/004 tienen un rojo previsto y reproducible, separado del gate ordinario hasta que se apliquen 006/009.
4. Si el checkout usa solo GitHub, los runs disparados por push y sus logs son evidencia. Con terminal, puede relanzarse el workflow ya presente en main con `gh workflow run b01-rls-fixture.yml --ref campaign/persistencia-termux`. Antes de promover un resultado, verificar `headSha` y los jobs reales, incluidos skips.
5. Conservar `main`, Fly, Vercel, Supabase y Doppler durante esta rama de trabajo. CI usa runners hospedados por GitHub. Dumps, archivos reales, `.env`, claves, identificadores privados y logs del dispositivo permanecen fuera del repo público y de sus artefactos. Las pruebas sobre el móvil solo avanzan con el founder al mando del dispositivo.

Se reutilizan el Store, el backup, los scripts de administración y el lanzador personal existentes. Administración remota, runner móvil, MCP, exportaciones parciales por empresa, retirada de infraestructura y migración de datos cloud quedan fuera del plan.

## Prompt para empezar

> Trabaja en uniscrolliabrain-cloud/agente, rama campaign/persistencia-termux. Lee AGENTS.md y docs/campaigns/persistencia-termux/README.md. Ejecuta únicamente el paso 001 de 01-PRUEBAS-Y-DIAGNOSTICO.md y publica su commit y recibo en ESTADO.md. Registra las pruebas que hayas visto ejecutar para el SHA exacto. Entrega el SHA y los enlaces de CI. Continúa al 002 cuando el founder pida el siguiente paso.

## Replanificación autorizada
El founder autoriza preparar 016–020 antes de certificar 015. Las operaciones reales y el arranque siguen bloqueados hasta los gates correspondientes; no equivalen a implementación verificada. Véase ENSAYO-OPPO.md.
