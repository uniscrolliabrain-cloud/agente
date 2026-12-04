# Orden de ejecución — 53 patchsets
Autoridad: código vigente y contratos canónicos prevalecen. Baseline funcional 65126eb7; fase documental 2 119b3ac4. Recalcular HEAD al comenzar. Los grupos son orden recomendado, no certificación ni estimación de duración. Cada ID se define en C01-C05.md o C06-C10.md.
## Oleadas
W0: adquirir refs, instalar frozen lockfile, baseline aislado, inventariar tests y cambios posteriores. No modificar código hasta identificar delta.
W1: C01-H01,H02,H03; C02-H01,H02,H03,H04,H05; C06-H04,H06. Identidad, scope, autoridad, transacciones y arranque. C01 y C06-H04 pueden avanzar en paralelo si no comparten contratos; C02 secuencial por archivos compartidos. Gate: publicación sin activación implícita, autorización y aislamiento negativos.
W2: C03-H01,H02,H03; C02-H08; C05-H01,H02,H04. Dominios y catálogo, compilación reproducible, drafts. Gate: bundle válido, referencias explícitas, no ejecución de drafts.
W3: C06-H01,H02,H03,H05; C05-H03. Un único responsable de capability-runner y sop-executor. Gate: autorización en frontera, fencing, recibos, no retry incierto.
W4: C07-H01,H02,H03,H04,H05,H06; C02-H06,H07; C04-H01,H02,H03,H04. Primero envelope y transacción, luego proyección/reconciliación, luego expediente y contexto. Coordinar runtime.ts y graph.ts; no escrituras concurrentes. Gate: causalidad, revocación y replay.
W5: C08-H01,H02,H03,H04,H05,H06,H07,H08. Inventario y contratos pueden adelantarse en lectura; publicación depende de W1/W4. Gate: selección autorizada sin autoridad, recibo, aislamiento de vistas, demo separado.
W6: C09-H01,H02,H03,H04,H05. Telemetría fake y redacción pueden empezar W1; Observer semántico después de política y expediente. Gate: metadata por defecto, egress autorizado, pérdidas visibles.
W7: C10-H01; C05-H05; C10-H02,H03,H04,H05. Composición, slice positivo/negativo, reconciliación, certificación. Gate global. No ejecutar proveedor real.
## Regla de macroturno
Seleccionar uno o varios IDs coherentes por superficie; comprobar código antes de editar; reproducir fallo si es hipótesis; implementar mínimo patch robusto; ejecutar pruebas focales y typecheck; revisar diff; commit y actualizar ledger. Si ya implementado, adjuntar evidencia y no reescribir. Si bloqueo, registrar causa exacta y continuar solo con tarea independiente. No usar número de commits como progreso.
## Ownership
C02 scripts y bootstrap; C06 ejecución y política; C07 events y graph; C04 runtime/prompts; C08 representación y rutas; C09 observer/telemetría; C10 composición. app.ts, service.ts, runtime.ts, graph.ts y Store son superficies compartidas: un escritor a la vez, integración serial. No merge indiscriminado ni force push.
