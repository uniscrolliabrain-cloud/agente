# Empresa compilada, organización y profesionales

La empresa es la unidad de información y gobierno del producto. Su identidad, objetivos, documentos, roles, procedimientos y relaciones pertenecen al dominio empresarial. Los repositorios de capacidades aportan mecanismos para procesarlos, no una copia canónica de la empresa.

## Modelo

`clientes/` contiene definiciones, plantillas y ejemplos; existen directorios para agntia, agntia-iadev, agntia-sevende y maitreya, entre otros. Los manifiestos de empresa, equipo, SOP y personas son entradas a procedimientos de validación y materialización. La presencia de una carpeta no prueba que exista un tenant operativo publicado.

Los roles determinan el trabajo y permisos disponibles; las personas y perfiles profesionales representan identidad y contexto, no un permiso implícito. Las asignaciones conectan personas, roles y tareas. Un objetivo empresarial se desarrolla en planes y operaciones con evidencia; el éxito requiere resultado verificable.

## Implementación

`packages/domain/src/company-definition.ts`, `business-schema.ts`, `actor.ts`, `assignment.ts`; `apps/server/src/engine/build-applier.ts`, `actors/`, `assignments/`, `planner/`, `orchestrator/`, `agents/personas/` y `company-routes.ts`.

## Contratos de composición y publicación

La [definición C9](../../packages/domain/src/company-definition.ts) vincula perfil, esquema de negocio, dominio empresarial y organización mediante identificador, revisión y digest. Cada proceso declara objetivo, posición responsable y referencias fijadas a SOPs; puede incorporar referencias a disparadores y calendarios. Su autoridad es siempre `none`. El resolutor comprueba referencias contra un catálogo confiable previamente autorizado; no verifica por sí mismo los bytes ni instala capacidades.

La [publicación de dominio](../../apps/server/src/engine/capabilities/domain-publication.ts) contrasta versión activa, historial, ontología, entidades, relaciones, léxico y bundle. La resolución para ejecución exige además que versiones y digests coincidan con los contratos registrados. La lectura descriptiva de una publicación no constituye admisión operativa.

El [aplicador de builds](../../apps/server/src/engine/build-applier.ts) distingue artefactos SOP, capacidad, vista, rol y esquema. Su contrato de aprobación vincula propósito, tenant, propietario, build y contenido mediante digest; un estado editorial aprobado no sustituye la comprobación de autoridad vigente dentro de la transacción.

## Ciclo de vida

Definir → validar → revisar → publicar configuración autorizada → resolver catálogo y roles → operar → observar → proponer cambios. No confundir borrador, vista previa, publicación ni ejecución. El tenant y la versión de configuración deben acompañar el trabajo. Las actualizaciones requieren control de concurrencia, reversión y verificación de consumidores. Las migraciones de datos productivos exigen una decisión explícita.

## Entidades y límites

| Entidad | Responsabilidad |
|---|---|
| Empresa | Identidad organizativa y configuración de negocio |
| Tenant | Frontera de aislamiento y gobierno |
| Profesional | Representación de una función y su contexto |
| Rol | Responsabilidad y permisos efectivos |
| Asignación | Relación entre trabajo y participantes |
| Objetivo | Resultado buscado con criterios verificables |
| Procedimiento | Secuencia o composición de trabajo gobernado |

Una definición empresarial y su materialización operativa son entidades distintas. La publicación debe conservar procedencia y versión; una modificación editorial no puede ampliar automáticamente permisos. Un equipo presentado en la interfaz debe derivarse de identidades y relaciones autorizadas, no de nombres coincidentes o perfiles ficticios.

Véase [Producto](02-PRODUCTO.md), [Kernel](07-KERNEL.md) y [Capacidades](11-CAPACIDADES.md).

## Profesionales como perspectivas

Los profesionales digitales son representaciones antropomórficas de funciones y perspectivas de una inteligencia empresarial común. Pueden tener identidad, voz, contexto y conocimiento especializado sin constituir motores de ejecución independientes. Un resultado financiero puede presentarse mediante el profesional de finanzas, LAIA, una vista o un documento: la operación y la evidencia son las mismas. Distinguir arquetipo, identidad, instancia, asignación, contexto y representación; un nombre coincidente no prueba identidad. Los humanos son participantes reales con competencias y responsabilidades, no instancias ficticias de un ejecutor.

## Instalación compartida o autónoma

De fábrica la aplicación es compartida. En una instalación autónoma configura
`AGNTIA_AUTONOMOUS_TENANT` con el identificador de su empresa y utiliza una
base y una carpeta de datos propias. La persona todavía necesita su
pertenencia vigente. El servidor rechaza la selección de otra empresa y el
alta pública de nuevas empresas. El selector solo se muestra si hay varias
empresas autorizadas.

Desde la configuración privada de la instalación, con la conexión de
aprovisionamiento PostgreSQL y un propietario que ya exista, ejecuta:

```bash
pnpm provision-client --instalacion empresa-prueba --coste-diario 2
```

La identidad se toma de `ADMIN_EMAIL` o se indica con `--propietario`.
`--nombre` permite dar el nombre inicial. La orden se puede repetir. Si
indicas un coste, ajusta solo el límite diario de esa empresa y conserva
sus otros topes. Si omites el coste, no cambia su cuota.

El ensayo de PostgreSQL comprueba la instalación autónoma y las políticas
RLS existentes con un rol restringido. Cognition V2 compartida sigue
protegida por su corte de arranque hasta certificar todo el circuito
con el rol real de aplicación.
