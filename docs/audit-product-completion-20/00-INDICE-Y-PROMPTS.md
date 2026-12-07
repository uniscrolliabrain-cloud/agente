## Mandato prioritario del fundador
Primero definir qué queremos que haga el repo terminado, cómo conseguirlo según su policy y qué falta. Auditar código y commits recientes, no repetir inmersión documental. Informe en orden: finalidad observable; diseño conforme a policy; patrimonio real; cambios recientes; comportamiento y fallos actuales; brechas; terminación concreta y gates. Un turno por documento, sin campañas adicionales. La documentación histórica es referencia subordinada, no backlog.

# Auditoría de completitud productiva — 20 macroturnos

Base inicial de main: 6d2bb09f68293108e7ab8cef8fc7299931b7d676. Rama documental: audit/product-completion-20. Un macroturno por autorización del fundador; no ejecutar todos automáticamente. Cada informe se añade al mismo documento que contiene su prompt. No tocar main ni código funcional. Revisar SHA vigente en cada turno y reconciliar diferencias. Los informes anteriores son provisionales y no constituyen backlog.

## Índice y prompts numeradas

### 01. [Kernel y gobierno](01.md)

Audita la completitud productiva de Kernel y gobierno en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
PDP, lifecycle, invariantes, deny-by-default, approvals, snapshot/replay, causalidad, auditoría; buscar bypass por rutas convencionales y efectos externos.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 02. [Identidad y multitenancy](02.md)

Audita la completitud productiva de Identidad y multitenancy en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
JWT, memberships, roles, actor humano frente a personaje, RLS, revocación, tenant lifecycle, aislamiento de DB, colas, cachés y artefactos.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 03. [Runtime determinista](03.md)

Audita la completitud productiva de Runtime determinista en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
TaskWorker, claims, leases, checkpoints, retries, reconciliación, cancelación, concurrencia, idempotencia, outcomes y recuperación tras crash.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 04. [Capacidades y herramientas](04.md)

Audita la completitud productiva de Capacidades y herramientas en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Registry legacy/tenant/published, contratos, inventario, handlers, bindings, autorización fresca, herramientas realmente ejecutables y errores de disponibilidad.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 05. [Procedimientos y Pattern Factory](05.md)

Audita la completitud productiva de Procedimientos y Pattern Factory en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
SOPExecutor, skills, pipelines, boilerplates, catálogo, drafts, compilación, publicación, activación, versiones, programación y reanudación.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 06. [Slow y cognición operativa](06.md)

Audita la completitud productiva de Slow y cognición operativa en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Intención, cola Slow, observación, propuestas tipadas, admisión gobernada, evidencias, proveedores, latencia, recuperación; distinguir registro cognitivo de propuesta de acción.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 07. [Fast y conversación](07.md)

Audita la completitud productiva de Fast y conversación en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
AG-UI, streaming, selección de backend, perfiles, LAIA, contexto autorizado, estados de trabajo, atribución veraz, UX de errores; preservar Fast sin herramientas.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 08. [Bus, eventos y grafo](08.md)

Audita la completitud productiva de Bus, eventos y grafo en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Outbox, productores, consumidores, replay, dedupe, proyecciones, relaciones, propagación de resultados y revocación; no exigir eventos para toda lectura.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 09. [Cinco memorias y aprendizaje](09.md)

Audita la completitud productiva de Cinco memorias y aprendizaje en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Episódica, semántica, procedimental, autobiográfica, trabajo; escritura, consolidación, longitudinal, TTL, revocación, aislamiento y recuperación.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 10. [Cards, ontologías y JEV](10.md)

Audita la completitud productiva de Cards, ontologías y JEV en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Ocho familias, seis polos, diez dimensiones, estado epistémico, registro cromático, JEV, verificadores, evidencias, contradicción y gates C05.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 11. [Atención, RAG y contexto](11.md)

Audita la completitud productiva de Atención, RAG y contexto en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
ContextServingFacade, snapshots, ranking, presupuestos, PreparedRagContext, corpus profesional, referencias resueltas, PromptRegistry, frescura y permisos.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 12. [Compilación empresarial](12.md)

