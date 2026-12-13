# Prompts de instalación en agente

## AG01 · Ciberseguridad

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag1-ciberseguridad`.

Actualiza el PR #73 sobre la base común del #79. Conserva alpha.2 y las lecturas defensivas ya definidas. Aporta una entrada al mapa de instaladores que use los puertos de confianza existentes para identidad, autorización actual y delegación de un solo uso, más verificación del artefacto. Comprueba el arranque de API y worker con pin válido. Si falta un proveedor real, deja el paquete sin activar e identifica el puerto y la evidencia que faltan. Recupera el generador de pins si el script existente aún no está integrado.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG02 · IAMotion

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag2-iamotion`.

Trae únicamente tus commits vigentes si la rama quedó muy atrás. Reutiliza el tarball @agntia/motion alpha.0 y enlaza installIamotionCapabilityPackage en el mapa común. Migra iamotion-package.test.ts e iamotion-real.test.ts a tests/capacidades y sustituye el instalador paralelo. Declara sin efectos las tres operaciones puras que confirme el SDK.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG03 · Webstudio

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag3-webstudio`.

Continúa el PR #74. Sustituye los módulos .mjs sueltos por un SDK npm pack vendorizado con dependencia file: y lockfile. Recupera el puente y sus pruebas. Sustituye el montaje específico de app.ts por una entrada común y verifica el digest del tarball.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG04 · Clientes

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag4-clientes`.

Continúa el trabajo del PR #77. Si la rama quedó rezagada, reaplica solo tus commits útiles sobre la base vigente. Empaqueta el cliente HTTP firmado y acotado por empresa. Registra el paquete en el mapa común. Lleva clientes-package.test.ts y, si sigue fuera de la suite, ag4-mt03-package.test.ts a tests/capacidades. Conserva el control de consentimiento y la aprobación para envíos o cambios externos.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG05 · Marca

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag5-branding`.

Recupera el SDK del PR #3 del hijo, genera el tarball reproducible y aprovecha scripts/branding/verify-artifacts.mjs donde corresponda. Monta marca en el mapa común y lleva branding-package.test.ts y branding-vertical.test.ts a tests/capacidades. Prioriza una primera ejecución de dogfooding con recibo.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG06 · Vídeo

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag6-video`.

Vendoriza el SDK 0.4.0 si sigue siendo la versión validada. Sustituye el instalador shell por un puente video-v2 y video-package.ts con su instalador C8 y pruebas focales. Registra la vertical en el mapa común. Renderizado y publicación llevan aprobación y ningún reintento automático de efectos.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG07 · Integraciones

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag7-integrations`.

Continúa el PR #75. Google de lectura es nativo del padre: monta google-read-install.ts con una entrada marcada native y pin de manifiesto. Aísla en un commit los cambios compartidos imprescindibles y coordina su integración inmediatamente después del #79. Composio/MCP queda como trabajo posterior con acciones enumeradas y contratos cerrados.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG08 · Marketing

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag8-marketing`.

Empaqueta el SDK, vendoriza el tarball y fija dependencia y lockfile. Lleva marketing-package.test.ts y ag8-marketing-governed.test.ts a tests/capacidades si aún están fuera de la suite. Registra marketing en el mapa común. Distingue borradores internos de envíos y publicaciones externas sujetos a aprobación.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG09 · Redes

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag9-redes`.

Continúa el PR #76. Reutiliza el tarball 0.1.0 si sigue validado. Sustituye redes-bootstrap.ts y el montaje en app.ts por installRedesCapabilityPackage y una entrada común. Lleva redes-package.test.ts y ag9-redes-vertical.test.ts a tests/capacidades. Publicación externa con aprobación y sin reintento automático.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.

## AG10 · Ventas

Trabaja en `uniscrolliabrain-cloud/agente`. Reutiliza el trabajo de tu rama y verifica el estado actual antes de editar. La base compartida está en el [PR #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Puedes preparar tu integración sobre su rama mientras entra en `main`. Abre o actualiza el PR de tu vertical contra `main` cuando este incluya la base común. Tu rama de trabajo es `campaign/install-ag10-ventas`.

Recupera los tarballs contracts, domain y sales, verifica que las versiones resueltas en el lockfile sean compatibles y que el pin mida sales, el artefacto que exporta C8. Añade una entrada común y lleva sales-package.test.ts a tests/capacidades. Conserva separado el trabajo interno de mensajes y propuestas externas sujetos a aprobación.

Usa una sola entrada en `apps/server/src/capability-installations.ts`. Deja el contrato, adaptador y pruebas de tu vertical en sus módulos. Para SDKs externos, comprueba los dos digests con el cargador C8 existente. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades`. En dogfooding, verifica paquete registrado, bundle publicado, rol autorizado y una ejecución con recibo usando configuración autorizada. Registra hechos y pendientes con SHA, PR y evidencia en tu informe de la rama `repo-hijo`.
