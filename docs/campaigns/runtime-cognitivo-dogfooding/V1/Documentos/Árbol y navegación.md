# Documentos · Árbol y navegación

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Árbol, ruta, historial atrás/adelante, vistas, carpetas hijas, ámbitos.
Fuente: apps/web/src/workspaces/documents-explorer/ (DocumentsExplorer.tsx; useExplorer.ts).

## Qué dice ahora
Inicio / Recientes / Favoritos / Compartidos / Papelera / Explorar mi empresa.

## Qué proponemos que diga al inicio
Empresa: identidad, marca, oferta, administración. Proyectos: DOGFOODING, lanzamiento y conexiones. SOPs: WhatsApp, correo, auditoría y onboarding. Clientes: sin registros importados. Mantener navegación actual.

## Runtime futuro
Mapear carpetas reales y referencias a V2; permisos heredados, IDs estables, historial local de navegación; no crear árbol paralelo si Drive es fuente.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
