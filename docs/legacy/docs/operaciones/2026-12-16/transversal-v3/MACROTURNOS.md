# Macroturnos (iguales para los 12 carriles)

Cada carril hace 4. Cada uno termina con push y `agentes/AGNN/MTk.md`.

## MT1 — Leer, especificar y fijar con tests

- Lee tu misión, el contrato (`transversal.ts`, `ports.ts`) y el código existente que tu misión manda reutilizar. Anota en `MT1.md` los archivos y símbolos reales que usarás (ruta:línea).
- Escribe los **tests del contrato de tu puerto**: positivos y negativos, con dobles locales en tu carpeta de tests. Al cerrar el MT1 deben compilar. Pueden fallar si aún no hay implementación: márcalos con `{ todo: true }` y ninguno debe quedar en rojo.
- Esqueleto de tu módulo: archivos, exports y firmas que cumplen el puerto (implementación mínima o `throw Error("NOT_IMPLEMENTED")`).
- **Criterio de cierre:** typecheck verde, check de propiedad verde y lista de tests escrita.

## MT2 — Implementar el camino principal

- Implementa el caso que importa para el fundador: la vía positiva completa de tu puerto. Si tienes persistencia, haz lo mismo que los tests de Cognition V2 (por ejemplo `tests/cognition-v2-delivery-recovery.test.ts`): `createStore` de `apps/server/src/db.ts` para la vía en memoria, y los tests de Postgres y RLS condicionados a `COGNITION_TEST_POSTGRES_URL` (SKIP si no existe, nunca un PASS falso).
- Quita los `todo` de los tests de la vía principal. Deben pasar.
- **Criterio de cierre:** vía principal en verde y medida (latencia en tus tests si tu carril está en el camino corto: AG01, AG02, AG03, AG04, AG06, AG11).

## MT3 — Endurecer

- Vías negativas: otro tenant, actor revocado, persona desactivada a mitad de turno, ambigüedad, duplicados e idempotencia, revisión obsoleta, presupuesto, cancelación (`AbortSignal`) y caída de dependencia con degradación honesta.
- Ningún error debe convertirse en éxito. Lo incierto se marca como incierto.
- **Criterio de cierre:** todos tus tests en verde y lista explícita de lo que no puedes probar sin cableado.

## MT4 — Dejarlo listo para cablear

- `agentes/AGNN/WIRING.md`: dónde exactamente hay que conectar tu módulo (archivo existente, función y línea de main `410be41a`), con qué construir el puerto real, qué bandera lo protege y qué test lo demuestra.
- `agentes/AGNN/cableado.patch`: el diff **propuesto** sobre los archivos existentes (generado con `git diff` en una copia y luego revertido). **No se aplica en tu rama.** El check de propiedad debe seguir verde.
- `agentes/AGNN/FINAL.md`: estado real (PASS, FAIL, SKIP, TODO, NOT_RUN), qué falta para certificar y la lista de tests a ejecutar tras el cableado.
- **Criterio de cierre:** typecheck, tests, contrato y propiedad en verde, y push hecho.
