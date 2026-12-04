# Apps · Widget de agenda

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Lista de hora, título y metadatos de compromisos sintéticos.
Fuente: apps/web/src/workspaces/apps-launcher/ (LauncherWidgets.tsx; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
09:30 Comité de operaciones / 12:00 Revisión con cliente Nortia / 16:15 Cierre de nómina.

## 3. Qué mostrará al iniciar AgntiaPro

**Agenda**

Sin citas incorporadas.

Trabajo por organizar: revisión de conexiones, documentación y oferta.

Ver agenda.

## 4. Cómo evolucionará

Al incorporar Calendar y planificar el trabajo se mostrarán reuniones, bloques de tiempo y compromisos. No se asignarán horas hasta acordarlas.

---

Referencia técnica anterior (fuera de la fase estática):


Leer eventos reales, zona horaria, permisos, origen; separar agenda y tareas.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
