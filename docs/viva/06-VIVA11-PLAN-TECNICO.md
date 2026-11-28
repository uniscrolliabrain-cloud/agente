# VIVA11 — Clon UI Lab
Baseline ffb10b943a9550a483124969f861d2347ffea944. Diseño 06, no código aplicado. Rutas relativas al repo; prefijos engine/ y kernel/ bajo apps/server/src. Los archivos nuevos son propuestas condicionadas a comprobar equivalentes. Antes de editar, resolver imports y consumidores, comprobar HEAD y registrar diff. No tocar main ni desplegar. No ejecutar contra DB real ni activar proveedores sin autorización específica. Entorno aislado Node >=22.6, pnpm 11.19.0, pnpm install --frozen-lockfile. G0 refs/worktree; G1 evidencia focal; G2 contrato y ownership; G3 focal + typecheck; G4 integración y aislamiento; G5 rollback y reporte. Cero regresiones nuevas, skips/TODO no cuentan como pass; comparar baseline ejecutada. Cada patchset reversible, commit separado, ledger con comandos y salida. Cambios compartidos requieren coordinación 01.
## Ownership propuesto
apps/ui-lab/**; engine/views/** y packages/workspaces/** coordinados; apps/web/src/api/client.ts compartido
## Patchsets previstos
- P1: cerrar lista 18. Antes: prueba de defecto o contrato. Después: prueba focal y evidencia de diff.
- P2: clonar sin alterar fixture. Antes: prueba de defecto o contrato. Después: prueba focal y evidencia de diff.
- P3: conectar incrementos. Antes: prueba de defecto o contrato. Después: prueba focal y evidencia de diff.
- P4: estados denied/error/empty. Antes: prueba de defecto o contrato. Después: prueba focal y evidencia de diff.
- P5: paridad visual. Antes: prueba de defecto o contrato. Después: prueba focal y evidencia de diff.
## Gate específico
pnpm --filter @agente/ui-lab typecheck; pnpm --filter @agente/ui-lab build
Aceptación: 18 exactos, sin fallback sintético silencioso.
## Bloqueos
Inventario exacto de 18 y roster antes de instanciar superficies afectadas; identidad owner por configuración privada; proveedores y SDK live no certificados; auditoría previa no exhaustiva. No simular éxito. Los comandos son existentes en package.json, no ejecutados en este turno.