Audita la completitud productiva de Compilación empresarial en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
VerticalSliceBundle, preflight, compilador, publicación, activación, instalación idempotente, actualización, rollback, configuración y bootstrap de empresa real.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 13. [Organización fractal y humanos](13.md)

Audita la completitud productiva de Organización fractal y humanos en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Dossiers, manifest, responsabilidades, competencias, relaciones, personas, empleados, asignaciones, trabajo humano y representación sin ejecutores autónomos.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 14. [Objetivos y evolución empresarial](14.md)

Audita la completitud productiva de Objetivos y evolución empresarial en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Objetivos, indicadores, rutinas, agenda, tareas, dependencias, coordinación, feedback y evolución gobernada; resultados profesionales medibles.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 15. [Repositorios hijos y verticales](15.md)

Audita la completitud productiva de Repositorios hijos y verticales en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Inventario vigente, operaciones reales, versiones, contratos locales, integración padre, selección comercial, outputs y consumidores; no imponer gateway universal.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 16. [Integraciones y canales](16.md)

Audita la completitud productiva de Integraciones y canales en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Google, WhatsApp, Composio, APIs directas, OAuth, scopes, secretos sin leer valores, webhooks, envío, rate limits, fallos externos y configuración efectiva verificable.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 17. [Megaapps y workspaces](17.md)

Audita la completitud productiva de Megaapps y workspaces en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
apps/web activo, cuatro megaapps, 34 workspaces empresariales, seis espacios profesionales, rutas, queries, comandos, estados empty/unavailable, simulación y datos reales.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 18. [Agntia Code](18.md)

Audita la completitud productiva de Agntia Code en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Contratos con padre, sandbox, repos, terminal, Computer, motores, aprobaciones, artefactos, continuidad y aislamiento; solo lectura, respetar desarrollo concurrente.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 19. [Observer e infraestructura](19.md)

Audita la completitud productiva de Observer e infraestructura en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Observer independiente, métricas, logs, trazas, readiness, CI/CD, Fly, DB, migraciones, backups, seguridad operacional, capacidad, costes y recuperación.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


### 20. [Convergencia y terminación](20.md)

Audita la completitud productiva de Convergencia y terminación en AgntiaPro, contra su diseño aprobado y el código vigente.

### Alcance específico
Reconciliar 01–19, probar recorridos de dogfooding atención/agenda, comercial, administración, producción y trabajo humano; DAG de dependencias, prioridades, gates y plan incremental sin duplicar backlog.

## Contrato de ejecución
- Leer README rector AGNTES, C08 y errata, R05, TRANS, VIVA, FRACTAL, AGNTES y CODE pertinentes; distinguir mandato vigente de evidencia histórica. Fijar SHA de código y fecha; registrar cambios concurrentes.
- Taxonomizar exhaustivamente subaspectos y circuitos de esta dimensión. Por cada uno: objetivo, evidencia archivo/símbolo/líneas y SHA, implementación, montaje, configuración, consumidor, persistencia/autoridad cuando aplique, pruebas y evidencia productiva.
- Clasificar por separado existencia, integración y certificación: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado, o desconocido. No inferir ausencia por búsqueda parcial ni producción por test unitario.
- Describir escenario real de cliente, recorrido entrada→resultado, primer punto de fallo comprobado o hipótesis explícita, impacto y recuperación. Distinguir defecto, configuración, trabajo pendiente, decisión deliberada y evidencia insuficiente.
- Especificar cómo terminar: preservar/completar/conectar/corregir/simplificar/certificar, archivos y símbolos candidatos, contratos, dependencias numeradas, secuencia mínima, pruebas de aceptación y gates de producción. No inventar estimaciones ni porcentajes.
- Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; lecturas convencionales sin LLM obligatorio. No duplicar infraestructura.
- Solo lectura de código; no cambiar código, desplegar, ejecutar efectos externos ni acceder a secretos. Pruebas solo si entorno seguro y disponible; documentar comandos/resultados o bloqueo. Escribir únicamente el informe en este mismo documento de la rama de auditoría. Conservar prompt íntegro. Detenerse al terminar y esperar supervisión explícita.


## Seguimiento
20 pendientes. Ninguno ejecutado. La supervisión del fundador puede modificar alcance y orden antes de cada ejecución.
