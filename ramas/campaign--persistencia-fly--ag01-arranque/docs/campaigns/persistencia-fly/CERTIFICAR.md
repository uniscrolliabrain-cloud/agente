# Protocolo del certificador independiente

El founder entrega la campaña anterior por su certificado y el SHA de los diez microcommits de la campaña actual. Usa la rama `campaign/persistencia-fly/cert-agXX` indicada en el [tablero](README.md). El certificador es un agente distinto del autor de los diez cambios.

## 1. Fijar y converger

1. Ejecuta `git fetch origin`. Registra SHA completo de `origin/main`, HEAD de implementación y certificado del turno anterior. Empieza por el primer microturno sin recibo solo si eres el implementador. El certificador espera los diez recibos y comprueba su correspondencia con commits.
2. En la rama de certificación, incorpora el `origin/main` que acabas de fijar y después los commits de la única rama de ejecución asignada. Preserva ascendencia y evita integrar dos veces cambios que ya están en main. Si hay un conflicto de contrato o una regresión funcional, devuelve el caso y la reproducción al implementador y conserva el candidato. Los ajustes de integración se registran con diff, test y nuevo SHA.
3. Publica el candidato en la rama de certificación. Fija su SHA. Si cambia un archivo ejecutable o un contrato después de validarlo, vuelve a ejecutar los controles sobre el SHA nuevo.

## 2. Ejecutar controles

Usa el entorno y la versión de Node declarados en la CI. Instala con `pnpm install --frozen-lockfile`. Ejecuta `pnpm typecheck`, `pnpm test`, `pnpm test:capacidades`, `pnpm test:arquitectura`, `pnpm verify:slice --only smoke` y las siete auditorías que ejecuta `ci.yml`. Repite las pruebas PostgreSQL focales, los casos de aceptación de MC01–MC10 y su presupuesto en el candidato. Ejecuta `pnpm verify:server-dist` si cambian servidor o composición; comprueba el build del frontend si cambia web.

En estas ramas dispara la CI general manualmente, junto con la fixture PostgreSQL para los circuitos que la necesitan. Usa el ref de certificación, no el del implementador.

```bash
ref=campaign/persistencia-fly/cert-agXX
gh workflow run ci.yml --repo uniscrolliabrain-cloud/agente --ref "$ref"
gh workflow run b01-rls-fixture.yml --repo uniscrolliabrain-cloud/agente --ref "$ref"
```

Antes de usar un run como evidencia, verifica que `headSha` sea el SHA candidato y que sus jobs obligatorios estén en verde. Para el runner PostgreSQL registra la versión y los tests realmente ejecutados. El fixture B01 usa PostgreSQL 17 base. Si el turno cambia RAG, embedding o provisión de vector, repite sus casos focales en un PostgreSQL 17 desechable con pgvector y acredita extensión, plan de consulta y scope. Documentar un skip, un timeout o una medición ausente no equivale a certificar un caso obligatorio. Corrige el fallo con el dueño de la rama y repite los gates. Respeta las protecciones del repositorio.

## 3. Llevar a main y cerrar el turno

1. Comprueba los diez recibos separados, cada prueba de salida y el gate de presupuesto. Consulta `origin/main` de nuevo. Si avanzó, vuelve a converger y certificar sobre el nuevo SHA. Para integrar promueve de forma fast-forward el candidato certificado si el repositorio lo permite. Si el repositorio exige PR, usa el procedimiento protegido y deja el SHA integrado y su diff respecto del candidato. Si el código o configuración efectivos difieren, ejecuta las pruebas sobre ese SHA.
2. Verifica desde el remoto que el resultado llegó a `main`. Espera la CI de ese SHA, incluidos los jobs que solo corren en main y los checks obligatorios de protección. Si un gate posterior falla, mantén cerrada la siguiente campaña y coordina reparación o reversión. Un tag de release, workflows de despliegue, DSN, migraciones y corte de producción quedan bajo aprobación propia. Comprueba los checks configurados del repositorio antes de promover.
3. Guarda `recibos/AGXX/CERTIFICACION.md` en la rama del certificador y enlázalo desde la bitácora del turno si la hay. Incluye base, diez commits, SHA candidato, SHA de main, URLs e IDs de CI, flujos focales, evidencia de coste, riesgos y resultado. Publicar el recibo posterior separado evita cambiar el SHA que se acaba de certificar.

Solo `PASS_MAIN` con SHA remoto y gates verdes abre el siguiente turno del [tablero](README.md). `BLOQUEADO` y `FAIL` devuelven un caso concreto al implementador. Los hallazgos de otras campañas conservan su propio dueño y no impiden el gate del turno actual salvo que rompan un contrato o una prueba obligatoria de su alcance.
