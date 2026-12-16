# AG07 — Preconvergencia
## Correcciones publicadas
- 9c3eff5: endInterlocutorRun y reconcileInterlocutor, funciones puras. No equivalen a cableado real.
- 9e6c0ec: tres casos adicionales; 21 tests escritos en total.
## Contratos de integración pendientes
- AG11/runtime: emitir connecting durante la operación, no después de completar el puente. El puerto congelado devuelve un lote; cualquier mecanismo de emisión progresiva debe aprobarse en convergencia, no editar el contrato en este carril.
- AG06/AG11: unificar validación semántica de presentaciones directas (clarify, denied sin propuesta, fallo posterior a apply); no inventar decisión del kernel ni éxito.
- AG04/runtime: snapshot durable autenticado, derivado del actor y tenant actuales, expuesto al chat bajo bandera. Tras interrupción bloquear el siguiente envío hasta reconciliar. Si revisión igual y destino distinto, tratar como inconsistencia, no continuar.
- AG07: invocar endInterlocutorRun al terminar stream incompleto; reconciliar snapshot autenticado. No mostrar éxito por la recuperación de una revisión sin recibo de presentación; no confundir cambio durable con respuesta Fast efectivamente producida.
- Mantener selección manual y petición explícita separadas de continuidad; no cambiar contrato congelado en esta rama.
## Evidencia
Tests, typecheck, ownership y aplicación del patch NOT_RUN. Autorización del fundador para continuar sin controles ejecutables. Patch MT4 sigue parcial; no despliegue ni merge.
