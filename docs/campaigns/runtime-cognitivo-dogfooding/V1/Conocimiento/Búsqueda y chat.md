# Conocimiento · Búsqueda y chat

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Búsqueda local y chat de demostración.

Fuente inspeccionada: apps/web/src/workspaces/knowledge-v1/KnowledgeWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
LAIA · Demo; Consulta registrada en esta demostración; Sin conexiones salientes.

## 3. Qué mostrará al iniciar AgntiaPro

**Preguntar a LAIA**

- ¿Qué hemos decidido sobre la oferta de entrada?
- ¿Qué necesitamos verificar antes de enviar WhatsApp?
- ¿Dónde están los criterios para elegir oportunidades?
- ¿Qué documentación falta para empezar?

Consultas sugeridas; no respuestas de una conversación realizada.

## 4. Cómo evolucionará

Las preguntas podrán recuperar los artículos relacionados y abrir su contexto. Las respuestas y correcciones útiles podrán convertirse en nuevo conocimiento revisado.

---

Referencia técnica anterior (fuera de la fase estática):


Recuperación RAG autorizada, citas y grafo; no generar respuesta ficticia si backend ausente.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
