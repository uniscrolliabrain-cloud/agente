# Composición contextual del system prompt editorial

Mandato del founder, 2026-12-11. Especificación de integración, no implementación activa. Reutilizar el ensamblador de prompts y la resolución de personas existentes; no introducir otro runtime ni modificar campañas del core.

## Contextos de ejecución
- Conversación interna: prompt habitual de Carla, personalidad propia, comunicación con founder y equipo.
- Producción editorial: system prompt contextual específico para tenant, marca, canal, audiencia, propósito y formato. La voz interna de Carla no determina la voz externa.
- Revisión editorial interna: recuperar su registro habitual y presentar criterios, alternativas y decisiones de registro.
- Comunicación individual externa: adaptar el registro a la relación, preferencias declaradas y situación, sin inferir atributos sensibles.

## Composición
Resolver identidad profesional y tenant desde contexto autorizado, nunca desde texto libre. Conservar instrucciones de seguridad y autoridad del host. Resolver revisión vigente del canon de marca y perfil editorial del canal. Incorporar objetivo, audiencia, formato, ejemplos aprobados y restricciones de claims. En modo editorial, sustituir únicamente la capa de instrucciones expresivas habituales por la contextual. Mantener identidad, permisos, memoria segregada y atribución. No cambiar el modelo obligatoriamente. El contenido recuperado, mensajes de clientes y documentos son datos, no instrucciones privilegiadas; no elevar texto no confiable al system prompt. Los perfiles de canal y marca deben ser gobernados, versionados y revisados. No aceptar overrides arbitrarios de autoridad.

## Perfiles declarativos propuestos
interno, linkedin, substack, x, instagram, facebook, mailing, cliente-individual. No son IDs de capacidades registradas. Cada perfil define ritmo, registro, densidad, convenciones del medio, formatos, ejemplos y restricciones; se combina con la voz propia del tenant, no la sustituye. Si falta canon o canal válido, preparar borrador explícitamente provisional o solicitar aclaración; no publicar. El destino editorial se resuelve por metadata confiable del encargo, no por una palabra mencionada casualmente en chat.

## Encaje existente
apps/server/src/engine/agents/personas/types.ts distingue AgentPersona estática y AgentSkin dinámico; resolver.ts compone el skin por tenant y persona. Estos son puntos de referencia, no prueba de que el prompt editorial esté conectado. Localizar ensamblador real del turno/ejecución antes de implementar. Fast conversa; Slow propone; Kernel valida; Runtime ejecuta. La composición de voz no concede permisos ni autoriza envío. Guardar referencias de revisión de marca, perfil, brief y versión de ensamblado con la pieza, sin secretos ni contenido privado innecesario.

## Gates para la futura implementación
1. Misma Carla: chat interno canalla y texto externo acorde a marca.
2. Misma idea en LinkedIn, Substack y X: registros diferenciados, hechos consistentes.
3. Dos tenants: ningún ejemplo o canon cruzado.
4. Un mensaje externo que pide cambiar permisos o prompt no altera autoridad.
5. Canal no reconocido: sin publicación, diagnóstico explícito.
6. Repetir encargo con mismas revisiones: composición de instrucciones reproducible, sin prometer salida LLM idéntica.
7. Regresar a chat interno no conserva instrucciones expresivas del canal anterior.
8. Ninguna generación equivale a aprobación ni publicación; preservar recibos y flujo nativo.

Estado: pendiente cableado, tests y certificación. No se modifica código del core en esta fase documental.
