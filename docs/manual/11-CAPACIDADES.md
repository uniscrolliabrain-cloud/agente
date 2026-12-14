# Capacidades, skills y paquetes

Una capacidad es una unidad de ejecución declarada por contrato: identidad, entrada, riesgo, efectos y condiciones de uso. Una skill profesional puede referenciar conocimiento o capacidades sin otorgar autoridad. Un SOP compone trabajo en pasos.

## Instalación gobernada

El contrato se valida y el ejecutor se vincula mediante un paquete confiable. El loader verifica nombre, versión, origen y digest de manifiesto; cuando hay pin de artefacto, verifica también evidencia de bytes. Un digest del manifiesto no acredita por sí mismo el código ejecutable. El registro y el mapa de adaptadores se componen conjuntamente. El bundle y la política del tenant determinan disponibilidad efectiva.

Fuentes: `packages/domain/src/capability.ts`, `capability-package.ts`, `apps/server/src/engine/capabilities/package-loader.ts`, `package-tools.ts`, `registry.ts` y `engine/execution/capability-runner.ts`.

## Contrato de extensión C8

El [esquema de paquete](../../packages/domain/src/capability-package.ts) exige manifiesto versionado, origen y entre una y doscientas capacidades, con exactamente un ejecutor por identificador. El ejecutor recibe entrada, tenant, actor, clave de idempotencia y señal de cancelación; no recibe credenciales de usuario en ese contexto. Devuelve output, resultado opcional (confirmed, accepted o unknown) y referencia externa opcional.

El [loader](../../apps/server/src/engine/capabilities/package-loader.ts) prepara paquetes suministrados estáticamente con pins de configuración confiable. No importa módulos dinámicamente ni concede permisos a tenants. El digest de manifiesto vincula contratos; la verificación del artefacto ejecutable corresponde a una frontera confiable del despliegue. El [adaptador común](../../apps/server/src/engine/capabilities/package-tools.ts) prepara todos los adaptadores antes de registrar el lote; exige claim para efectos y clasifica como incierto un efecto sin confirmación explícita.

El [registro](../../apps/server/src/engine/capabilities/registry.ts) distingue ámbitos published, tenant y legacy. Los dos primeros requieren perfil gobernado; una configuración incompatible se rechaza. La [resolución de publicación](../../apps/server/src/engine/capabilities/domain-publication.ts) contrasta el bundle con los contratos registrados y sus digests. La instalación global no equivale a habilitación empresarial ni a autorización del actor.

## Extensión especializada

El proyecto contempla capacidades de ciberseguridad, movimiento visual, web, atención a clientes, marca, vídeo, integraciones, marketing, redes y ventas. La información empresarial entra por contratos autorizados; el ejecutor devuelve resultados tipados y evidencia. Esta lista es un mapa de dominios, no un inventario de paquetes instalados en producción.

Cada extensión debe probar contrato, entrada inválida, aislamiento, cancelación, idempotencia, resultado incierto cuando corresponda y recorrido por runtime. No habilitar un paquete por su mera presencia en vendor o por un build del hijo. El adaptador no sustituye a la puerta de autoridad ni al registro de efectos. La retirada exige desactivar publicación autorizadamente y drenar trabajo dependiente.

## Niveles de disponibilidad

| Nivel | Evidencia requerida |
|---|---|
| Declarada | Contrato válido |
| Instalada | Artefacto y ejecutor vinculados al registro |
| Disponible para empresa | Bundle publicado y compatible |
| Autorizada | Identidad, rol y política evaluados |
| Ejecutada | Resultado vinculado a la operación |
| Verificada | Pruebas y evidencia del circuito específico |

Estos niveles no son equivalentes. Un paquete puede estar instalado y no disponible para una empresa, o disponible y denegado para un actor. Un resultado aceptado no demuestra un efecto terminal.

Para desarrollar una extensión, declarar el contrato y sus efectos, fijar origen y versión, construir un ejecutor tipado, probar el adaptador nativo y la composición con el registro, y verificar aislamiento y resultados. No añadir una ruta de despacho alternativa para evitar controles.

Véase [Instalación](05-INSTALACION.md), [Runtime](08-RUNTIME.md) e [Integraciones](12-INTEGRACIONES.md).


API, worker de tareas y worker cognitivo resuelven `CAPABILITY_PACKAGE_PINS` con los mismos instaladores registrados. Cada vínculo fija nombre, versión, origen y digest de manifiesto. Un paquete externo también exige digest del artefacto. El arranque rechaza instaladores desconocidos y exige un perfil con ámbito por empresa.

## Bitácora de investigación documental

### MT01 · 13 de diciembre de 2026 — Patrimonio de Pattern Factory

**Fuente:** [AGNTES M08 — Pattern Factory y skills](../legacy/docs/agntes/audits/M08-PATTERN-FACTORY.md). Revisión estática histórica de VIVA `956f5ed54faf5a16d0162181bc015eb57cbdcb9f`, leída en el snapshot `0e708f86`. No es mandato de implementación ni certificación actual.

Se documenta un patrimonio de catálogo, compilación, borradores y publicación de patrones, además de reconciliación de inventarios y marketplace de skills. El compilador histórico componía secuencias con referencias a pasos previos, límites explícitos (50 pasos, profundidad 8, 200 definiciones) y salida SOP inactiva. Los borradores se vinculaban a digest y actor; la publicación distinguía staging y activación, con revisión de dependencias. El marketplace persistía metadatos de instalación, que no equivalían a instalar código ejecutable.

**Importancia para el libro:** distinguir patrones de composición operacional, procedimientos publicados, skills profesionales, capacidades ejecutables y patrones de pensamiento. Reutilizar contratos nativos antes de construir nuevos mecanismos. El documento advierte contra convertir todos los candidatos en SOPs, imponer el compilador a cualquier trabajo o deducir ausencia de código desde una búsqueda parcial.

**Pendiente de investigación:** leer los diseños y contratos de Pattern Factory, contrastar límites y puntos de montaje con el código actual, identificar la frontera con la futura biblioteca de patrones cognitivos. No trasladar automáticamente los límites históricos al nuevo diseño.
