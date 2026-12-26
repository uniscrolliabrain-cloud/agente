# AG01 — Ciberseguridad · Handoff al núcleo
Fecha: 2026-12-13. Estado: PARCIAL / NO DONE. No habilitar producción.

## Repositorios y convergencia
- Padre: uniscrolliabrain-cloud/agente; campaña `campaign/install-ag1-ciberseguridad`.
- Hijo: uniscrolliabrain-cloud/agntia-ciberseguridad; misma rama de campaña.
- [PR #73 hacia biopsia-33-convergencia](https://github.com/uniscrolliabrain-cloud/agente/pull/73): abierto, draft, mergeable en última consulta, sin merge ni CI certificado. La rama repo-hijo es de entrega documental, no de despliegue.

## Qué existe realmente
El padre ya contiene vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz y el bridge security-v2/sdk-adapter.ts. El hijo declara alpha.3: no sustituir el artefacto sin verificar build, procedencia, digest y lockfile.
Capacidades existentes: security.assets.read, security.findings.read, security.jobs.read (contrato 2.0.0). Entradas cerradas; delegación de un uso, aprobación, at-most-once y sin reintento automático. La lectura consume una delegación (efecto externo). No exponer notes.propose, shell ni proveedores no certificados.

## Commits del padre para recuperar
- [00b835b](https://github.com/uniscrolliabrain-cloud/agente/commit/00b835b3618a7100a7bd74501b53af4af26ace0b): checkpoint docs/biopsia-33/AG1-CYBER-INSTALL.md.
- [660d4a8](https://github.com/uniscrolliabrain-cloud/agente/commit/660d4a88af26b56d9ca39c38fb18c9aa1a3d5c70): installCyberCapabilityPackage en apps/server/src/engine/capabilities/cyber-package.ts, reutiliza installCapabilityPackages y exige evidencia del artefacto.
- [babd371](https://github.com/uniscrolliabrain-cloud/agente/commit/babd371b201087642fa5acfdab9be44b6689b09e): pruebas de instalación, integridad y colisiones en tests/capacidades/cyber-package.test.ts.
- [1b87c72](https://github.com/uniscrolliabrain-cloud/agente/commit/1b87c72c79da9eca141502a007d9afdb3adbab71): createApp acepta cyberInstallation como dependencia de confianza, rechaza legacy y monta en agent.capabilities y agent.toolExecutors antes de resolver bundles.

## Commits del hijo
- [b111e01](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/commit/b111e01db9c710d8dd5a96e823ec6b5f73a79212): límite de artefacto antes de hash/tar.
- [62d0604](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/commit/62d0604d0f7f6c5b0d1151027de0de25d0a882e1): regresión del instalador.
- [dac6592](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/commit/dac6592db1e2608ab1815b9c0d5043502ca4001e): evaluador offline Python.
- [de0d415](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/commit/de0d41522bba1ad4c099f47b35497707a3d935a6): seis pruebas Python.
- [b7bad61](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/commit/b7bad61ac8caea8b9539b9d05a8d827c6c7d269d): contraparte TypeScript, aún sin exportación/pack ni prueba de equivalencia. No es requisito para cerrar instalación de las lecturas existentes; no ampliar alcance.

## Trabajo pendiente y orden de recuperación
1. Revisar PR #73 contra HEAD vigente, conservar cambios del núcleo, verificar CI y resolver incompatibilidades sin force-push.
2. Proporcionar configuración de confianza en el arranque real (pin, verificador que vincule bytes al módulo importado, bridge y resolución de identidad). El parámetro opcional de createApp no demuestra que el proceso de producción lo suministre. Mantener deny-by-default.
3. Verificar checkout limpio, dependencias congeladas, compilación y arranque. Ejecutar las pruebas nuevas y las de cognition-v2-cyber-bridge y capability runner. No hay resultados nuevos de tests ejecutados en esta campaña.
4. Usar una empresa sintética y un servicio hijo real, con identidad/delegación autorizada y bundle publicado. Demostrar una lectura madura a través de kernel y runtime real; no mocks para certificar la vertical.
5. Conservar receipt, idempotency key, correlación, tenant, resultado, eventos y proyección Fast mediante infraestructura nativa. No crear observabilidad paralela.
6. Integrar tras gates en convergencia y posteriormente main. Mantener production_enabled=false hasta aceptación independiente.

## Evidencia y límites
Se verificaron los commits y la existencia del PR por GitHub. No se verificó un arranque, una llamada real desde runtime ni receipt/eventos nuevos. No hay certificación de CI, SDK alpha.3 ni producción. No declarar DONE.

## Actualización: patrón único del supervisor
PR #73 redirigido a main y listo para revisión. SDK alpha.2 conservado. Montaje genérico en createApp (4b0327e), catálogo de instalaciones y validación de pins (94e88c5), generador de pins (df782f9, 5a5900a), entrypoints API y worker (2374224, b001fde), regresiones de bootstrap (7958da9).
CI [1516](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49132229298): frozen-lockfile, typecheck raíz, web y worker PASS; suite completa aún en ejecución en la consulta. PR fusionable, no fusionado. Sin pins se conserva el arranque existente. Con pin cyber pero sin proveedor de confianza se rechaza el arranque; falta conectar ese proveedor y verificar el artefacto importado. Los otros agentes deben añadir su entrada en capability-installations.ts, no tocar app.ts/index.ts/service.ts. No confundir montaje común con activación de la vertical.

## Entrega final de esta campaña — main
PR #79 ya fusionó el bootstrap compartido. Se recuperó la parte específica AG1 sobre main en PR #81, integrado por squash en 2fa1748a976dd0316747de2b2b95871f785f6cd9. CI 1535 success: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49136148195. El PR #73 anterior queda superado como vía de integración; no fusionarlo sobre main.
Disponible para el agente del núcleo: installCyberCapabilityPackage(target,pin,bridge,resolveIdentity,verifyArtifact), SDK vendorizado alpha.2, contratos de tres lecturas, pruebas y pnpm capability:pins. El generador calcula los hashes, no certifica por sí mismo el módulo importado.
Pendiente de activación: el mapa estático de capability-installations.ts aún no incluye la entrada cyber. Conectar SecurityAuthorization.current y .delegation (sdk-adapter.ts) y resolveIdentity al contexto autorizado real, proveer verificación del artefacto importado, registrar el instalador, configurar pin y publicar bundle/rol de empresa. No introducir delegaciones ficticias ni saltarse kernel. Después ejecutar una lectura real y conservar receipt/eventos. No hay evidencia de ejecución dogfooding ni certificación integral. Entrega de componentes integrada; vertical NO DONE.
