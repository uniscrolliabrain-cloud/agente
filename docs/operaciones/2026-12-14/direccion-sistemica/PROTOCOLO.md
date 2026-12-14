# Protocolo común

## Reglas del producto

- La sesión determina empresa, actor y permisos. Reutiliza Kernel, Runtime, Store, bus, grafo, registro de capacidades y contratos del producto. Conserva aislamiento, recuperación y controles por revisión.
- El founder decide qué documento, método y ejemplos se conservan y qué versión se publica. Confirmar conocimiento de la empresa es una escritura humana con procedencia. Una conversación o una observación automática quedan como evidencia de trabajo y por sí solas nunca actualizan la definición vigente.
- En consulta, el servidor conserva lectura autorizada, diálogo e historial. Toda vía que pueda crear tareas, ejecutar una herramienta con efecto, publicar o hacer una escritura empresarial se detiene antes del despacho. Las acciones manuales autorizadas desde los workspaces siguen sus contratos nativos.
- El ensayo reutiliza resolución de objetivo, esquema, política y preparación determinista. Si una función mezcla comprobación con efecto, extrae el tramo puro dentro del componente que ya la posee. Registra el alcance realmente comprobado y el primer punto de parada. Cero tareas, revisiones de ejecución, claims, recibos de efecto y llamadas a conectores durante el ensayo.
- Las pruebas preparadas usan dos empresas, mismo actor donde aplique, IDs coincidentes, fixtures sintéticos y PostgreSQL desechable si hay persistencia. Los agentes de esta campaña trabajan en las ramas asignadas. Fly, Vercel, Doppler, cuentas, activación global y producción quedan bajo el procedimiento del founder. [Reglas del repositorio](../../../../AGENTS.md) · [Kernel](../../../manual/07-KERNEL.md) · [Runtime](../../../manual/08-RUNTIME.md).

## Macroturnos y responsabilidades

1. **MT01.** Confirma SHA, localiza el productor y el consumidor, identifica el recorrido anterior y publica el primer incremento de código.
2. **MT02.** Conecta tu tramo a los contratos acordados. Prepara los casos de aceptación o regresión que correspondan para la certificación posterior.
3. **MT03.** Si el tramo ya está listo, es tu último MT y entregas sus commits. Si necesitas un cruce más, completa el incremento y usa MT04 para entregar.
4. **MT04, cuando haga falta.** Último MT. Publica el historial completo en la rama de convergencia, junto con el informe de recepción y los cruces documentados.

Guarda los informes en `informes/agN/MT01.md`, `MT02.md`, `MT03.md` y `MT04.md` dentro de esta campaña. Incluye base y punta, cambio funcional, rutas y contrato, requisitos del consumidor, límites y caso de verificación. **Las pruebas, el typecheck, la convergencia funcional y la CI los hacemos founder y Codex después.** Los agentes preparan los tests o fixtures necesarios y registran NOT_RUN para lo que queda reservado a esa certificación.

Solo AG12 modifica `apps/server/src/app.ts`, `apps/server/src/engine/service.ts` y `apps/server/src/engine/cognition/v2/runtime.ts` como parte de su misión de composición. Para archivos de otro agente, entrega en tu informe el hunk mínimo, firma esperada, consumidor y caso de prueba. AG12 documenta cruces para la fase de convergencia funcional.

## Último MT · Recepción de commits

1. Publica toda tu rama `campaign/direccion-sistemica-agN` y apunta el SHA completo y la lista ordenada de commits en `recepcion/agN.md`. El informe distingue código, casos de prueba preparados y cruces pendientes.
2. Desde un checkout aislado de `campaign/direccion-sistemica-entrega`, sincroniza la punta remota e incorpora tu rama mediante un merge Git ordinario que conserve sus commits. Si alguien publica primero, sincroniza de nuevo antes de repetir. La recepción conserva la ascendencia y evita reemplazar el trabajo de otro agente.
3. Si hay un conflicto de contenido, aborta ese merge en el checkout aislado, conserva tu rama publicada y lleva a `entrega` el registro `recepcion/agN.md` con los SHAs y rutas exactas del conflicto. Founder y Codex incorporan esa ascendencia al reconciliar. La recepción mecánica de un merge limpio no equivale a certificar compatibilidad.
4. Deja en el informe la punta remota de entrega, lo ya incorporado y lo que sigue en tu rama por conflicto. Termina tu misión en ese punto.

Founder y Codex toman la rama de entrega cuando estén las doce recepciones. Resuelven solapamientos, integran los commits que quedaron localizados, comparan con el main vigente y certifican el SHA final. Ahí corren frozen install, typecheck, suite general, capacidades, arquitectura, siete auditorías, smoke y PostgreSQL 17 desechable cuando corresponda. El recorrido de navegador prueba el contexto transversal y el trabajo manual. [Operaciones](../../../manual/14-OPERACIONES.md).
