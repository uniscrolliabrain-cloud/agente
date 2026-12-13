# AG04 — Clientes

Estado: instalación no certificada. Patrón único y handoff AG04 vigentes.

## Evidencia acumulada
Hijo, rama campaign/install-ag4-clientes: fc8d2e5 bridge, 992da96 pruebas, af5655e guía, 9598215 preparación, 9f75bba migración, 80dea6a persistencia, 2ea8218 servicio, 0364990 exports, 373cd30 verificador. El padre no debe importar el servidor ni PostgreSQL; conservar estas piezas exclusivamente en el servicio.
Padre: f7a3a88 adaptador, 64ad730 pruebas, e323b12 apertura, aaaa301 pruebas; recuperados sobre main en campaign/install-ag4-clientes-main (70c6156, 9cedfa9, c86ecda, e86df26). PR #77 retargeted a main, borrador antiguo; no fusionar.

## Bloqueos actuales
El archivo apps/server/src/capability-installations.ts aún devuelve 404 en main. No competir por app.ts/service.ts/index.ts; esperar montaje común AG1/AG7. Solo existe tarball de ciberseguridad en vendor. SDK existente agntia-clientes/sdk necesita delegación firmada por empresa, validada por el servicio; no inventar credenciales ni trasladar la DB al padre. CI no verificado. No DONE.

## Actualización: desbloqueo PR #79
Verificado capability-installations.ts en main y leído PROMPTS-INSTALACION.md AG04. CI del hijo en SHA 373cd30429f858f3274914e35a85c928fe8b4b5b: run 49128934164, docs/database/verify success. https://github.com/uniscrolliabrain-cloud/agntia-clientes/actions/runs/49128934164. Desaparece bloqueo de AG1. Pendiente SDK firmado vendorizado, entrada del instalador, CI padre y receipt real de dogfooding.
