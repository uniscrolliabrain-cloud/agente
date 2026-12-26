# AG10 Ventas — instalación en agente
Estado: NO DONE. Rama de código: campaign/install-ag10-ventas.
## Evidencias acumuladas
- Hijo main: e9fe793e8b1e9025489129cc89dad150677e26dc; CI https://github.com/uniscrolliabrain-cloud/agntia-ventas/actions/runs/49113718862, 311 pruebas, empaquetado y consumidor aislado.
- Padre: empaquetado https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49115804370; vendorización https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49115995111 (verde).
- Tres tarballs contracts/domain/sales 0.1.0, dependencias file y lockfile incorporados en rama AG10.
- Adaptador C8 e instalador con SDK real y artifactDigest: 91d930057ee92ed3083b7df80d6fc2cd40b28456.
- Tests trasladados a tests/capacidades (37e19679, a554a525).
## Pendientes
Montaje común AG1 (capability-installations.ts todavía no existe en main al comprobar), contexto empresarial autorizado, pin verificable, bundle y rol, CI del padre y ejecución real con receipt. Integrar mediante PR a main una vez alineada la rama con cambios concurrentes. No tocar app/service/index ni duplicar runtime. No se han ejecutado efectos comerciales reales.
## Handoff anterior
https://github.com/uniscrolliabrain-cloud/agente/blob/91d930057ee92ed3083b7df80d6fc2cd40b28456/docs/integration/AG10-VENTAS-HANDOFF.md
