# Chat editable — entrega técnica provisional

Rama exclusiva: chat-editable. No merge ni deploy autorizado en esta campaña.

## Implementación candidata
- ResponseActions: compartir texto mediante Web Share o clipboard; lectura por síntesis del navegador, propietario de reproducción único.
- InlineResponseEditor: edición Markdown, formato de selección, vista previa, guardado explícito y autoguardado; no es WYSIWYG.
- ResponseHistory: historial y restauración mediante nueva revisión.
- useChat / threads API / threads-routes: revisiones de presentación separadas del transcript; CAS, idempotencia, límites y ámbito de empresa.
- Integración de superficies ChatPanel, SidebarChat (incluye móvil) y Chat UX V2. No declarar Code, Mi Empresa y Observabilidad certificados.
- Cognition V2: el evento CUSTOM response_receipt_v1 se retiró en b8810f409 y hoy no se emite; ningún consumidor debe esperarlo. El recibo del turno sigue en el diario del servidor. Reintroducirlo es parte de la edición agéntica pendiente.
- response-edit-patch, response-edit-draft, response-edit-source, response-edit-reader, response-edit-admission: piezas candidatas de edición agéntica.
- response_edit: capacidad global con aprobación obligatoria; ejecutor deliberadamente NO registrado (acb66e6e); Slow deniega propuestas sin verificador instalado.

## Bloqueos y defectos conocidos
1. No hay recorrido agéntico completo: admission devuelve awaiting_evidence_binding, no encola. Falta proveedor de contexto de revisiones, montaje del verificador, entrada humana autenticada, publicación tenant, revisión y refresco UI. No simular ni habilitar permisos generales.
2. Voz contextual bidireccional no implementada; solo lectura. No apertura automática de micrófono.
3. No se ha ejecutado typecheck, test ni browser E2E; último push consultado no tenía workflows. No afirmar certificación.
4. El borrador se conserva en memoria, aislado por sesión y respuesta, al navegar o cambiar de hilo (`apps/web/src/shared/drafts`). Recargar la página lo pierde: no guardar texto privado en localStorage sin decisión explícita.
5. Revisar disponibilidad del editor: callback permanece montado y rechaza escrituras inseguras; falta prop disabled separada y coherente en todas las superficies.
6. Si se reintroduce el evento de recibo: verificar el contrato CUSTOM AG-UI y retorno de transaction del journal; validar identidad y digest en servidor antes de usar recibo.
7. Auditar permisos de revisiones manuales, política de propietario, límites, atomicidad, CAS de borrado y revalidación de autorización antes del efecto.
8. Revisar procedencia del actor y clasificación de errores del ejecutor; no ampliar PDP ni fence SOP para hacerlo pasar.
9. Confirmar que todas las rutas de persistencia conservan la referencia y que las superficies alternativas no duplican IDs ni descartan metadatos.

## Certificación obligatoria
- pnpm typecheck
- pnpm exec tsx --test tests/response-edit-patch.test.ts
- pnpm test
- pnpm test:cognition-v2
- pnpm test:capacidades
- pnpm gate
- E2E con dos tenants, dos sesiones, navegación, recarga, conflictos, rollback, replay, revocación y cancelación.
- Probar claro/oscuro, escritorio/móvil, lectura compartida, Markdown y accesibilidad.
- Comparar rama con main actual antes de integrar; no sobreescribir trabajo concurrente.

## Estado
Candidato parcial, no apto para declarar completo ni desplegar. La edición manual tiene implementación conectada pero no certificada. La edición IA y la conversación por voz no están completas. El agente de convergencia debe tratar estos puntos como obligaciones, no como funcionalidades entregadas.

## Actualización final de revisión estática
- c29e06f0: cuatro pruebas de formato contextual adicionales, sin ejecución.
- 05230cc0: lectura de fuentes bajo el mismo orden de bloqueo que escrituras de transcript.
- acb66e6e: retirada del registro del ejecutor hasta tener vinculación de intención verificable.
- 646d55ef: comprobación enabled en callback de revisión.
- 96927017: estabilización del temporizador de autoguardado.

Orden recomendado de continuación: certificar primero el circuito manual completo; proteger navegación; integrar intención agéntica con evidencias, aprobación y efecto; conectar voz contextual y verificar superficies restantes. No habilitar el ejecutor antes de cerrar las garantías. No hay evidencia de pruebas ejecutadas.
