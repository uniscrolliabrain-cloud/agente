# Escenarios de aceptación (MT13)
IDs documentales, no contratos nuevos. Base 0ce7b12e. Para cada caso: fixture, identidad, precondiciones, acción, evidencia positiva y negativa, SHA, comandos y resultado.
E01 Identidad: selección manual y natural del mismo ID autorizado, humanos, homónimos, desactivación, cambio tenant, revocación durante turno. AG01/08/09.
E02 Transferencia: Founder pide Ana publicista; LAIA comunica solicitud, contacto/conexión visual con retrato publicado, selección confirmada, primer prompt Ana, hilo conservado; retorno LAIA. Sin demora artificial, sin falsa conexión ni cambio de autoridad. AG01/08/09.
E03 Fast: comparar texto y mensajes enviados con PromptEnvelopeV2, digest, snapshot y fuentes. General, perfil digital, personalidad, instrucciones profesionales revisadas, humano, relaciones, empresa, política, historial, cinco memorias, longitudinal, RAG, tarjetas, atención, feedback, workspace, trabajos, resultados, revisiones. Incluir lo pertinente autorizado, probar exclusión/omisión y presupuesto; no afirmar cobertura por respuesta textual. AG01/02/03/10/12.
E04 Continuidad: LAIA→Ana→Marcos→LAIA, mismo hilo, cambio revisión, navegador/reinicio, pasado recuperable, datos restringidos no transferidos. Preservar garantías de persona_id/persona_digest. AG02/03/08/09.
E05 Workspaces: cliente, campaña, documento, tarea, Code, Mi Empresa, finanzas, redes, ciber; referencia autorizada al recurso, no confiar en payload del navegador; resolver y revalidar. AG02/10/11.
E06 Humanos: envío directo sin LLM obligatorio, destinatario offline, concurrencia, persistencia, revocación, tenant ajeno denegado, digital incorporado solo con contexto autorizado. AG01/08.
E07 Trabajo concurrente: Fast conversa mientras Slow propone, kernel valida, runtime ejecuta; cierre chat no cancela trabajo aceptado; degradación honesta si Slow falla. AG02/04/05/06.
E08 Revisión: contenido exacto, sí inequívoco, aclaración si ambiguo, cambio contenido/cuenta invalida, expiración/rechazo/revocación, doble confirmación sin duplicar, no aprobar por digest solo. AG05/06/09/11.
E09 Entrega asíncrona: cambio interlocutor/workspace, cierre app, desconexión; resultado conserva humanOrigin y evidencia, recuperación autorizada. AG07/08/09.
E10 Fallos: dos pestañas, resultado durante stream, duplicados/desorden, SSE desconectado, worker restart, recibo sin entrega browser, cambio sesión, unknown sin retry ciego. AG03/06/07/08/09.
E11 Multimedia: imagen/documento/Drive autorizado, artefacto inline, informe recuperable, transcripción/voz mismo Fast, texto↔voz, barge-in no cancela tarea, representación publicada. AG09/10/11.
E12 Ana: prueba empresarial completa, separar fixture de proveedor real:
1. Abrir chat
2. Pedir Ana
3. LAIA inicia transferencia
4. Retrato Ana
5. Ana conversa
6. Mencionar encargo Drive
7. Resolver carpeta
8. Localizar briefing
9. Recuperar foto caracola
10. Slow interpreta
11. Propuesta creativa
12. Kernel valida
13. Runtime admite
14. Founder sigue conversando
15. Generar imagen
16. Registrar artefacto
17. Entregar imagen Drive
18. Presentar imagen chat
19. Validar creatividad
20. Proponer caption
21. Solicitar publicación
22. Recuperar KPIs reales
23. Recomendar hora fundamentada
24. Presentar publicación exacta
25. Autorizar programación
26. Programar
27. Confirmar estado real
28. Encargar crowdfunding
29. Persistir trabajo
30. Solicitar email al terminar
31. Registrar notificación
32. Ofrecer retorno LAIA
33. Establecer LAIA
34. Trabajos continúan
35. Ejecutar publicación autorizada
36. Verificar resultado
37. Finalizar crowdfunding
38. Resultado verificable
39. Enviar email autorizado
40. Historial y trazabilidad
Pruebas base: tests/viva-c10-positive-slice.test.ts (local), cognition-v2-prompt-runtime.test.ts, trans02-human-journal.test.ts, viva-composition-boundary.test.ts, cognition-v2-delivery-recovery.test.ts, trans03-voice-binding.test.ts, conexion/conversation-storage.test.ts, core-07/chat-sse.test.ts. Contrastadas estáticamente, NOT_RUN. Seguridad, autoridad, causalidad, durabilidad, relevancia, veracidad, latencia medida, accesibilidad, observabilidad y regresión en todos. No efecto real sin autorización específica.