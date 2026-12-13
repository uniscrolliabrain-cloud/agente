# Chat · Representación cognitiva

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Importa CognitionTimeline y resuelve ViewEnvelope por intención.

Fuente inspeccionada: apps/web/src/components/ChatPanel.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Etiquetas de timeline y composición activa pendientes de inspección.

## 3. Qué mostrará al iniciar AgntiaPro

**Contexto de trabajo**

Sin propuesta o resultado seleccionado.

Al abrir un asunto: objetivo, decisiones, información disponible, cuestiones pendientes y documentos relacionados.

## 4. Cómo evolucionará

La conversación irá presentando las fichas pertinentes de la empresa y permitirá alternar entre el chat y el workspace correspondiente, sin perder el contexto.

---

Referencia técnica anterior (fuera de la fase estática):


ViewEnvelope y eventos reales; Fast comunica, no atribuir ejecución a personaje.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
