# AG4 / MT02 — Ejecución durable

PARCIAL. Rama biopsia-31-ag4, inicio 2c574e5742e9e594964e015abeb7367a245a4a46, final 7a1abfbc5565feb556f5be2185da5692328a4fa7. BIO-22 sigue pendiente; REV3 vigente; fuentes y límites documentales de MT01 se mantienen. Candidato 328bdf5e ya ancestro; no reimportado.

Commits: 3572498de83302d9b23e51d32d5e0f957887a2b1 worker: contador durable separado de polls, ceiling de recovery, guard checkpoint, heartbeat no solapado. fbc49143a58fdca8c30678535984193885d60874 code-run: binding de sesión y run, validación de terminal, no confundir HTTP 500 con decisión resuelta ni cancelación solicitada con terminación. 7a1abfbc5565feb556f5be2185da5692328a4fa7 sop-executor: tracking durable code_await, guard fresco antes de decisiones/cancelación, incertidumbre explícita ante falta de evidencia.

Pruebas no ejecutadas: acceso por API. Pendientes: comprobar compatibilidad de guard/checkpoint y CAS, pruebas focales, C8 loader/registry y outcomes. Sin cambios fuera de propiedad ni merge/despliegue. Informe publicado al inicio del MT03 por retraso de cierre documental.
