# Retirada de los agentes base — decisión del fundador 2026-12-16

El catálogo de 16 personajes genéricos no existe como organización válida. Se retira de las rutas operativas del repositorio y no debe volver a generarse, cargarse ni utilizarse como punto de partida para campañas o nuevas empresas.

## Alcance del cambio

- Eliminación de clientes/_base/agentes.json y su README operativo.
- Eliminación de la copia clientes/_example/agentes.json.
- Eliminación de los 12 perfiles generados y su índice en clientes/default/personas (37 ficheros). Se conserva clientes/default/ontology.json.
- Eliminación de los 12 dossiers candidatos generic-* en clientes/agntia/personas (192 ficheros), derivados del catálogo antiguo.
- El inventario de SOPs pendientes, no ejecutables y asignados a roles legacy, se conserva exclusivamente como documento histórico en docs/legacy/clientes/_base/sops-pendientes.json. No se debe sembrar ni activar automáticamente. Sus ideas procedimentales podrán recuperarse individualmente para dominios vigentes si son útiles.
- Retirada de copia/siembra automática del catálogo en scripts/provision-client.ts. No se elimina la importación explícita de configuración propia de un cliente.
- Retirada de scripts/export-roles-public.ts y su comando package.json; dependían únicamente del catálogo eliminado.
- Retirada de la carga implícita de perfiles default/_example en el arranque. Se conserva loadInstalledPersonas y la instalación gobernada y específica por tenant. No se elimina el mecanismo general de carga explícita ni los fixtures de prueba.
- Retirada de referencias a especialistas base en seis instrucciones candidatas de Agntia; el catálogo de campaña válido se encuentra en este directorio.

## Límites deliberados

Se preservan la historia Git, las evidencias de auditorías congeladas (incluidos índices de reconciliación y roster de pantallas marcados como candidatos sin autoridad), los dossiers históricos no genéricos y las configuraciones específicas de los clientes. No utilizar las evidencias históricas como catálogo actual ni para activar agentes base. No se modifica la base de datos de producción, no se borran registros de clientes, no se altera autoridad ni se concede acceso. Si existen instancias instaladas o roles persistidos procedentes del catálogo antiguo, su inventario y retiro gobernado requiere comprobación explícita por tenant; no se ha ejecutado. Revisar también consumidores externos del antiguo exportador (por ejemplo repo de redes) antes de afirmar limpieza transversal completa.

Este cambio es retirada correctiva de infraestructura legacy, no desarrollo de lógica empresarial. No se han ejecutado typecheck, suites ni despliegue en esta intervención; el diff y los paths se verifican antes de publicar. Mantener el principio de no reinstalar por defecto.

## Organización válida para estas campañas

Marcos, Pedro, Antonio, Juan, Ana, Carla y LAIA. Consultar README.md y sus campañas completas. La validación del fundador del planteamiento no equivale a instalación ni ejecución.
