# 02 — Relectura y retirada de los hallazgos de la auditoría anterior

## 1. Estado

Los 35 hallazgos de la versión anterior quedan **retirados como lista de defectos y como backlog de implementación**. No deben copiarse a issues, campañas o prompts de agentes como bugs confirmados.

La retirada no afirma que todo el código sea correcto. Afirma que el razonamiento anterior mezcló hechos de código, riesgos no demostrados y supuestos arquitectónicos. Debe rehacerse la verificación con el modelo del documento 01.

## 2. Observaciones que siguen siendo pistas, no conclusiones

Las siguientes observaciones procedían de lecturas focales de código en una base anterior. Deben volver a contrastarse con `main` actual, configuración y contratos propietarios:

1. **Selección de backend de conversación:** existían caminos local/remoto y rutas de agente distintas. Esto no demuestra por sí mismo falta de paridad ni que ambos deban tener implementación idéntica. Verificar qué garantías promete cada modo y cuáles están habilitadas.
2. **Modos ConversationAgent/Cognition V2:** coexistían rutas seleccionadas por condiciones. La coexistencia puede ser un rollout deliberado. Verificar matriz de configuración y semántica real, no proponer un selector único sin comprender los modos.
3. **Scope de tenant en el orquestador:** se observó uso de contexto ambiental en una ruta. Comprobar si el contexto se establece y propaga correctamente en cada entorno (HTTP, worker, retry, tests) y si el argumento explícito es requisito del contrato. No confundir contexto ambiental de tracing con autoridad.
4. **Modo legacy de capacidades:** se observaron perfiles/configuración legacy. Determinar si son compatibilidad intencional, su alcance, controles y plan de retirada. No recomendar deshabilitarlos por defecto sin conocer despliegue y dependencias.
5. **Registro global y tenant-scoped:** distinguir capacidades base compartidas de capacidades habilitadas por tenant. Un catálogo base global puede ser deliberado.
6. **Lecturas en legacy_v1:** clasificar sensibilidad, propósito y posibilidad de exportación de los datos. No asumir que toda lectura requiere idéntica política que un efecto externo.
7. **Retry basado en eventos observados en cliente:** comprobar el contrato actual de reintento y el journal/claim del servidor. La ausencia de un evento en navegador no es prueba de ausencia de efecto, pero el fix propuesto anteriormente no se debe implementar sin verificar el protocolo existente.
8. **Recibos de chat y de operaciones:** son tipos con semánticas potencialmente diferentes. No fusionar ledgers; verificar referencias y proyecciones.
9. **Heurística textual de “hecho”:** confirmar si sigue vigente en la base actual y qué significa en UX. El texto del modelo no debe tomarse como prueba de efecto externo, pero una heurística de presentación puede tener un propósito no autoritativo.
10. **Presupuesto de historial:** se observó una diferencia de ventana según persona. Comprobar si es una política intencional de contexto o una divergencia no deseada; no mover automáticamente toda la construcción al servidor.
11. **Headers y campos de contexto del cliente:** determinar cuáles son hints, selectores o datos autenticados y cómo los valida el servidor. No declarar que un header es autoridad sin seguir middleware y sesión.
12. **Persona frente a actor:** la separación observada es deliberada y debe preservarse. No pasar personaId como actor sin delegación autorizada.
13. **Timeline de cognición:** la observación concreta era un feed titulado “Tus análisis recientes” que no enviaba threadId/turnId/correlationId. Eso puede ser correcto para un feed personal/global. El riesgo solo existe si la UI o los consumidores lo interpretan como evidencia causal del hilo activo.
14. **Polling del timeline:** existía ciclo propio de actualización. No asumir que un store compartido es mejor sin evaluar independencia de feeds, coste, aislamiento, frescura y UX.
15. **Ontología:** se observó en una versión de `app.ts` un chequeo con scope `default`, listas de tipos vacías y captura fail-soft, además de una ruta `default/ontology.json`. No se ha demostrado que ese bloque sea la fuente autoritativa del dominio Agntia ni que controle la ontología usada por Runtime. Debe identificarse su propósito real antes de proponer cambios.
16. **Composer:** la lectura anterior encontró que `ChatComposerUX` conservaba el borrador cuando `onSend` devolvía `false`; no se debe reabrir el supuesto bug de borrado incondicional.
17. **LLM verifier y capability registry:** se habían observado defensas actuales contra la coerción del verifier y colisiones/sobrescrituras del registry. No reabrir esos defectos históricos sin evidencia nueva.

## 3. Correcciones de enfoque a los fixes propuestos

No adoptar como requisitos arquitectónicos automáticos las siguientes propuestas de la versión anterior:

- Un único `TenantExecutionEnvelope` universal para todo evento, lectura, pensamiento y operación.
- Un único ActivityFeed/store/cursor para todas las superficies.
- Un único timeline que represente conversación, cognición, operaciones, workers y memoria.
- Una sola política de contexto/historial para todos los modelos y personas.
- Eliminar modos legacy o exigir un bundle de tenant para toda capacidad.
- Convertir todo estado en una lista cerrada de estados operativos propuesta por la auditoría.
- Tratar toda cancelación de stream como problema de cancelación de efectos.
- Sustituir ledgers existentes por una proyección o un ledger común.
- Reubicar validaciones de ontología sin localizar primero el propietario del dominio.

Estas pueden ser opciones de diseño en contextos concretos, pero no son fixes demostrados.

## 4. Lo que sí permanece como principio de seguridad

1. No presentar una afirmación del modelo como prueba de un efecto externo.
2. No inferir autoridad a partir de persona, rol visual o contexto enviado por el cliente.
3. No repetir efectos de resultado incierto sin consultar el mecanismo autoritativo de idempotencia/reconciliación.
4. No confundir cancelación de generación con rollback de una operación ya despachada.
5. No fusionar ledgers especializados sin contrato de propiedad y migración.
6. No atribuir un evento global a un hilo concreto sin vínculo causal explícito.
7. No convertir una observación estática en bug reproducido.
8. No implementar un fix antes de identificar el contrato y sus consumidores.

## 5. Etiquetas obligatorias para futuras observaciones

- **Hecho observado:** cita de código/contrato/configuración en el SHA actual.
- **Defecto demostrado:** incumplimiento concreto de un requisito aplicable, con ruta y reproducción.
- **Riesgo:** escenario plausible aún no reproducido.
- **Brecha de cobertura:** falta prueba o evidencia, no necesariamente fallo.
- **Decisión arquitectónica:** comportamiento intencional documentado o confirmado.
- **Pregunta abierta:** falta localizar propietario, alcance o semántica.

Cada hallazgo futuro debe incluir: SHA, rutas exactas, flujo completo, contrato propietario, configuración relevante, escenario, impacto, confianza, prueba de aceptación y explicación de por qué no es comportamiento deliberado.

## 6. Regla anti-daño

Un agente que consuma esta auditoría no debe abrir PR, cambiar arquitectura, desactivar flags, migrar datos ni alterar contratos basándose solo en estos documentos. Debe presentar primero un informe de evidencia y esperar autorización de implementación.
