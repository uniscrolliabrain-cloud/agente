# MT42 — Mandato de convergencia y cierres funcionales
Main observado: ca2a814ff1c22afc64b2df4bfb35d11994e7f1e8. PR149 integrado; PR154, 155 y 156 de cierre Code integrados independientemente. No se observa la segunda convergencia en main. PR144, 146, 147 permanecen abiertos. No revertir cierres de Code ni fusionar rescates incidentalmente.

## Orden de integración
Partir de main vigente. Leer MT35-MISION-SEGUNDA-CONVERGENCIA.md. Este documento actualiza su inventario y amplía alcance. Verificar los HEAD y los cambios ya presentes; no aplicar dos veces.
| Rama | HEAD observado | MT |
|---|---|---|
| ux/conversation-communications | b1b574f65d55c91d7ae065d90a4c51b82b55b69a | 28 |
| ux/company-learning | c7955ffa99c5e27c81b49690ee194ba315dc7099 | 29,30,39 |
| ux/procedures | 1367294416f99cd45aba4ae95379dfd26a4ce3db | 31 |
| ux/code-observation | 453ef2e428677240e2b2083126a8401e5132c2b5 | 32,33 |
| ux/composition | 7e7a19e9a9de0f30647de74ef4979fc96d8fe7d9 | 34 |
| ux/closure-receipts | 4b349ca6bbeac223738ed45cdeb85d5ea36e9e16 | 36 |
| ux/closure-documents | 1f7c046a7ccbf37f5c275ed4ab64d62c28af6f60 | 37 |
| ux/closure-editor | 8a9d138228fb11eee1bd61ea1209290d4f72e25b | 38 |
| ux/closure-navigation | 49f58c0943399e0e6f86c1c9ba124eb398584915 | 40 |
| ux/closure-work | 48426245113ede1542d72b92001fe832ca26fb76 | 41 |

Crear una rama de convergencia desde main vigente o continuar la MT35 si existe. No fusionar ux-audit completo: copiar mandatos. Resolver por construcción y probar cada unidad montada. No asumir que una fusión sin conflictos semánticos es correcta.

## Prioridades y conflictos
- Code MT32: comparar con PR154–156 ya integrados. Conservar su ejecución y planificación gobernadas. Si la biblioteca de trabajos duplica una superficie ya cerrada, integrar únicamente mejoras útiles; documentar descarte explícito. No sustituir el chat ni reactivar API retirada.
- MT31 y MT41: mismo espacio Tareas, verificar navegación y catálogo SOP; ruta /api/chat-sop-catalog observada en cliente; confirmar montaje servidor y autorización. No activar movimientos de tareas runtime.
- MT36: censo de efectos limitado a 2000, muestra a reconciliar 50, sin evidencia externa; reutilizar ReceiptCard, mejorar identificación humana de cada operación si existe campo fiable; no certificar efecto confirmado a partir del censo. Revisar agregados y separación de sesiones.
- MT37: visor sigue sin fuente de bytes con revisión verificable. No conectar /api/files por inferencia. Revisar contrato del documento MT37; validar formatos exactos, SVG/HTML/PDF no embebidos, tamaños, errores de decodificación.
- MT38: preservar auto-guardado CAS y preguntas/respuestas, dictado, límites 256 bloques, 20k caracteres por bloque y límite total del contrato. Reutilizar primitivas sin duplicar historia; revisar tipos readonly y pruebas existentes. No alterar diseño.
- MT39: nueva lectura Equipo aún fuera de connected-spaces. Validar personas y catálogo identidades, campos redactados, ausencia de datos y cambio de tenant/actor; activar únicamente tras certificación real dos empresas. Cartera no crea fichas de clientes ni vínculos de grafo por coincidencia de referencia. Revisar PR144.
- MT40: favoritos/recientes solo secciones certificadas, clave tenant+actor. Revisar transición auth/session, no registrar vista heredada de empresa anterior, no almacenar contenidos ni IDs de hilos. Orden histórico/fijados de chats aún requieren migración separada. No reabrir pilotos.
- MT41: agenda de nextRunAt sin citas, vencimientos o ejecución inferidos. Estado temporal actualizado solo al renderizar; probar fechas y zona horaria. No existe puerto confirmado de planificación editable. Estudio no conectado.
- MT27 sigue condicionado a PR144: comprobar nuevamente el main vivo, evitar duplicar recuperación de contexto y método. P17 composición aún no conectada desde chat.
- Conservar cambios de otras campañas, autoridad Kernel, runtime, almacenamiento, contratos. No introducir backend alternativo para resolver fallos de interfaz.

## Criterio de aceptación
1. Ejecutar pruebas de cada rama integrada; todos los tests escritos por el autor MT28–41 están NOT_RUN hasta evidencia independiente. Verificar que runner real los descubre; no eliminar tests para obtener verde.
2. Typecheck, build web, test:web, test global, controles arquitectura y certificación. Revisar pruebas de regresión de PR154–156.
3. Navegador real desktop/móvil, dos empresas y dos actores, cambios de sesión durante petición, errores 403/404, sin almacenamiento, paginación, estados vacíos, datos redactados. Separar simulaciones y producción no probada.
4. Generar recibo docs/ux-audit/MT42-RECIBO-CONVERGENCIA.md, con SHA, matriz por unidad P01–P17, archivo y ruta real, pruebas ejecutadas/resultado, bloqueos, pendientes y rollback. Acreditar qué se ve y qué funciona; código escrito no equivale a conectado, integrado o certificado.
5. PR de convergencia, revisión y autorización founder conforme al mandato vigente, merge a main y despliegue autorizado. Comprobar SHA desplegado exacto. No declarar cierre por CI parcial.

## Siguiente decisión
No abrir otra ronda de desarrollo UX hasta disponer de recibo de convergencia. Después cerrar las carencias reales identificadas: conversación contextual, lectura documental autorizada, planificación editable, recibos con evidencia, persistencia de preferencias si necesaria y activación Equipo/Estudio basada en fuentes reales. Priorizar una unidad terminada sobre nuevas superficies.
