# Equipo · Directorio

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Tarjetas/lista, filtros humanos/agentes, estados; usa demoTeam.

Fuente inspeccionada: apps/web/src/workspaces/team-v1/TeamWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Equipo. Humanos y agentes que hacen funcionar tu empresa. Trabajando ahora / Disponibles / En pausa.

## 3. Qué mostrará al iniciar AgntiaPro

**Equipo.**

Titular humano: tres funciones — Founder (F), Vendedor (V), Gestor (G). Una persona, no tres empleados.

| Profesional digital | Área propuesta | Primer trabajo preparado |
|---|---|---|
| LAIA | Dirección y coordinación | Organizar el trabajo de arranque |
| Marcos | Comercial y operaciones | Cualificación y preparación de auditorías |
| Pedro | Tecnología y diseño | Conexiones, presencia web y activos |
| Antonio | Finanzas | Presupuesto, costes y precios |
| Juan | Gestoría y administración | Expediente y procedimientos administrativos |

**Trabajando ahora:** sin trabajo confirmado de esta jornada.

**Disponibilidad:** por confirmar al organizar las asignaciones.

## 4. Cómo evolucionará

Los profesionales tendrán fichas y trabajos vinculados a sus funciones; el titular podrá modificar responsabilidades, asignaciones y planificación sin confundir identidad con ejecución.

---

Referencia técnica anterior (fuera de la fase estática):


Separar persona, rol, cuenta, asignación, disponibilidad y estado real.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
