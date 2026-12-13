# Capacidades, skills y paquetes

Una capacidad es una unidad de ejecución declarada por contrato: identidad, entrada, riesgo, efectos y condiciones de uso. Una skill profesional puede referenciar conocimiento o capacidades sin otorgar autoridad. Un SOP compone trabajo en pasos.

## Instalación gobernada

El contrato se valida y el ejecutor se vincula mediante un paquete confiable. El loader verifica nombre, versión, origen y digest de manifiesto; cuando hay pin de artefacto, verifica también evidencia de bytes. Un digest del manifiesto no acredita por sí mismo el código ejecutable. El registro y el mapa de adaptadores se componen conjuntamente. El bundle y la política del tenant determinan disponibilidad efectiva.

Fuentes: `packages/domain/src/capability.ts`, `capability-package.ts`, `apps/server/src/engine/capabilities/package-loader.ts`, `package-tools.ts`, `registry.ts` y `engine/execution/capability-runner.ts`.

## Extensión especializada

El proyecto contempla capacidades de ciberseguridad, movimiento visual, web, atención a clientes, marca, vídeo, integraciones, marketing, redes y ventas. La información empresarial entra por contratos autorizados; el ejecutor devuelve resultados tipados y evidencia. Esta lista es un mapa de dominios, no un inventario de paquetes instalados en producción.

Cada extensión debe probar contrato, entrada inválida, aislamiento, cancelación, idempotencia, resultado incierto cuando corresponda y recorrido por runtime. No habilitar un paquete por su mera presencia en vendor o por un build del hijo. El adaptador no sustituye a la puerta de autoridad ni al registro de efectos. La retirada exige desactivar publicación autorizadamente y drenar trabajo dependiente.
