# Comunicaciones · Audio y transcripción

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Vista de transcripción ficticia y reproducción visual sin audio.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Audio no disponible · Solo transcripción sintética / Transcripción / Vista previa de audio.

## 3. Qué mostrará al iniciar AgntiaPro

**Transcripción**

No hay grabaciones de llamadas incorporadas.

Cuando exista una llamada, consultar su audio o transcripción según disponibilidad y condiciones de tratamiento.

## 4. Cómo evolucionará

Se podrán revisar fragmentos, corregir transcripciones y extraer compromisos o preguntas recurrentes para mejorar la atención.

---

Referencia técnica anterior (fuera de la fase estática):


Vincular grabación y transcripción al ID de llamada, procedencia, permisos y política de tratamiento; no generar diálogo como si fuera grabado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
