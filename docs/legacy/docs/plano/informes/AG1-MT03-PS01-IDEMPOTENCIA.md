# AG1 MT03 · PS01 — Idempotencia de propuestas de acción
Base d5cb375c. Alcance exclusivo ActionService y tests; B01 y C4/C5 continúan abiertos.
- Fallo reproducido en memoria: replay de clave con payload diferente no rechazaba; dos solicitudes concurrentes distintas devolvían la misma revisión (2/2 rojos).
- Corrección: digest canónico del input original normalizado, owner, taskId, tenant y actor cuando están disponibles; persistido con la propuesta. Se verifica tanto en la lectura temprana como en el conflicto de insertIfAbsent. La edición de revisión no modifica el digest original. Sin cambios en IDs ni en el despacho.
- Las claves históricas sin binding se rechazan con 409; no se crea otra acción ni se infiere su contenido original. Reconciliación manual o política de compatibilidad por decidir antes de integrar.
- Tests locales: memory 2/2 verdes tras parche. PGlite local terminó por SIGKILL antes de aserciones; variantes PGlite permanecen en suite CI. No se acredita PostgreSQL real ni suite general.
- Sin cambios DB/RLS, proveedor, C4/C5, ni carriles ajenos. Candidato independiente desde main; no merge ni despliegue. Pendiente gates del SHA y revisión de compatibilidad histórica.
