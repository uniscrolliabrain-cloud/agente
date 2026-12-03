# Chat · Conversación

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Usa chat real y ChatPanelUX por defecto; adjuntos y streaming.

Fuente inspeccionada: apps/web/src/components/ChatPanel.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Composición alternativa: ¿En qué te ayudo hoy?; texto de portada activa pendiente de inspección.

## 3. Qué mostrará al iniciar AgntiaPro

**Nuevo chat**

Conversaciones iniciales sugeridas:

- Dirección — organización de la primera jornada.
- Comercial — nichos y criterios de cualificación.
- Tecnología — conexiones y presencia digital.
- Finanzas — costes, presupuesto y precios.
- Gestoría — documentación y expedientes.

No se inventan conversaciones anteriores ni respuestas de los profesionales.

## 4. Cómo evolucionará

Los chats se irán formando mediante el trabajo real; podrán continuar asuntos anteriores, abrir documentos y relacionarse con proyectos.

---

Referencia técnica anterior (fuera de la fase estática):


Mismo hilo, contexto tenant y archivos autorizados; no duplicar conversación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
