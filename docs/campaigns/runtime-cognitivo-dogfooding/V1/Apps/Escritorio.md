# Apps · Escritorio

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Escritorio con catálogo de apps y saludo.

Fuente inspeccionada: apps/web/src/workspaces/apps-launcher/LauncherHome.tsx + launcher-catalog.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
AgntiaPro / LAIA / Buenos días; Aplicaciones recientes.

## 3. Qué mostrará al iniciar AgntiaPro

**AgntiaPro · Escritorio de trabajo**

Accesos iniciales propuestos: Correo · WhatsApp · Drive · Agenda · Centro de mando · Tareas.

**Actividad de la empresa**
- Gmail y Drive: siguientes recorridos de conexión.
- WhatsApp: recepción comprobada en pruebas; salida pendiente.
- Oferta: definir intervención de entrada y plantilla de auditoría.

Carpetas: Comunicación · Trabajo · Finanzas · Operaciones · Equipo · Inteligencia.

## 4. Cómo evolucionará

El escritorio irá reflejando las aplicaciones que utilizamos y el trabajo habitual. Los accesos se podrán reorganizar sin cambiar la estructura empresarial.

---

Referencia técnica anterior (fuera de la fase estática):


Catálogo y disponibilidad del tenant, sin confundir referencia funcional con API conectada.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
