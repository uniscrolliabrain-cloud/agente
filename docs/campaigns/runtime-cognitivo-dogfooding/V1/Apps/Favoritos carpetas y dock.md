# Apps · Favoritos carpetas y dock

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Fijación, reordenación, carpetas estáticas y accesos; preferencias localStorage de demo.
Fuente: apps/web/src/workspaces/apps-launcher/ (DesktopIcons.tsx; LauncherFolder.tsx; LauncherDock.tsx; launcher-state.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Mis aplicaciones / Organizar iconos / Finanzas / Operaciones / Equipo / Abrir LAIA.

## 3. Qué mostrará al iniciar AgntiaPro

**Mis aplicaciones — propuesta inicial**

Correo · WhatsApp · Drive · Agenda · Centro de mando · Tareas.

Dock: LAIA · Correo · Agenda · Centro de mando.

Organizar iconos · Listo.

## 4. Cómo evolucionará

El usuario podrá fijar, quitar, arrastrar y ordenar accesos. La composición evolucionará según su jornada, no mediante una selección impuesta.

---

Referencia técnica anterior (fuera de la fase estática):


Persistir preferencias por usuario/tenant cuando corresponda; conservar gestos y teclado; catálogo y acceso separados.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
