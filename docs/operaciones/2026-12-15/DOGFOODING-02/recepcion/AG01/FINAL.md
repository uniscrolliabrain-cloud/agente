# AG01 FINAL — DOGFOODING-02
4/4 macroturnos entregados; cierre de candidato, no certificación global ni instalación efectiva padre.
# AG01 MT04 — cierre de candidato
Repo uniscrolliabrain-cloud/agntia-ciberseguridad; rama campaign/dogfooding-02/ag01.
Base 0e2ef3cd1e36ee35c4f6285198a323b793375b5e; HEAD 8877b1ae1e778d5849f190347a332eec51d97505. Comparación real con main: +4 commits/-0, 3 archivos, 73 inserciones/3 eliminaciones. No se altera candidato validado.
PR https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/pull/20 abierto draft, no merge; mergeable=false en respuesta inicial, requiere revisión del orquestador.
Commits acdda11038d8bce610d317cdda0755e7b1020a16, 7934081b1c46d9796654c2d8fc1feea0b5944e10, ca0535cc436b86f6df29b907477fb51321b18b49, 8877b1ae1e778d5849f190347a332eec51d97505. Paths .github/workflows/dogfooding-ag01.yml, typescript/scripts/verify-consumer.mjs, typescript/test/host-composition.test.mjs.
Regresión: CI 8/8 success en HEAD; SDK run 49609302088, job 152773899455, 19 PASS/2 skipped/0 FAIL, 243 paridad PASS, 4/4 fixture host PASS, digest incorrecto rechazado, consumo limpio CI PASS. Sin nueva ejecución en MT04 porque HEAD no cambió.
Artifact 16913876309; SHA256 tarball 2a86ae8bfc9accbdd475f2347ece94aa0147c1355b965c25a4177591e965eb52; contentDigest c673e2f2c1d845854400ea2236e4ff1d1499b7dff1c625f57d3fc8f9c7847a29; manifestDigest padre null. Verificación independiente y bloqueo npm offline descritos en MT03.
Package @agntia/ciberseguridad 0.1.0-alpha.4, export /capability-package, factory createCyberCapabilityPackage, contractVersion 1. IDs security.configuration.evaluate v1.0.0, security.assets.read, security.findings.read, security.jobs.read v2.0.0. Puerto CyberPackagePorts.read, host bridge y resolución fresca de identidad; reads requieren aprobación, at-most-once, no retry, consumo de delegación. Evaluación offline sin efectos.
AG11: últimos recibos visibles MT01/MT02, sin instalación cyber acreditada. Entregar pin y PR, mantener API/worker paritarios. AG12: no proyectar autorización ni ejecución sin evidencia; conservar tenant/actor/claim/turno, delegationId, coverage not_reported y securityGuarantee false. Catálogo vencido permanece bloqueado.
Estados: source/packaged/verified candidato confirmados; installed/published/authorized/executed/certified padre unknown. Integración real BLOCKED pendiente AG11, certificación global reservada orquestador. No main, merge, despliegue, ni efectos externos reales.

## Recepción
MT01.md — 96a6d27e6cc523e7cb01fefde278df7f5d6dbcb1
MT02.md — 36370c713921c40710d38aa271043a29241b8e2f
MT03.md — 085e3c8a8d571cb52fa2d191c92ec4ee86278c2d
MT04.md — c7dc03bc04a6faf876fa0bd004459be60b18f922
## Reproducción
Checkout del HEAD exacto en hijo; cd typescript; npm ci --ignore-scripts; npm test; node test/config-parity.mjs; npm run provenance:check; npm run pack:deterministic. Alternativamente descargar artifact 16913876309 del run https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/49609302088 y comprobar SHA256 externo del tarball; node scripts/verify-consumer.mjs /ruta/agntia-ciberseguridad-0.1.0-alpha.4.tgz 2a86ae8bfc9accbdd475f2347ece94aa0147c1355b965c25a4177591e965eb52. Node >=22, hono 4.13.18, acceso a dependencias necesario. No instalar en producción.
## Rollback
Antes de merge: mantener main intacto, cerrar draft si se rechaza; conservar artefactos y recibos. Tras eventual integración, orquestador revierte composición/pin/lock de forma atómica a versión previamente validada o deshabilita capacidades afectadas fail-closed; no restaurar permisos revocados ni reintentar delegaciones consumidas. No revertir otros agentes.
## Pendientes
AG11 composición y pin normalizado, pruebas reales de autorización/cancelación/reconciliación API/worker. AG12 proyección basada en evidencia y recibos reales. Revisión humana del catálogo vencido. No declarar GO.
