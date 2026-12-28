# Gate 4 — Slow propone SOPs; el Kernel conserva la decisión

Campaña: cerrar el circuito. Simulación documental en rama `Muse`; nada construido.

## Dependencias
Gates 2 y 3: identidad resuelta y causa/atribución preservadas. La infraestructura durable del Gate 7 se prepara antes de receipts y proyecciones, pero no es requisito para que Slow describa una propuesta.

## Diagnóstico contrastado

En `apps/server/src/app.ts`, la composición de `cognitionV2.slow.operationCatalog` obtiene `authorityGate.slowCatalog(...)` y filtra `target.kind === "capability"`. El catálogo tipado de la puerta ya distingue SOP y capability. No se debe crear un segundo catálogo ni presentar el digest de un SOP como si fuera el digest contractual de una capability.

Slow ya tiene una cola durable de trabajos, digest de contexto, evidencia validada, catálogo de habilidades cognitivas y salida limitada. Esas garantías se conservan. Los SOPs existentes son procedimientos, no herramientas ejecutables por el modelo.

## Contrato corregido

1. **Descubrimiento tipado:** Slow puede descubrir SOPs y capabilities mediante una representación discriminada. Cada tipo conserva su contrato, versión, digest, entradas, salidas, riesgo y estado de publicación. Nunca se intercambian IDs/digests entre tipos.
2. **Propuesta SOP:** Slow devuelve referencia/versionado del SOP, objetivo, pasos previstos, datos disponibles, huecos `FALTA_DATO`, evidencias y resultado esperado. No copia ni reescribe el SOP canónico y no inventa pasos que no existan.
3. **Selección acotada:** no cargar los 104 SOPs completos en el prompt. La selección por área/intent se hace determinísticamente antes de inferencia; Slow recibe fichas resumidas y el digest del conjunto exacto.
4. **Kernel como autoridad:** el LLM solo propone. El Kernel vuelve a resolver el SOP/capability vigente, verifica digest, permisos, política, tenant, actor, riesgo y precondiciones. La propuesta no transporta autoridad.
5. **Aprobación conservadora:** mantener la política actual de revisión humana para propuestas Slow y todas las acciones externas/sensibles. No introducir todavía aprobación automática por riesgo ni retirar la ruta legacy. Una política de riesgo revisable se diseña después de Gate 5 + Gate 7, con evidencia y aprobación de Alfonso.
6. **Ejecución:** Runtime ejecuta pasos mediante capacidades autorizadas. Fast comunica estado; no ejecuta ni decide.
7. **Disparadores:** un evento puede originar una propuesta, nunca un envío/efecto automático por el mero hecho de llegar. Debe conservar causa, idempotencia y límites de frecuencia.

## Patchset mínimo a estudiar

- Adaptar el contrato de catálogo para discriminar `sop` y `capability`; mantener adaptadores existentes.
- Eliminar únicamente el filtro que excluye SOPs cuando la nueva representación tipada esté validada. No hacer cast de SOP a capability.
- Añadir schema de propuesta SOP con referencias inmutables, digest y `FALTA_DATO`.
- Reutilizar la cola, validación de evidencia y verificación de propuesta publicada existentes.
- Mantener la bandeja humana y el comportamiento actual hasta que la política nueva supere auditoría adversarial.

## Puertas de aceptación

- Un SOP no publicado, revocado o con digest cambiado no puede ser propuesto como ejecutable.
- Un SOP con huecos se presenta como incompleto; aprobar el plan no convierte huecos en datos.
- Una propuesta de Slow nunca ejecuta por sí misma ni obtiene credenciales.
- La aprobación no se relaja: acciones externas/sensibles siguen esperando autorización humana.
- Un evento entrante crea propuesta atribuida, no envía ni modifica nada.
- El contrato conserva límites de contexto y no inyecta el catálogo completo.

## No hacer

No sustituir el motor SOP, no fusionar catálogo de SOP y capabilities en un tipo ambiguo, no cambiar la política de aprobación en este gate, no eliminar v1/legacy y no alterar el comportamiento de Fast.

**Cierre:** Slow puede proponer trabajo empresarial real con referencias verificables y huecos explícitos; el Kernel sigue siendo la única autoridad.
