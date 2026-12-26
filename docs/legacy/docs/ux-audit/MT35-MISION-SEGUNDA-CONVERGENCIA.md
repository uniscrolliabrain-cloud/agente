# MT35 — Segunda convergencia UX
Base observada main 5fac093fac69c6eae4cf635bbe41b0dc28825507. PR149 ya integrado. PR144 y PR146 abiertos al comprobar. No fusionar esos PR como efecto incidental de esta campaña.

## Entregas a integrar desde main actualizado
| Rama | HEAD observado | Alcance |
|---|---|---|
| ux/conversation-communications | b1b574f65d55c91d7ae065d90a4c51b82b55b69a | MT28 bandeja WhatsApp |
| ux/company-learning | 52d810a066995e7002f8d9b36ea146249b21b553 | MT29 directorio, MT30 formación |
| ux/procedures | 1367294416f99cd45aba4ae95379dfd26a4ce3db | MT31 SOP catálogo |
| ux/code-observation | 453ef2e428677240e2b2083126a8401e5132c2b5 | MT32 Code, MT33 observabilidad |
| ux/composition | 7e7a19e9a9de0f30647de4979fc96d8fe7d9 | MT34 composición |
 
Crear campaign/ux-convergencia-mt35 desde main vigente. Verificar HEAD de cada rama, integrar sus cambios en ese orden, preservar cambios ajenos. Incorporar este mandato y emitir MT35-RECIBO-CONVERGENCIA.md en docs/ux-audit. No fusionar ux-audit completo si arrastra historia ajena; copiar documento. No alterar backend, autoridad, SOPs ni ejecución para forzar una conexión. Si falta fuente autorizada, mantener no conectado.

## Inventario 17 unidades
P01 presentación/lenguaje: parcialmente conectado; P02 métricas: cinco indicadores MT21; P03 organizador: tablero lectura MT20; P04 agenda/relaciones: parcial, próximas ejecuciones no citas; P05 decisiones/recibos: rechazo conectado, recibos sin consumidor acreditado; P06 documentos: metadatos, contenido pendiente; P07 editor: operaciones compartidas aún solo demo; P08 navegación: buscador por sección, favoritos sin persistencia conectada; P09 conversación contextual: MT27 pendiente PR144, verificar main antes de implementar; P10 comunicaciones: MT28; P11 conocimiento: piloto MT25; P12 directorio: MT29 lógica sin montaje; P13 aprendizaje: MT30 catálogo y biblioteca sesión, progreso sin medio; P14 procedimientos: MT31 lectura; P15 desarrollo: MT32 consulta de trabajos; P16 observabilidad: MT33; P17 composición: MT34 launcher, chat pendiente.
No declarar ninguna unidad terminada solo por tener un componente o pruebas escritas.

## Verificaciones críticas
- MT28: agrupación proveedor/remitente no identifica cuenta ni hilo; verificar ID de entrada explícito y no cruzar borradores. Mantener salida deshabilitada.
- MT29: no equiparar nombre, membresía, identidad publicada y presencia. No convertir referencias cliente en fichas verificadas. Montaje Equipo/Cartera condicionado a conflicto con PR144.
- MT30: catálogo completo, biblioteca temporal separada por sesión; validar 120 entradas, búsquedas, guardados fuera de selección, ausencia de reproducción ficticia. Revisar imports de tests ejecutados por runner real.
- MT31: verificar ruta exacta de chat-sop-catalog en app.ts y autorización de la cuenta; no activar SOP por flag active ni inferir ejecución disponible. Probar respuesta real, 403, truncado, datos redactados.
- MT32: usar chat canónico y GET code-work solo si autorizado; no restaurar /api/code. Verificar aislamiento al cambiar empresa, polling y desmontaje, validación de opcionales, errores técnicos y datos sensibles de eventos. Finalizado no acredita pruebas ni publicación.
- MT33: comprobar contrato real de alertas (no-data), fechas de informes y trazas; revisar estructura anidada de trace, identidad y abortos. No revelar secretos ni pensamientos privados. No ejecutar replay.
- MT34: comprobar proveedor/identidad y alcance de sesión en consumidor compartido; no permitir reuso de sobre anterior tras cambio de usuario; acción exige item exacto, acción declarada, frescura y handler. No ejecutar formularios. ContextualPanel pendiente, no forzar conexión chat sin PR144.
- Verificar compatibilidad de rutas y tests con main actual, incluyendo cambios simultáneos de otras campañas. Corregir fallos de tipos y runner. Pruebas nuevas no ejecutadas por el agente autor.
- pnpm test:web, pnpm test, typecheck raíz/web, build, audits y certificación independiente. Recorrido navegador escritorio/móvil con dos empresas y usuarios distintos, respuestas reales cuando posibles, separar simulaciones. Comprobar cambios de empresa durante petición y errores. Registrar SHA exacto y resultados, SKIP/NOT_RUN.
- Antes de main: PR de convergencia, controles exigidos verdes y aprobación de founder según mandato vigente. Verificar despliegue si autorizado. No afirmar despliegue por preview. Recibo con capacidades conectadas, pendientes, fallos y rollback.

## Después
Cerrar las capacidades casi terminadas antes de nuevas unidades. Prioridad MT27 conversación contextual tras resolver PR144; terminar directorio, editor, recibos, vista previa autorizada y movimientos de planificación según puertos reales. No crear lógica empresarial paralela.
