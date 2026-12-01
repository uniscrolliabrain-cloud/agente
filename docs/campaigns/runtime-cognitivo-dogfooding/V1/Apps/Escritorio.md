# Apps · Escritorio

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Escritorio con catálogo de apps y saludo.

Fuente inspeccionada: apps/web/src/workspaces/apps-launcher/LauncherHome.tsx + launcher-catalog.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
AgntiaPro / LAIA / Buenos días; Aplicaciones recientes.

## 3. Qué proponemos que diga al inicio
WhatsApp · lectura de prueba; Gmail y Drive · siguiente conexión empresarial; Calendar/Meet · proveedor probado. Otras apps: pendientes de verificar.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Catálogo y disponibilidad del tenant, sin confundir referencia funcional con API conectada.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
