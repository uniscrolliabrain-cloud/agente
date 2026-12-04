# Apps · Recientes y carpetas

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Agrupa accesos y actividad.

Fuente inspeccionada: apps/web/src/workspaces/apps-launcher/LauncherHome.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Recientes / Carpetas / Actividad de la empresa.

## 3. Qué mostrará al iniciar AgntiaPro

**Recientes:** sin aplicaciones abiertas en esta fotografía.

**Carpetas**
- Comunicación: correo, WhatsApp, contactos.
- Trabajo: documentos, agenda, tareas y conocimiento.
- Finanzas: facturación, costes, tesorería y pagos.
- Operaciones: procedimientos, proyectos e integraciones.
- Equipo: perfiles y formación.
- Inteligencia: consultas, investigación y análisis.

## 4. Cómo evolucionará

Las carpetas y recientes irán adaptándose al uso real. El titular podrá personalizar accesos y orden.

---

Referencia técnica anterior (fuera de la fase estática):


Registrar navegación y favoritos por usuario; no inventar sesiones.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
